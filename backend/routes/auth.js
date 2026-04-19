const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const passport = require('../config/passport');

const router = express.Router();
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const ensureGoogleConfigured = (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.redirect(`${FRONTEND_URL}/login?error=google_not_configured`);
  }
  next();
};

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.me);

router.get('/google/available', (req, res) => {
  res.json({ available: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });
});

// Google OAuth routes
router.get('/google', ensureGoogleConfigured, passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', ensureGoogleConfigured, passport.authenticate('google', { failureRedirect: `${FRONTEND_URL}/login?error=google_failed` }), authController.googleCallback);

// Profile management
router.put('/profile', authMiddleware, authController.updateProfile);
router.put('/password', authMiddleware, authController.changePassword);
router.delete('/account', authMiddleware, authController.deleteAccount);

// User management (admin only)
router.get('/users', authMiddleware, authController.getUsers);
router.put('/users/:id', authMiddleware, authController.updateUser);
router.delete('/users/:id', authMiddleware, authController.deleteUser);

module.exports = router;
