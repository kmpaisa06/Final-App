const User = require('../models/User');

/**
 * Pause Account
 * PUT /api/profile/pause
 * @body { isActive: false }
 * @protected - Requires authentication
 */
exports.pauseAccount = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware
    const { isActive } = req.body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: isActive === false ? false : true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const status = user.isActive ? 'activated' : 'paused';
    
    console.log(`✅ Account ${status} for user: ${user.email}`);

    res.status(200).json({ 
      message: `Account ${status} successfully`,
      isActive: user.isActive 
    });

  } catch (error) {
    console.error('❌ Pause account error:', error);
    res.status(500).json({ 
      message: 'Failed to pause account',
      error: error.message 
    });
  }
};

/**
 * Delete Account
 * DELETE /api/profile/delete
 * @protected - Requires authentication
 */
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userEmail = user.email;

    // TODO: Add cascade deletes for related data
    // - Delete user's matches
    // - Delete user's messages
    // - Delete user's photos from storage
    // Example:
    // await Match.deleteMany({ $or: [{ user1: userId }, { user2: userId }] });
    // await Message.deleteMany({ sender: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    console.log(`✅ Account deleted for user: ${userEmail}`);

    res.status(200).json({ 
      message: 'Account deleted successfully' 
    });

  } catch (error) {
    console.error('❌ Delete account error:', error);
    res.status(500).json({ 
      message: 'Failed to delete account',
      error: error.message 
    });
  }
};

/**
 * Get Profile
 * GET /api/profile
 * @protected - Requires authentication
 */
exports.getProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });

  } catch (error) {
    console.error('❌ Get profile error:', error);
    res.status(500).json({ 
      message: 'Failed to get profile',
      error: error.message 
    });
  }
};
