const router = require('express').Router();
const axios = require('axios');
const { protect } = require('../middleware/authMiddleware');

// Per-process budget for the paid provider. Use a shared limiter across replicas.
const budgets = new Map();
const minute = 60_000;
setInterval(() => {
    for (const [key, value] of budgets) {
        if (value.until <= Date.now()) budgets.delete(key);
    }
}, minute).unref();

router.post('/', protect, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const { messages, language } = req.body || {};
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 7 ||
        messages.length % 2 !== 1 || messages.some(text =>
            typeof text !== 'string' || !text.trim() || text.length > 2000)) {
        return res.sendStatus(400);
    }
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
        return res.status(503).json({ code: 'CHAT_NOT_CONFIGURED' });
    }
    const now = Date.now();
    const current = budgets.get(req.user.id);
    const budget = current?.until > now ? current : { count: 0, until: now + minute };
    budgets.set(req.user.id, budget);
    if (++budget.count > 10) return res.set('Retry-After', String(Math.ceil((budget.until - now) / 1000))).sendStatus(429);

    const languageName = language === 'hi' ? 'Hindi' : 'English';
    try {
        const result = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b',
            max_completion_tokens: 1200,
            messages: [
                { role: 'system', content: 'You are MindPulse, an AI reflection companion. Reply briefly in ' + languageName +
                    '. Listen without judgment. Ask one useful question or offer one achievable step. Never diagnose, prescribe, or claim to be a therapist. For immediate danger, encourage local emergency help and reaching a trusted person nearby. Never invent phone numbers.' },
                ...messages.map((content, i) => ({ role: i % 2 ? 'assistant' : 'user', content }))
            ]
        }, {
            headers: { Authorization: 'Bearer ' + apiKey },
            timeout: 30000, maxRedirects: 0
        });
        const reply = result.data?.choices?.[0]?.message?.content;
        if (typeof reply !== 'string' || !reply.trim()) return res.status(502).json({ code: 'CHAT_EMPTY_REPLY' });
        return res.json({ reply: reply.trim().slice(0, 2000) });
    } catch (error) {
        // Never log the Axios error object. It includes the API key and conversation.
        const status = error.response?.status;
        if (status === 429) return res.sendStatus(429);
        if (status === 401 || status === 403) {
            return res.status(503).json({ code: 'CHAT_PROVIDER_ACCESS' });
        }
        if (status === 404 || status === 400) {
            return res.status(502).json({ code: 'CHAT_PROVIDER_REQUEST' });
        }
        return res.status(503).json({ code: 'CHAT_PROVIDER_UNAVAILABLE' });
    }
});

module.exports = router;
