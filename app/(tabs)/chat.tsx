import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function Chat() {
  const router = useRouter();
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (!token || !userData) {
        console.log('No token or user data found');
        return;
      }

      const user = JSON.parse(userData);
      setCurrentUserId(user.id || user._id);

      console.log('💬 Fetching chats from backend...');
      
      // Fetch chats from backend
      const response = await axios.get(`${API_URL}/api/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('✅ Chats response:', response.data);

      if (Array.isArray(response.data)) {
        setChats(response.data);
      } else {
        setChats([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching chats:', error.response?.data || error.message);
      // If chats endpoint fails, fallback to matches
      if (error.response?.status === 404 || error.response?.status === 500) {
        console.log('⚠️ Chats endpoint failed, fetching matches instead...');
        await fetchMatchesFallback();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchMatchesFallback = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      const response = await axios.get(`${API_URL}/api/profile/matches`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('✅ Matches fallback response:', response.data);

      if (response.data.success && response.data.matches) {
        // Convert matches to chat format
        const matchesAsChats = response.data.matches.map((match: any) => ({
          _id: `temp_${match._id || match.id}`,
          participants: [{ _id: match._id || match.id, name: match.name, avatar: match.photos?.[0] }],
          lastMessage: null,
          unread: 0,
        }));
        setChats(matchesAsChats);
      }
    } catch (err) {
      console.error('❌ Matches fallback also failed:', err);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchChats();
  };

  const handleChatPress = (chat: any) => {
    console.log('Opening chat:', chat);
    
    // Find the other participant (not the current user)
    const otherParticipant = chat.participants?.find(
      (p: any) => (p._id || p.id) !== currentUserId
    );

    if (!otherParticipant) {
      console.error('❌ Could not find other participant');
      return;
    }
    
    const matchId = otherParticipant._id || otherParticipant.id;
    const matchName = otherParticipant.name || 'User';
    const matchPhoto = otherParticipant.avatar || otherParticipant.photo || 'https://via.placeholder.com/100';
    
    router.push({
      pathname: '/chat/[id]',
      params: {
        id: matchId,
        name: matchName,
        photo: matchPhoto,
      },
    });
  };

  const renderChat = ({ item }: { item: any }) => {
    // Find the other participant
    const otherParticipant = item.participants?.find(
      (p: any) => (p._id || p.id) !== currentUserId
    );

    if (!otherParticipant) return null;

    const chatPhoto = otherParticipant.avatar || otherParticipant.photo || 'https://via.placeholder.com/100';
    const chatName = otherParticipant.name || 'User';
    const lastMessage = item.lastMessage?.content || 'Start chatting!';
    const unreadCount = item.unread || 0;
    const hasUnread = unreadCount > 0;

    // Format time
    let timeText = '';
    if (item.lastMessage?.createdAt) {
      const messageDate = new Date(item.lastMessage.createdAt);
      const today = new Date();
      const isToday = messageDate.toDateString() === today.toDateString();
      
      if (isToday) {
        timeText = messageDate.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      } else {
        timeText = messageDate.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      }
    }

    return (
      <TouchableOpacity 
        style={styles.chatCard}
        onPress={() => handleChatPress(item)}
        activeOpacity={0.7}
      >
        <Image 
          source={{ uri: chatPhoto }}
          style={styles.chatPhoto}
        />
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={[styles.chatName, hasUnread && styles.chatNameUnread]}>
              {chatName}
            </Text>
            {timeText && (
              <Text style={[styles.timeText, hasUnread && styles.timeTextUnread]}>
                {timeText}
              </Text>
            )}
          </View>
          <View style={styles.messagePreview}>
            <Text 
              style={[styles.messageText, hasUnread && styles.messageTextUnread]} 
              numberOfLines={1}
            >
              {lastMessage}
            </Text>
            {hasUnread && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#ccc" />
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#FF6B9D', '#C06C84']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.headerTitle}>Chats</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading your chats...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FF6B9D', '#C06C84']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Chats</Text>
        <Text style={styles.chatCount}>
          {chats.length} {chats.length === 1 ? 'Chat' : 'Chats'}
        </Text>
      </LinearGradient>

      {chats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No Chats Yet</Text>
          <Text style={styles.emptyText}>
            Match with someone to start chatting!
          </Text>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item, index) => item._id || index.toString()}
          renderItem={renderChat}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#FF6B9D']}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  matchCount: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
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
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
  },
  listContainer: {
    padding: 16,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  chatPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  chatNameUnread: {
    fontWeight: '700',
    color: '#000',
  },
  timeText: {
    fontSize: 12,
    color: '#999',
  },
  timeTextUnread: {
    color: '#FF6B9D',
    fontWeight: '600',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messageText: {
    flex: 1,
    fontSize: 14,
    color: '#999',
  },
  messageTextUnread: {
    color: '#666',
    fontWeight: '600',
  },
  unreadBadge: {
    backgroundColor: '#FF6B9D',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginLeft: 8,
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  chatCount: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
});
