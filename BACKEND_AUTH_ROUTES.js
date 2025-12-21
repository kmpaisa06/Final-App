const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');

// Import the changePassword function from your auth controller
// const authController = require('../controllers/auth.controller');

/**
 * PASTE THE CHANGE PASSWORD FUNCTION CODE INTO YOUR auth.controller.js
 * Then uncomment this line and use it:
 */
// router.put('/change-password', authMiddleware, authController.changePassword);

/**
 * OR use this inline version for quick testing:
 */
const bcrypt = require('bcryptjs');
const User = require('../models/User');

router.put('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.userId;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: 'Current password and new password are required' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'New password must be at least 6 characters long' 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      message: 'Failed to change password',
      error: error.message 
    });
  }
});

module.exports = router;
