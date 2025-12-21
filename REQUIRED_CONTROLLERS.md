# Required Controller Functions

Bhai, ab ye dono controller files ka code chahiye:

## 1️⃣ Chat Controller (`controllers/chat.controller.js`)

```javascript
// Specifically need these functions:
exports.ensureDirect = async (req, res) => {
  // This function code needed
  // Should handle: POST /api/chats
  // Body: { userId }
  // Creates or finds existing chat between two users
};

exports.listMine = async (req, res) => {
  // This function code needed
  // Should handle: GET /api/chats
  // Returns all chats for logged-in user
};
```

## 2️⃣ Message Controller (`controllers/message.controller.js`)

```javascript
// Specifically need these functions:
exports.sendTextOrGif = async (req, res) => {
  // This function code needed ⚠️ MOST IMPORTANT
  // Should handle: POST /api/messages/:chatId
  // Body: { content, type }
  // Saves message and returns it
};

exports.getMessages = async (req, res) => {
  // This function code needed
  // Should handle: GET /api/messages/:chatId
  // Returns all messages in a chat
};

exports.markReadAll = async (req, res) => {
  // This function code needed
  // Should handle: POST /api/messages/:chatId/read-all
  // Marks all messages as read
};
```

---

## 📤 Please Send:

**FULL CODE of these files:**
1. `controllers/chat.controller.js` 
2. `controllers/message.controller.js`

These are the files where 500 errors are happening!

Once you send these, I'll:
- ✅ Fix the 500 errors
- ✅ Add socket integration  
- ✅ Make real-time messaging work perfectly

**Just copy-paste the entire controller files!** 📋
