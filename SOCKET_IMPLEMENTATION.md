# Socket.io Implementation Guide

## 🎉 What's Been Implemented

### 1. Socket Context Provider (`contexts/SocketContext.tsx`)
- **Purpose**: Manages Socket.io connection globally across the app
- **Features**:
  - Auto-connects on app launch if user is authenticated
  - Tracks online users in real-time
  - Provides connection status
  - Auto-reconnection with exponential backoff
  - Logs all socket events for debugging

### 2. Real-time Messaging (`app/chat/[id].tsx`)
- **Features**:
  - Sends messages via Socket.io when connected
  - Falls back to HTTP API if socket disconnected
  - Receives messages in real-time
  - Shows connection status in header (green dot = connected)
  - Messages saved to AsyncStorage for offline access
  - Auto-scrolls to bottom on new messages

### 3. Online Status Indicators (`app/(tabs)/matches.tsx`)
- **Features**:
  - Green badge on match cards for online users
  - Real-time updates when users go online/offline
  - Clicking match card opens chat

## 📡 Socket Events

### Events Emitted by App:
- `chat:join` - Join a chat room when opening chat screen
- `chat:leave` - Leave chat room when closing chat screen
- `message:send` - Send a new message
  ```js
  {
    chatId: string,
    content: string,
    type: 'text',
    recipientId: string
  }
  ```

### Events Listened by App:
- `connect` - Socket connected successfully
- `disconnect` - Socket disconnected
- `connect_error` - Connection error occurred
- `users:online:list` - Initial list of online users
- `user:online` - A user came online
- `user:offline` - A user went offline
- `message:new` - New message received
  ```js
  {
    _id: string,
    chatId: string,
    content: string,
    sender: string,
    createdAt: string,
    type: 'text'
  }
  ```

## 🔧 Backend Requirements

Your backend needs to emit these events:

### 1. When user connects:
```js
io.on('connection', (socket) => {
  const userId = socket.user._id; // From auth middleware
  
  // Notify others this user is online
  socket.broadcast.emit('user:online', { userId });
  
  // Send list of online users to this user
  const onlineUsers = getOnlineUserIds();
  socket.emit('users:online:list', { users: onlineUsers });
});
```

### 2. When user disconnects:
```js
io.on('disconnect', () => {
  const userId = socket.user._id;
  socket.broadcast.emit('user:offline', { userId });
});
```

### 3. When message is sent:
```js
socket.on('message:send', async ({ chatId, content, type, recipientId }) => {
  const message = await Message.create({
    chat: chatId,
    sender: socket.user._id,
    content,
    type
  });
  
  // Emit to recipient
  io.to(recipientId).emit('message:new', {
    _id: message._id,
    chatId: message.chat,
    content: message.content,
    sender: message.sender,
    createdAt: message.createdAt,
    type: message.type
  });
  
  // Also emit back to sender for confirmation
  socket.emit('message:new', {
    _id: message._id,
    chatId: message.chat,
    content: message.content,
    sender: message.sender,
    createdAt: message.createdAt,
    type: message.type
  });
});
```

### 4. Chat rooms (optional but recommended):
```js
socket.on('chat:join', ({ chatId }) => {
  socket.join(chatId);
  console.log(`User ${socket.user._id} joined chat ${chatId}`);
});

socket.on('chat:leave', ({ chatId }) => {
  socket.leave(chatId);
  console.log(`User ${socket.user._id} left chat ${chatId}`);
});

// Then emit to room instead of individual users:
socket.on('message:send', async ({ chatId, content, type }) => {
  const message = await Message.create({...});
  
  io.to(chatId).emit('message:new', {
    _id: message._id,
    chatId: message.chat,
    content: message.content,
    sender: message.sender,
    createdAt: message.createdAt,
    type: message.type
  });
});
```

## 🧪 Testing

### Test Socket Connection:
1. Open the app
2. Check console logs for:
   - `🔌 Connecting to socket server: ...`
   - `✅ Socket connected successfully! ...`

### Test Real-time Messaging:
1. Open chat with a match
2. Check header shows "Connected" with green dot
3. Send a message
4. Check console logs:
   - `🚀 Emitting message via socket...`
   - `✅ Message sent via socket`
5. Message should appear instantly

### Test Online Status:
1. Go to Matches tab
2. Online matches should have green badge
3. When a match goes offline, badge should disappear

## 🐛 Debugging

### Check Socket Connection:
Look for these console logs:
- `✅ Socket connected successfully!` - Good!
- `❌ Socket connection error:` - Check backend URL
- `⚠️ No token found` - User not logged in

### Check Message Sending:
- `🚀 Emitting message via socket...` - Message being sent
- `⚠️ Socket not connected, trying HTTP...` - Fallback to API
- `📨 New message received via socket:` - Message received

### Common Issues:
1. **Socket not connecting**:
   - Check backend is running
   - Check EXPO_PUBLIC_API_URL is correct
   - Check token is valid

2. **Messages not receiving**:
   - Check backend emits `message:new` event
   - Check backend includes correct chatId in event
   - Check console for received events

3. **Online status not updating**:
   - Check backend emits `user:online` and `user:offline` events
   - Check backend sends `users:online:list` on connection

## 📝 Next Steps

1. **Implement backend socket events** (most important!)
2. **Add typing indicators**:
   ```js
   socket.emit('typing:start', { chatId });
   socket.on('typing:start', ({ userId }) => ...);
   ```

3. **Add read receipts**:
   ```js
   socket.emit('message:read', { messageId, chatId });
   socket.on('message:read', ({ messageId }) => ...);
   ```

4. **Add delivery status**:
   - Track when message is delivered
   - Show checkmarks (single/double)

5. **Add push notifications**:
   - When app is in background
   - Using Expo Notifications

## 🎨 UI Features Added

### Chat Screen:
- **Connection indicator**: Shows "Connected" (green dot) or "Offline" (gray dot)
- **Real-time messages**: Appear instantly when received
- **Smooth scrolling**: Auto-scrolls to newest message
- **Instant feedback**: Message appears immediately when sent

### Matches Screen:
- **Online badges**: Green dot for online users
- **Click to chat**: Tap any match to open chat

## 🔒 Security Notes

- Socket connection uses JWT token authentication
- Token sent in `auth` object during connection
- Backend must validate token in Socket.io middleware
- Never send sensitive data without encryption

## 🚀 Performance Tips

- Messages are cached in AsyncStorage
- Socket reconnects automatically if disconnected
- Fallback to HTTP API if socket unavailable
- Minimal re-renders using React hooks

---

**Status**: ✅ Frontend fully implemented and ready
**Needs**: Backend socket event handlers (see Backend Requirements section)
