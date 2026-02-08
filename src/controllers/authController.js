const authService = require('../services/authService');

class AuthController {
  async register(req, res, next) {
    try {
      const { username, email, password, passwordConfirm } = req.body;

      // Validate input
      if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (password !== passwordConfirm) {
        return res.status(400).json({ error: 'Passwords do not match' });
      }

      const result = await authService.register(username, email, password);
      res.status(201).json({
        message: 'User registered successfully',
        token: result.token,
        user: {
          _id: result._id,
          username: result.username,
          email: result.email,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }

      const result = await authService.login(email, password);
      res.status(200).json({
        message: 'Login successful',
        token: result.token,
        user: {
          _id: result._id,
          username: result.username,
          email: result.email,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const user = req.user;
      res.status(200).json({
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
