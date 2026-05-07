import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    createdAt: { type: Date, default: Date.now, expires: '7d' } // Expires in 7 days
});

export default mongoose.model('Session', sessionSchema);
