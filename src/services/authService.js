const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthService {
  async register(username, email, password) {
    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      throw new Error('Email or username already registered');
    }

    // Create new user
    const user = new User({ username, email, password });
    await user.save();

    return {
      _id: user._id,
      username: user.username,
      email: user.email,
      token: this.generateToken(user._id),
    };
  }

  async login(email, password) {
    // Find user and select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      throw new Error('Invalid credentials');
    }

    return {
      _id: user._id,
      username: user.username,
      email: user.email,
      token: this.generateToken(user._id),
    };
  }

  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
}

module.exports = new AuthService();
