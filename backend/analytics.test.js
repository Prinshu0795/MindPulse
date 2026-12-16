const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const DailyCheckIn = require('./models/DailyCheckIn');
const Assessment = require('./models/Assessment');
const MentalAssessment = require('./models/MentalAssessment');

test('authenticated analytics and PDF via FastAPI', { timeout: 60000 }, async t => {
    const python = spawn('python', ['-m', 'uvicorn', 'main:app', '--port', '0'], {
        cwd: path.resolve(__dirname, '../python_analytics'), windowsHide: true
    });
    python.stdout.pipe(process.stdout);
    python.stderr.pipe(process.stderr);
    t.after(() => python.kill());
    process.env.PYTHON_SERVICE_URL = await new Promise((resolve, reject) => {
        let log = '';
        python.stderr.on('data', chunk => {
            log += chunk;
            const url = log.match(/http:\/\/127\.0\.0\.1:\d+/);
            if (url) resolve(url[0]);
        });
        python.once('error', reject);
        python.once('exit', () => reject(new Error(log)));
    });
    const health = await fetch(process.env.PYTHON_SERVICE_URL + '/health');
    assert.deepEqual(await health.json(), { status: 'ok' });

    // Only persistence is stubbed. Never connect to the configured database.
    const id = '0123456789abcdef01234567';
    process.env.JWT_SECRET = 'local-test-only';
    t.mock.method(User, 'findById', async key => key === id ? { id } : null);
    for (const [model, rows] of [
        [DailyCheckIn, Array.from({ length: 5 }, (_, n) => ({
            sleepQuality: n + 1, energyLevel: n + 2, stressTriggers: ['Work'], createdAt: new Date(n)
        }))],
        [Assessment, [{ trigger: 'Work' }]],
        [MentalAssessment, [{ type: 'WHO-5', score: 12, completedAt: new Date() }]]
    ]) {
        t.mock.method(model, 'find', filter => {
            assert.equal(filter.user, id);
            return { sort: () => ({ lean: async () => rows }) };
        });
    }
    const app = express();
    app.use(require('cookie-parser')());
    app.use('/api/analytics', require('./routes/analyticsRoutes'));
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port + '/api/analytics';
    const options = { headers: { Authorization: 'Bearer ' + jwt.sign({ id }, process.env.JWT_SECRET) } };
    assert.equal((await fetch(base + '/detailed')).status, 401);
    const result = await (await fetch(base + '/detailed', options)).json();
    assert.ok(result.data?.pythonData, result.data?.pythonError || result.message);
    const data = result.data.pythonData;
    assert.equal(data.current_scores['WHO-5'].score, 12);
    assert.equal(data.correlations.sleep_energy, 1);
    assert.deepEqual(data.stress_triggers, [{ name: 'Work', count: 6 }]);

    const pdf = await fetch(base + '/report/download', options);
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get('content-type'), /^application\/pdf/);
    const bytes = Buffer.from(await pdf.arrayBuffer()).toString('latin1');
    assert.match(bytes, /^%PDF-/);
    assert.match(bytes, /%%EOF\s*$/);

    console.log('testing fallback');
    python.kill();
    await once(python, 'exit');
    const fallback = await (await fetch(base + '/detailed', options)).json();
    assert.equal(fallback.data.pythonData, null);
    assert.equal(fallback.data.checkins.length, 5);
    assert.equal((await fetch(base + '/report/download', options)).status, 503);
});
