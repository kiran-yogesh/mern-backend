import Account from '../models/account.model.js';
import Session from '../models/session.model.js';

const createSessionAndCookie = async (accountId, res) => {
  const session = await Session.create({ accountId });
  res.cookie('sessionId', session._id.toString(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax'
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const accountExists = await Account.findOne({ email });
    if (accountExists) {
      return res.status(400).json({ message: 'Account already exists' });
    }

    const account = await Account.create({ name, email, password });
    
    if (account) {
      await createSessionAndCookie(account._id, res);
      res.status(201).json({
        _id: account._id,
        name: account.name,
        email: account.email
      });
    } else {
      res.status(400).json({ message: 'Invalid account data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const account = await Account.findOne({ email });
    
    if (account && (await account.comparePassword(password))) {
      await createSessionAndCookie(account._id, res);
      res.json({
        _id: account._id,
        name: account.name,
        email: account.email
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { sessionId } = req.cookies;
    if (sessionId) {
      await Session.findByIdAndDelete(sessionId);
    }
    res.clearCookie('sessionId');
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const me = async (req, res) => {
  try {
    const { sessionId } = req.cookies;
    if (!sessionId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    const session = await Session.findById(sessionId).populate('accountId');
    if (!session || !session.accountId) {
      return res.status(401).json({ message: 'Session expired' });
    }
    
    res.json({
      _id: session.accountId._id,
      name: session.accountId.name,
      email: session.accountId.email
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
