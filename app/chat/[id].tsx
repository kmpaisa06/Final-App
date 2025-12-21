import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSocket } from '../../contexts/SocketContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function ChatScreen() {
  const { id: matchId, name, photo } = useLocalSearchParams();
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const { socket, isConnected } = useSocket();

  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Log socket connection status changes
  useEffect(() => {
    console.log('🔄 Socket status changed - Connected:', isConnected, 'Socket:', !!socket);
  }, [isConnected, socket]);

  useEffect(() => {
    initializeChat();
  }, []);

  // Socket.io listeners for real-time messages
  useEffect(() => {
    if (!socket || !chatId) {
      console.log('⚠️ Socket or chatId not available:', { socket: !!socket, chatId });
      return;
    }

    // Wait for socket to be connected before setting up listeners
    if (!isConnected) {
      console.log('⚠️ Socket not connected yet, waiting...');
      return;
    }

    console.log('🔌 Setting up socket listeners for chat:', chatId);
    console.log('🔌 Socket connected:', isConnected);
    console.log('🔌 Socket ID:', socket.id);
    console.log('🔌 Current user:', currentUserId);

    // Join chat room FIRST - wait a bit to ensure socket is fully ready
    setTimeout(() => {
      console.log('🚪 Joining chat room...');
      socket.emit('chat:join', { chatId, userId: currentUserId });
      socket.emit('join', chatId);
      socket.emit('joinChat', chatId); // Additional event name
      socket.emit('joinRoom', chatId); // Some backends use this
      console.log('✅ Emitted join events for chat:', chatId);
    }, 100);

    // Listen for new messages - this receives messages from other users
    const handleNewMessage = (data: any) => {
      console.log('📨 ===== NEW MESSAGE RECEIVED =====');
      console.log('📨 Full data:', JSON.stringify(data, null, 2));
      console.log('📨 Message chatId:', data.chatId || data.chat || data.message?.chat);
      console.log('📨 Current chatId:', chatId);
      
      // Check if message is for this chat - handle both string and object comparisons
      const messageChatId = data.chatId || data.chat || data.message?.chat;
      const chatIdStr = String(chatId);
      const msgChatIdStr = String(messageChatId);
      
      console.log('🔍 Comparing chatIds:', { messageChatId: msgChatIdStr, currentChat: chatIdStr });
      
      if (msgChatIdStr === chatIdStr || messageChatId === chatId) {
        const newMsg = {
          _id: data._id || data.id || data.message?._id || Date.now().toString(),
          content: data.content || data.message?.content,
          sender: data.sender || data.message?.sender,
          createdAt: data.createdAt || data.message?.createdAt || new Date().toISOString(),
          type: data.type || data.message?.type || 'text',
        };

        console.log('✅ Adding message to chat:', newMsg._id);

        setMessages((prev) => {
          // Check if message already exists
          const exists = prev.some(m => m._id === newMsg._id);
          if (exists) {
            console.log('⚠️ Message already exists, skipping');
            return prev;
          }
          
          console.log('➕ Adding new message to list');
          const updated = [...prev, newMsg];
          // Save to AsyncStorage
          AsyncStorage.setItem(`chat_${chatId}`, JSON.stringify(updated)).catch(err => 
            console.error('Error saving messages:', err)
          );
          return updated;
        });

        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        console.log('⚠️ Message not for this chat, ignoring');
      }
    };

    // Listen to multiple possible event names that backend might use
    socket.on('message:new', handleNewMessage);
    socket.on('newMessage', handleNewMessage);
    socket.on('receiveMessage', handleNewMessage);
    socket.on('message', handleNewMessage); // Simple 'message' event
    socket.on('chat:message', handleNewMessage); // Namespaced event
    
    console.log('✅ All socket listeners registered for chat:', chatId);

    return () => {
      console.log('🧹 Cleaning up socket listeners for chat:', chatId);
      socket.off('message:new', handleNewMessage);
      socket.off('newMessage', handleNewMessage);
      socket.off('receiveMessage', handleNewMessage);
      socket.off('message', handleNewMessage);
      socket.off('chat:message', handleNewMessage);
      socket.emit('chat:leave', { chatId });
      socket.emit('leave', chatId);
      console.log('👋 Left chat room:', chatId);
    };
  }, [socket, chatId, currentUserId, isConnected]);

  const loadLocalMessages = async () => {
    if (!chatId) return;
    
    try {
      const storedMessages = await AsyncStorage.getItem(`chat_${chatId}`);
      if (storedMessages) {
        const parsedMessages = JSON.parse(storedMessages);
        setMessages(parsedMessages);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const initializeChat = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (!token || !userData) {
        console.log('❌ No token or user data');
        setLoading(false);
        return;
      }

      const user = JSON.parse(userData);
      const userId = user.id || user._id;
      setCurrentUserId(userId);

      console.log('🔍 Current user ID:', userId);
      console.log('🔍 Match ID:', matchId);
      
      // Step 1: Get existing chat from backend (not create new one)
      console.log('💬 Getting existing chat from backend...');
      
      try {
        // First try to get chat by creating/ensuring it exists
        const chatResponse = await axios.post(
          `${API_URL}/api/chats`,
          { userId: matchId },
          { 
            headers: { Authorization: `Bearer ${token}` },
            timeout: 15000
          }
        );

        console.log('✅ Chat response:', chatResponse.data);
        const backendChatId = chatResponse.data._id;
        
        if (!backendChatId) {
          throw new Error('No chat ID in response');
        }
        
        console.log('💬 Using Chat ID:', backendChatId);
         setChatId(backendChatId);
        
        // Step 2: Fetch messages from backend
        await fetchMessages(backendChatId, token);
        setLoading(false);
      } catch (chatError: any) {
        console.error('❌ Backend chat failed:', chatError.response?.data || chatError.message);
        
        // Try to get chat list and find existing chat with this user
        try {
          console.log('🔄 Trying to find existing chat...');
          const chatsResponse = await axios.get(
            `${API_URL}/api/chats`,
            { 
              headers: { Authorization: `Bearer ${token}` },
              timeout: 10000
            }
          );
          
          console.log('📋 Got chats list:', chatsResponse.data?.length);
          
          // Find chat with this match
          const existingChat = chatsResponse.data?.find((chat: any) => 
            chat.participants?.some((p: any) => 
              String(p._id) === String(matchId) || String(p) === String(matchId)
            )
          );
          
          if (existingChat) {
            console.log('✅ Found existing chat:', existingChat._id);
            setChatId(existingChat._id);
            await fetchMessages(existingChat._id, token);
            setLoading(false);
          } else {
            throw new Error('No existing chat found');
          }
        } catch (listError) {
          console.error('❌ Could not find existing chat:', listError);
          setLoading(false);
          
          Alert.alert(
            'Chat Unavailable',
            'Unable to load chat. Please make sure you have an active connection with this user.',
            [{ text: 'Go Back', onPress: () => router.back() }]
          );
        }
      }
    } catch (error: any) {
      console.error('❌ Error initializing chat:', error.response?.data || error.message);
      setLoading(false);
    }
  };

  const fetchMessages = async (chatIdToFetch: string, token: string) => {
    try {
      console.log('📥 Fetching messages for chat:', chatIdToFetch);
      
      const response = await axios.get(
        `${API_URL}/api/messages/${chatIdToFetch}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log('✅ Messages response:', response.data);

      if (response.data.messages && Array.isArray(response.data.messages)) {
        setMessages(response.data.messages);
        
        // Mark messages as read
        if (response.data.messages.length > 0) {
          await axios.post(
            `${API_URL}/api/messages/${chatIdToFetch}/read-all`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          ).catch(err => console.log('⚠️ Could not mark as read:', err.message));
        }
      } else {
        // No messages yet - that's fine
        console.log('📭 No messages yet');
        setMessages([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching messages:', error.response?.data || error.message);
      // If 404 or chat doesn't exist, just set empty messages
      if (error.response?.status === 404) {
        console.log('📭 Chat not found - starting fresh');
        setMessages([]);
      }
    }
  };

  const sendMessage = async () => {
    console.log('🔵 Send button pressed!');
    console.log('📝 Message:', newMessage);
    console.log('💬 Chat ID:', chatId);
    console.log('👤 Recipient ID:', matchId);
    console.log('⏳ Sending:', sending);
    console.log('🔌 Socket connected:', isConnected);
    
    if (!newMessage.trim()) {
      console.log('❌ Message is empty');
      return;
    }
    
    if (!chatId) {
      console.log('❌ No chat ID');
      Alert.alert('Error', 'Chat not initialized. Please try again.');
      return;
    }
    
    if (sending) {
      console.log('❌ Already sending');
      return;
    }

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No authentication token');
      }

      console.log('🚀 Sending message to backend...');
      console.log('📤 URL:', `${API_URL}/api/messages/${chatId}`);
      console.log('📤 Body:', { content: messageText });

      // Send via HTTP to backend (this will save to database)
      const response = await axios.post(
        `${API_URL}/api/messages/${chatId}`,
        { content: messageText },
        { 
          headers: { Authorization: `Bearer ${token}` },
          timeout: 15000
        }
      );

      console.log('✅ Message saved to database:', response.data);

      // Add message to local state immediately for instant feedback
      const savedMessage = response.data;
      setMessages((prev) => {
        // Check if message already exists
        const exists = prev.some(m => m._id === savedMessage._id);
        if (exists) return prev;
        return [...prev, savedMessage];
      });
      
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      // Also emit via socket for real-time update to recipient
      if (socket && isConnected) {
        console.log('🔌 ===== EMITTING MESSAGE VIA SOCKET =====');
        console.log('🔌 Chat ID:', chatId);
        console.log('🔌 Recipient ID:', matchId);
        console.log('🔌 Sender ID:', currentUserId);
        console.log('🔌 Message:', messageText);
        
        const socketMessageData = {
          chatId: chatId,
          chat: chatId,
          content: messageText,
          text: messageText,
          message: messageText,
          type: 'text',
          recipientId: matchId,
          to: matchId,
          sender: currentUserId,
          senderId: currentUserId,
          from: currentUserId,
          _id: savedMessage._id,
          createdAt: savedMessage.createdAt
        };
        
        // Try multiple event names to ensure compatibility with different backends
        socket.emit('message:send', socketMessageData);
        socket.emit('sendMessage', socketMessageData);
        socket.emit('message', socketMessageData);
        socket.emit('chat:message', socketMessageData);
        socket.emit('send_message', socketMessageData);

        console.log('✅ Socket events emitted with data:', socketMessageData);
      } else {
        console.log('⚠️ Socket not connected, message sent via HTTP only');
        console.log('⚠️ Socket exists:', !!socket);
        console.log('⚠️ Is connected:', isConnected);
      }

    } catch (error: any) {
      console.error('❌ Error sending message:', error.response?.data || error.message);
      setNewMessage(messageText); // Restore message on error
      
      // Show specific error to user
      let errorMsg = 'Failed to send message. ';
      if (error.code === 'ECONNABORTED') {
        errorMsg += 'Request timed out.';
      } else if (error.response?.data?.msg) {
        errorMsg = error.response.data.msg;
      } else if (error.response?.status === 404) {
        errorMsg = 'Chat not found. Please restart the chat.';
      } else {
        errorMsg += 'Please try again.';
      }
      Alert.alert('Error', errorMsg);
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMyMessage = String(item.sender?._id || item.sender) === String(currentUserId);
    const messageTime = new Date(item.createdAt).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View style={[styles.messageContainer, isMyMessage && styles.myMessageContainer]}>
        <View style={[styles.messageBubble, isMyMessage ? styles.myMessage : styles.theirMessage]}>
          <Text style={[styles.messageText, isMyMessage && styles.myMessageText]}>
            {item.content}
          </Text>
          <Text style={[styles.messageTime, isMyMessage && styles.myMessageTime]}>
            {messageTime}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#FF6B9D', '#C06C84']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Image
              source={{ uri: (photo as string) || 'https://via.placeholder.com/40' }}
              style={styles.headerPhoto}
            />
            <Text style={styles.headerName}>{name || 'User'}</Text>
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading chat...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#FF6B9D', '#C06C84']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Image
            source={{ uri: (photo as string) || 'https://via.placeholder.com/40' }}
            style={styles.headerPhoto}
          />
          <View>
            <Text style={styles.headerName}>{name || 'User'}</Text>
            <View style={styles.statusContainer}>
              <View style={[styles.statusDot, isConnected && styles.statusDotConnected]} />
              <Text style={styles.statusText}>
                {isConnected ? 'Connected' : 'Offline'}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Messages List */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>Start the conversation!</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item, index) => item._id || index.toString()}
            renderItem={renderMessage}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />
        )}

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor="#999"
              value={newMessage}
              onChangeText={(text) => {
                console.log('📝 Text changed:', text);
                setNewMessage(text);
              }}
              multiline
              maxLength={500}
              returnKeyType="default"
            />
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.sendButton,
              (!newMessage.trim() || sending) && styles.sendButtonDisabled,
              pressed && { opacity: 0.7 }
            ]}
            onPress={() => {
              console.log('👆 SEND BUTTON PRESSED!');
              console.log('📝 Message:', newMessage);
              console.log('🔒 Disabled?', !newMessage.trim() || sending);
              sendMessage();
            }}
            disabled={!newMessage.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 16,
  },
  backButton: {
    marginRight: 12,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#fff',
  },
  headerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#999',
    marginRight: 4,
  },
  statusDotConnected: {
    backgroundColor: '#4ade80',
  },
  statusText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  myMessage: {
    backgroundColor: '#FF6B9D',
    borderBottomRightRadius: 4,
  },
  theirMessage: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  messageTime: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  myMessageTime: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  inputWrapper: {
    flex: 1,
    marginRight: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
    color: '#333',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF6B9D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
});
