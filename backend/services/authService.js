const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthService {
  async createUser({ email, password, role, name, googleId, avatar }) {
    const user = new User({ email, password, role, name, googleId, avatar });
    return user.save();
  }

  async findUserByEmail(email) {
    return User.findOne({ email: email.toLowerCase().trim() });
  }

  async verifyPassword(user, password) {
    return user.comparePassword(password);
  }

  generateToken(user) {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role
    };

    const secret = process.env.JWT_SECRET || 'supersecretkey';
    const options = { expiresIn: '8h' };

    return jwt.sign(payload, secret, options);
  }
}

module.exports = new AuthService();
