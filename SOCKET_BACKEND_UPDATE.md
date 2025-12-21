# Socket.io Backend - Message Events Missing!

## ❌ Problem

Tumhari `socket.js` file mein **message send/receive events nahi hain**. 

Frontend se ye events emit ho rahe hain:
- `message:send` - Message bhejne ke liye
- `chat:join` - Chat room join karne ke liye
- `chat:leave` - Chat room leave karne ke liye

Lekin backend mein ye handle nahi ho rahe!

## ✅ Solution - Add These Events

Apni `socket.js` file mein **connection handler** ke andar (line 75 ke baad) ye code add karo:

```javascript
// Chat room management
socket.on('chat:join', ({ chatId }) => {
  socket.join(chatId);
  console.log(`💬 User ${userIdString} joined chat room: ${chatId}`);
  console.log(`📍 Socket rooms:`, Array.from(socket.rooms));
});

socket.on('chat:leave', ({ chatId }) => {
  socket.leave(chatId);
  console.log(`👋 User ${userIdString} left chat room: ${chatId}`);
});

// Message sending
socket.on('message:send', async ({ chatId, content, type, recipientId }) => {
  console.log(`📨 Message received from ${userIdString} to chat ${chatId}`);
  
  try {
    // Import your Message model at the top:
    // const Message = require('../models/Message');
    // const Chat = require('../models/Chat');
    
    // 1. Save message to database
    const newMessage = await Message.create({
      chat: chatId,
      sender: socket.userId,
      content: content,
      type: type || 'text',
      isRead: false,
      createdAt: new Date()
    });
    
    // 2. Populate sender info
    await newMessage.populate('sender', 'name image');
    
    // 3. Update chat's lastMessage
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: newMessage._id,
      updatedAt: new Date()
    });
    
    console.log(`✅ Message saved to DB:`, newMessage._id);
    
    // 4. Prepare message payload
    const messagePayload = {
      _id: newMessage._id,
      chatId: chatId,
      content: newMessage.content,
      sender: {
        _id: newMessage.sender._id,
        name: newMessage.sender.name,
        image: newMessage.sender.image
      },
      createdAt: newMessage.createdAt,
      type: newMessage.type,
      isRead: false
    };
    
    // 5. Emit to chat room (all users in that chat)
    sio.to(chatId).emit('message:new', messagePayload);
    console.log(`📤 Message emitted to chat room: ${chatId}`);
    
    // 6. Also emit to specific recipient if provided
    if (recipientId) {
      sio.to(String(recipientId)).emit('message:new', messagePayload);
      console.log(`📤 Message also sent to user: ${recipientId}`);
    }
    
    // 7. Send success confirmation to sender
    socket.emit('message:sent', {
      success: true,
      messageId: newMessage._id,
      chatId: chatId
    });
    
  } catch (error) {
    console.error('❌ Error saving/emitting message:', error);
    socket.emit('message:error', {
      success: false,
      error: error.message,
      chatId: chatId
    });
  }
});
```

## 📍 Exact Location to Add

Tumhari current file mein:

```javascript
socket.on('connection', (socket) => {
  // ... existing code ...
  
  // 🔽 ADD MESSAGE EVENTS HERE (after line 75)
  
  socket.on('chat:join', ({ chatId }) => {
    // ... code above ...
  });
  
  socket.on('message:send', async ({ chatId, content, type, recipientId }) => {
    // ... code above ...
  });
  
  // Then continue with existing events:
  socket.on('test:notification', () => {
    // ... existing code ...
  });
  
  socket.on('typing', async ({ chatId, toUserId, isTyping }) => {
    // ... existing code ...
  });
  
  // ... rest of the code ...
});
```

## 🎯 Important Notes

1. **Import Models** - Top of file mein add karo:
   ```javascript
   const Message = require('../models/Message');
   const Chat = require('../models/Chat');
   ```

2. **Chat Room Join** - Jab user chat screen kholta hai, `chat:join` event automatically call hota hai

3. **Room Emit** - `sio.to(chatId).emit()` se chat ke **dono users** ko message milega

4. **Database Save** - Message pehle database mein save hota hai, phir emit hota hai

5. **Error Handling** - Agar error aaye to sender ko `message:error` event emit hoga

## 🧪 Testing

1. **Backend run karo** with these changes
2. **Frontend se message bhejo**
3. **Check console logs**:
   - `📨 Message received from ...`
   - `✅ Message saved to DB: ...`
   - `📤 Message emitted to chat room: ...`
4. **Recipient ko real-time mein message dikh jayega!**

## 📝 Quick Summary

**Add karna hai:**
- `chat:join` event - Line 75 ke baad
- `chat:leave` event - Uske baad  
- `message:send` event - Uske baad

**Ye teen events add karte hi messaging work karega!** 🚀
