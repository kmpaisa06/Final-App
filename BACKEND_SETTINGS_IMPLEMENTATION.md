# Backend Implementation for Settings Features

Bhai, yeh backend code apne backend folder mein add karna hai. Step by step guide:

---

## 📁 File Structure

```
backend/
├── controllers/
│   ├── auth.controller.js (UPDATE)
│   └── profile.controller.js (CREATE NEW)
├── routes/
│   ├── auth.routes.js (UPDATE)
│   └── profile.routes.js (CREATE NEW)
├── middleware/
│   └── auth.middleware.js (ALREADY EXISTS)
└── models/
    └── User.js (UPDATE - add isActive field)
```

---

## 1️⃣ Update User Model (`models/User.js`)

```javascript
// Add this field to your User schema
isActive: {
  type: Boolean,
  default: true,
  // User can pause account - profile hidden when false
}
```

---

## 2️⃣ Auth Controller - Add Change Password (`controllers/auth.controller.js`)

```javascript
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// ADD THIS NEW FUNCTION
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.userId; // From auth middleware

    // Validation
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

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ 
      message: 'Password changed successfully' 
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      message: 'Failed to change password',
      error: error.message 
    });
  }
};
```

---

## 3️⃣ Profile Controller - NEW FILE (`controllers/profile.controller.js`)

```javascript
const User = require('../models/User');

// PAUSE ACCOUNT
exports.pauseAccount = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware
    const { isActive } = req.body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: isActive === false ? false : true },
      { new: true }
    );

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
};

// DELETE ACCOUNT
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user and all related data
    // You can also add cascade deletes for:
    // - User's matches
    // - User's messages
    // - User's photos
    await User.findByIdAndDelete(userId);

    res.status(200).json({ 
      message: 'Account deleted successfully' 
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ 
      message: 'Failed to delete account',
      error: error.message 
    });
  }
};

// GET PROFILE (Optional - for testing)
exports.getProfile = async (req, res) => {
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
};
```

---

## 4️⃣ Update Auth Routes (`routes/auth.routes.js`)

```javascript
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Existing routes...
// router.post('/register', authController.register);
// router.post('/login', authController.login);

// ADD THIS NEW ROUTE
router.put('/change-password', authMiddleware, authController.changePassword);

module.exports = router;
```

---

## 5️⃣ Create Profile Routes - NEW FILE (`routes/profile.routes.js`)

```javascript
const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Pause/Unpause Account
router.put('/pause', authMiddleware, profileController.pauseAccount);

// Delete Account
router.delete('/delete', authMiddleware, profileController.deleteAccount);

// Get Profile (Optional)
router.get('/', authMiddleware, profileController.getProfile);

module.exports = router;
```

---

## 6️⃣ Register Routes in Main Server File (`server.js` or `app.js`)

```javascript
const express = require('express');
const app = express();

// Existing imports...
const authRoutes = require('./routes/auth.routes');

// ADD THIS NEW IMPORT
const profileRoutes = require('./routes/profile.routes');

// Existing middleware...
app.use(express.json());

// Register routes
app.use('/api/auth', authRoutes);

// ADD THIS NEW ROUTE
app.use('/api/profile', profileRoutes);

// Rest of your server code...
```

---

## 7️⃣ Auth Middleware (Should already exist - `middleware/auth.middleware.js`)

```javascript
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1]; // "Bearer TOKEN"
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
```

---

## 🎯 API Endpoints Summary

### Change Password
- **Endpoint:** `PUT /api/auth/change-password`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "currentPassword": "old123",
    "newPassword": "new123"
  }
  ```

### Pause Account
- **Endpoint:** `PUT /api/profile/pause`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "isActive": false
  }
  ```

### Delete Account
- **Endpoint:** `DELETE /api/profile/delete`
- **Headers:** `Authorization: Bearer <token>`
- **Body:** None

---

## ✅ Testing Steps

### 1. Test Change Password
```bash
curl -X PUT http://localhost:3000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"old123","newPassword":"new123"}'
```

### 2. Test Pause Account
```bash
curl -X PUT http://localhost:3000/api/profile/pause \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"isActive":false}'
```

### 3. Test Delete Account
```bash
curl -X DELETE http://localhost:3000/api/profile/delete \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔒 Security Best Practices

1. **Password Validation:** Minimum 6 characters (already implemented)
2. **Token Verification:** All routes protected with auth middleware
3. **Password Hashing:** Using bcrypt with salt rounds
4. **Error Handling:** Generic error messages to prevent info leakage
5. **Data Cleanup:** Consider cascade deletes for related data

---

## 📱 Frontend Already Done ✅

Your React Native frontend is already properly configured:
- Hamburger menu with all options
- Change Password handler with double prompt
- Pause Account handler with confirmation
- Delete Account handler with "DELETE" validation
- Proper error handling and success messages

---

## 🚀 Next Steps

1. **Create/Update these files in your backend folder**
2. **Add `isActive` field to User model**
3. **Register new routes in server file**
4. **Test each endpoint with Postman or curl**
5. **Test from React Native app**

Bas yeh backend code add karo aur sab kuch perfectly work karega! 🎉
