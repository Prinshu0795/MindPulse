const mongoose = require('mongoose');

const practice = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    session: { type: String, required: true },
    activity: { type: String, enum: ['notice', 'plan', 'connect'], required: true },
    outcome: { type: String, enum: ['helped', 'same', 'harder'], required: true },
    createdAt: { type: Date, default: Date.now }
});
practice.index({ user: 1, session: 1 }, { unique: true });
practice.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('Practice', practice);
