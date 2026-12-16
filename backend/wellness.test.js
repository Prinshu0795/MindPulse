const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const axios = require('axios');
const { once } = require('node:events');
const User = require('./models/User');
const Practice = require('./models/Practice');

process.env.JWT_SECRET = 'test-only';
const alice = '0123456789abcdef01234567';
const bob = '1123456789abcdef01234567';

async function setup(t) {
    const app = express();
    app.use(express.json());
    app.use(require('cookie-parser')());
    app.use('/api/assessments', require('./routes/assessmentRoutes'));
    app.use('/api/chat', require('./routes/chat'));
    app.use('/api/practices', require('./routes/practices'));
    t.mock.method(User, 'findById', async id => [alice, bob].includes(id) ? { id } : null);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    return (path, user, method = 'GET', body) => fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
        method, headers: {
            'Content-Type': 'application/json',
            ...(user && { Authorization: 'Bearer ' + jwt.sign({ id: user }, process.env.JWT_SECRET) })
        },
        body: JSON.stringify(body)
    });
}

test('sign-in required, deleted users rejected, invalid feedback rejected', async t => {
    const call = await setup(t);
    assert.equal((await call('practices')).status, 401);
    assert.equal((await call('chat', null, 'POST')).status, 401);
    assert.equal((await call('practices', 'missing')).status, 401);
    assert.equal((await call('practices/bad', alice, 'DELETE')).status, 400);
    assert.equal((await call('practices/' + 'a'.repeat(32), alice, 'PUT', { activity: 'unknown' })).status, 400);
});

test('chat limits context and usage and keeps personal fields out of provider requests', async t => {
    const call = await setup(t);
    process.env.GROQ_API_KEY = '  ';
    const provider = t.mock.method(axios, 'post', async () => ({
        data: { choices: [{ message: { content: 'Test reply' } }] }
    }));
    const send = messages => call('chat', alice, 'POST', { messages, language: 'hi', name: 'private', notes: 'private' });
    for (const invalid of [[], [''], ['a', 'b'], [{ role: 'system' }], ['x'.repeat(2001)], Array(9).fill('x')]) {
        assert.equal((await send(invalid)).status, 400);
    }
    const missing = await send(['test']);
    assert.equal(missing.status, 503);
    assert.deepEqual(await missing.json(), { code: 'CHAT_NOT_CONFIGURED' });
    assert.equal(provider.mock.callCount(), 0);
    process.env.GROQ_API_KEY = ' test-only  ';
    const result = await send(['Hello', 'Hi', 'How are you?']);
    assert.deepEqual(await result.json(), { reply: 'Test reply' });
    assert.equal(provider.mock.calls[0].arguments[2].headers.Authorization, 'Bearer test-only');
    const payload = provider.mock.calls[0].arguments[1];
    assert.deepEqual(payload.messages.map(m => m.role), ['system', 'user', 'assistant', 'user']);
    assert.match(payload.messages[0].content, /Hindi/);
    assert.ok(!JSON.stringify(payload).includes('private'));
    for (let i = 0; i < 9; i++) assert.equal((await send(['test'])).status, 200);
    assert.equal((await send(['test'])).status, 429);
    assert.equal(provider.mock.callCount(), 10);
    provider.mock.mockImplementation(async () => { throw new Error('secret'); });
    const failed = await call('chat', bob, 'POST', { messages: ['test'] });
    assert.equal(failed.status, 503);
    assert.deepEqual(await failed.json(), { code: 'CHAT_PROVIDER_UNAVAILABLE' });
    provider.mock.mockImplementation(async () => { throw { response: { status: 401 } }; });
    const rejected = await call('chat', bob, 'POST', { messages: ['test'] });
    assert.deepEqual(await rejected.json(), { code: 'CHAT_PROVIDER_ACCESS' });
});

// Only a disposable loopback MongoDB supplied by the test runner is used.
test('Mongo persistence, idempotency and account isolation', { skip: !process.env.TEST_MONGO_PORT }, async t => {
    const port = Number(process.env.TEST_MONGO_PORT);
    assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
    await mongoose.connect('mongodb://127.0.0.1:' + port + '/mindpulse_test_' + Date.now());
    t.after(() => mongoose.disconnect());
    await Practice.init();
    const call = await setup(t);
    const checkin = await call('assessments/checkins', alice, 'POST', {
        mood: 'Happy', stressLevel: 3, anxietyLevel: 4, energyLevel: 6, sleepQuality: 7, notes: 'First'
    });
    assert.equal(checkin.status, 201);
    const note = 'assessments/checkins/' + (await checkin.json()).data._id + '/note';
    assert.equal((await call(note, bob, 'PATCH', { notes: 'Other' })).status, 404);
    assert.equal((await call(note, alice, 'PATCH', { notes: 'x'.repeat(4001) })).status, 400);
    const edited = await call(note, alice, 'PATCH', { notes: ' Second ', stressLevel: 10 });
    assert.deepEqual(await edited.json(), { notes: 'Second' });
    assert.equal((await (await call('assessments/checkins/history', alice)).json()).data[0].stressLevel, 3);
    assert.deepEqual(await (await call(note, alice, 'PATCH', { notes: '' })).json(), { notes: '' });
    const path = 'practices/' + 'a'.repeat(32);
    const entry = { activity: 'plan', outcome: 'helped', user: bob };
    const list = async user => (await call('practices', user)).json();
    for (let i = 0; i < 2; i++) assert.equal((await call(path, alice, 'PUT', entry)).status, 200);
    assert.deepEqual(await list(bob), []);
    assert.equal((await call(path, bob, 'DELETE')).status, 204);
    const rows = await list(alice);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].outcome, 'helped');
    assert.equal(rows[0].user, undefined);
    assert.equal((await call(path, alice, 'DELETE')).status, 204);
    assert.deepEqual(await list(alice), []);
});
