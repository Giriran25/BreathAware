const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { dbState } = require('../config/db');

exports.registerUser = async (req, res) => {
  if (!dbState.connected) {
    return res.status(503).json({ error: 'Database unavailable. User registration is temporarily disabled.' });
  }

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ error: 'A user with that email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    await user.save();
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) {
    console.error('User controller error:', error.message);
    res.status(500).json({ error: 'Unable to register the user.' });
  }
};

exports.getUsers = async (req, res) => {
  if (!dbState.connected) {
    return res.status(503).json({ error: 'Database unavailable. Unable to fetch users.' });
  }

  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('User controller error:', error.message);
    res.status(500).json({ error: 'Unable to fetch users.' });
  }
};
