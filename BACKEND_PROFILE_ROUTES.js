const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');

// Import the profile controller
// const profileController = require('../controllers/profile.controller');

/**
 * PASTE THE PROFILE CONTROLLER CODE INTO YOUR controllers/profile.controller.js
 * Then uncomment these lines and use them:
 */
// router.put('/pause', authMiddleware, profileController.pauseAccount);
// router.delete('/delete', authMiddleware, profileController.deleteAccount);
// router.get('/', authMiddleware, profileController.getProfile);

/**
 * OR use these inline versions for quick testing:
 */
const User = require('../models/User');

// Pause Account
router.put('/pause', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: isActive === false ? false : true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const status = user.isActive ? 'activated' : 'paused';

    res.status(200).json({ 
      message: `Account ${status} successfully`,
      isActive: user.isActive 
    });

  } catch (error) {
    console.error('Pause account error:', error);
    res.status(500).json({ 
      message: 'Failed to pause account',
      error: error.message 
    });
  }
});

// Delete Account
router.delete('/delete', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(userId);

    res.status(200).json({ message: 'Account deleted successfully' });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ 
      message: 'Failed to delete account',
      error: error.message 
    });
  }
});

// Get Profile (Optional)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      message: 'Failed to get profile',
      error: error.message 
    });
  }
});

module.exports = router;
