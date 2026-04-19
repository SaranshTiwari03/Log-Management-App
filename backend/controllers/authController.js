const User = require('../models/User');
const authService = require('../services/authService');

class AuthController {
  async signup(req, res) {
    try {
      const { email, password, role, name } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ error: 'Email, password, and name are required.' });
      }

      const existingUser = await authService.findUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: 'User already exists.' });
      }

      const userCount = await User.countDocuments();
      let finalRole = 'viewer';
      if (userCount === 0) {
        finalRole = role || 'admin';
      } else if (req.user?.role === 'admin') {
        finalRole = role || 'viewer';
      }

      const user = await authService.createUser({ email, password, role: finalRole, name });
      const token = authService.generateToken(user);
      res.status(201).json({
        message: 'User created successfully',
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await authService.findUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ error: 'Invalid credentials.' });
      }

      const validPassword = await authService.verifyPassword(user, password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials.' });
      }

      const token = authService.generateToken(user);
      res.json({
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async googleCallback(req, res) {
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
    try {
      const token = authService.generateToken(req.user);
      // Redirect to frontend with token
      res.redirect(`${FRONTEND_URL}/login?token=${token}`);
    } catch (error) {
      console.error('Google callback error:', error);
      res.redirect(`${FRONTEND_URL}/login?error=auth_failed`);
    }
  }

  async me(req, res) {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    res.json({ user: req.user });
  }

  async updateProfile(req, res) {
    try {
      const { name, avatar } = req.body;
      
      // Validate avatar size if provided
      if (avatar && avatar.length > 500000) { // ~500KB limit for base64
        return res.status(400).json({ error: 'Avatar image is too large. Maximum 500KB.' });
      }
      
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { name, avatar },
        { new: true }
      );
      res.json({ user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar, role: user.role } });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await User.findById(req.user.id);

      if (!user.password) {
        return res.status(400).json({ error: 'Cannot change password for Google users.' });
      }

      const validPassword = await user.comparePassword(currentPassword);
      if (!validPassword) {
        return res.status(400).json({ error: 'Current password is incorrect.' });
      }

      user.password = newPassword;
      await user.save();

      res.json({ message: 'Password changed successfully.' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async deleteAccount(req, res) {
    try {
      await User.findByIdAndDelete(req.user.id);
      res.json({ message: 'Account deleted successfully.' });
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async getUsers(req, res) {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      const users = await User.find({}, 'email name avatar role isActive');
      res.json({ users });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async updateUser(req, res) {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      const { id } = req.params;
      const { role, isActive } = req.body;

      const user = await User.findByIdAndUpdate(id, { role, isActive }, { new: true });
      res.json({ user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar, role: user.role, isActive: user.isActive } });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  async deleteUser(req, res) {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      const { id } = req.params;
      await User.findByIdAndDelete(id);
      res.json({ message: 'User deleted successfully.' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}

module.exports = new AuthController();
