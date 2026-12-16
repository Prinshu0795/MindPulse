const router = require('express').Router();
const Practice = require('../models/Practice');
const { protect } = require('../middleware/authMiddleware');

router.use(protect, (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.param('session', (req, res, next, session) => {
    if (!/^[a-f0-9]{32}$/.test(session)) return res.sendStatus(400);
    next();
});

const fields = 'session activity outcome createdAt -_id';

router.get('/', async (req, res) => {
    const records = await Practice.find({ user: req.user.id })
        .sort({ createdAt: -1 }).limit(30).select(fields).lean();
    res.json(records);
});

router.put('/:session', async (req, res) => {
    const { activity, outcome } = req.body || {};
    if (!Practice.schema.path('activity').enumValues.includes(activity) ||
        !Practice.schema.path('outcome').enumValues.includes(outcome)) {
        return res.sendStatus(400);
    }
    // Repeating a request after a dropped connection must not count twice.
    const record = await Practice.findOneAndUpdate(
        { user: req.user.id, session: req.params.session },
        { $set: { activity, outcome } },
        { upsert: true, returnDocument: 'after', runValidators: true }
    ).select(fields).lean();
    res.json(record);
});

router.delete('/:session', async (req, res) => {
    await Practice.deleteOne({ user: req.user.id, session: req.params.session });
    res.sendStatus(204);
});

module.exports = router;
