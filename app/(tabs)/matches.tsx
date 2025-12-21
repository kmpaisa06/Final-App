import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { router } from 'expo-router';
import { useSocket } from '../../contexts/SocketContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function Matches() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { onlineUsers } = useSocket();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');

      if (!token) {
        Alert.alert('Error', 'Please login first');
        router.replace('/(auth)/login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/profile/matches`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log('📊 Matches response:', response.data);

      // Backend returns { success, matches }
      const matchesData = response.data.matches || response.data.suggestions || response.data || [];
      setMatches(matchesData);
    } catch (error: any) {
      console.error('Error fetching matches:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const renderMatchItem = ({ item }: { item: any }) => {
    const age = item.age || (item.dob ? calculateAge(item.dob) : 'N/A');
    const photo = item.image || item.photos?.[0] || 'https://via.placeholder.com/300';
    const matchId = item._id || item.id;
    const isOnline = matchId && onlineUsers.has(matchId);

    return (
      <TouchableOpacity
        style={styles.matchCard}
        onPress={() => {
          // Navigate to chat with match
          router.push({
            pathname: '/chat/[id]',
            params: {
              id: matchId,
              name: item.name,
              photo: photo,
            },
          });
        }}
      >
        <Image
          source={{ uri: photo }}
          style={styles.matchPhoto}
        />
        {isOnline && (
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.matchGradient}
        />
        <View style={styles.matchInfo}>
          <Text style={styles.matchName}>
            {item.name}, {age}
          </Text>
          {item.occupation && (
            <Text style={styles.matchOccupation}>{item.occupation}</Text>
          )}
        </View>
        <View style={styles.messageIcon}>
          <Ionicons name="chatbubble" size={24} color="#fff" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B9D" />
        <Text style={styles.loadingText}>Loading your matches...</Text>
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
        <Text style={styles.headerTitle}>Matches</Text>
        <TouchableOpacity onPress={fetchMatches}>
          <Ionicons name="refresh-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {matches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-dislike-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No Matches Yet</Text>
          <Text style={styles.emptyText}>
            Keep swiping to find your perfect match!
          </Text>
          <TouchableOpacity
            style={styles.swipeButton}
            onPress={() => router.push('/(tabs)/dashboard')}
          >
            <LinearGradient
              colors={['#FF6B9D', '#C06C84']}
              style={styles.swipeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="heart" size={20} color="#fff" />
              <Text style={styles.swipeText}>Start Swiping</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={matches}
          renderItem={renderMatchItem}
          keyExtractor={(item) => item._id || item.userId}
          numColumns={2}
          contentContainerStyle={styles.matchesList}
          showsVerticalScrollIndicator={false}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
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
    marginBottom: 30,
  },
  swipeButton: {
    width: 200,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
  },
  swipeGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  swipeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  matchesList: {
    padding: 10,
  },
  matchCard: {
    flex: 1,
    margin: 5,
    height: 250,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  matchPhoto: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  onlineBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ade80',
  },
  matchGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  matchInfo: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  matchName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  matchOccupation: {
    fontSize: 14,
    color: '#fff',
    marginTop: 2,
  },
  messageIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,107,157,0.9)',
    borderRadius: 20,
    padding: 8,
  },
});
