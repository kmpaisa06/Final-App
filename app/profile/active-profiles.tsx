import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

interface ActiveProfile {
  id: string;
  name: string;
  age: number;
  photo: string | null;
  location: string;
  distance: string;
  education: string;
  lastActive: string;
  isOnline: boolean;
  about: string;
  interests: string[];
}

const placeholderImage = 'https://via.placeholder.com/600x800.png?text=HeartHub';

const calculateAge = (dob?: string) => {
  if (!dob) return 25;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const isUserOnline = (lastActive?: string) => {
  if (!lastActive) return false;
  const now = new Date();
  const last = new Date(lastActive);
  const diffMinutes = (now.getTime() - last.getTime()) / (1000 * 60);
  return diffMinutes < 10;
};

const getLastActiveText = (lastActive?: string) => {
  if (!lastActive) return 'Some time ago';
  const now = new Date();
  const last = new Date(lastActive);
  const diffMinutes = (now.getTime() - last.getTime()) / (1000 * 60);
  if (diffMinutes < 2) return 'Online now';
  if (diffMinutes < 60) return `${Math.floor(diffMinutes)} min ago`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} hr ago`;
  return 'Some time ago';
};

const getInterestsFromProfile = (profile: any) => {
  const interests: string[] = [];
  if (profile.education) interests.push(profile.education);
  if (profile.relationship_intent) interests.push(profile.relationship_intent);
  if (profile.gender_interest) interests.push('Dating');
  if (Array.isArray(profile.interests) && profile.interests.length) {
    profile.interests.slice(0, 3).forEach((interest: string) => interests.push(interest));
  }
  if (interests.length === 0) {
    interests.push('Music', 'Travel', 'Food');
  }
  return interests.slice(0, 3);
};

export default function ActiveProfiles() {
  const [profiles, setProfiles] = useState<ActiveProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const onlineCount = useMemo(
    () => profiles.filter(profile => profile.lastActive === 'Online now').length,
    [profiles]
  );

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Login required', 'Please login again to view profiles.');
        router.replace('/(auth)/login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/profile/suggestions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data || {};
      if (data.success) {
        const transformed: ActiveProfile[] = (data.suggestions || []).map((profile: any) => ({
          id: profile._id,
          name: profile.name,
          age: calculateAge(profile.dob),
          photo:
            profile.photos && profile.photos.length > 0
              ? profile.photos[0]
              : placeholderImage,
          location: profile.location || 'Unknown',
          distance: `${Math.floor(Math.random() * 10) + 1} km away`,
          education: profile.education || 'Professional',
          lastActive: getLastActiveText(profile.lastActive),
          isOnline: isUserOnline(profile.lastActive),
          about: profile.about || 'Hey there! I am using HeartHub 💕',
          interests: getInterestsFromProfile(profile),
        }));
        setProfiles(transformed);
      } else {
        setProfiles([]);
      }
    } catch (error) {
      console.error('Error fetching active profiles:', error);
      setProfiles([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleLike = async (profileId: string) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('Please login again');
      await axios.post(
        `${API_URL}/api/profile/like`,
        { profileId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfiles(prev => prev.filter(profile => profile.id !== profileId));
    } catch (error: any) {
      console.error('Error liking profile:', error);
      Alert.alert('Error', error.response?.data?.message || 'Unable to like profile');
    }
  };

  const handleMessage = (profile: ActiveProfile) => {
    Alert.alert('Coming Soon', `Chat with ${profile.name} is coming soon!`);
  };

  const renderProfileCard = ({ item }: { item: ActiveProfile }) => (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        <Image source={{ uri: item.photo || placeholderImage }} style={styles.image} />
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, item.lastActive === 'Online now' ? styles.statusOnline : styles.statusOffline]} />
          <Text style={[styles.statusText, item.lastActive === 'Online now' && styles.statusTextOnline]}>
            {item.lastActive}
          </Text>
        </View>
        <View style={styles.fabRow}>
          <TouchableOpacity style={styles.messageFab} onPress={() => handleMessage(item)}>
            <Ionicons name="chatbubble" size={18} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.likeFab} onPress={() => handleLike(item.id)}>
            <Ionicons name="heart" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName} numberOfLines={1}>
            {item.name}, {item.age}
          </Text>
          <Ionicons name="star" size={18} color="#FACC15" />
        </View>
        <Text style={styles.education} numberOfLines={1}>
          {item.education}
        </Text>
        <View style={styles.inlineRow}>
          <Ionicons name="location" size={16} color="#6B7280" />
          <Text style={styles.inlineText} numberOfLines={1}>
            {item.location} • {item.distance}
          </Text>
        </View>
        <Text style={styles.about} numberOfLines={2}>
          {item.about}
        </Text>
        <View style={styles.tagsRow}>
          {item.interests.slice(0, 2).map((interest, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{interest}</Text>
            </View>
          ))}
          {item.interests.length > 2 && (
            <View style={styles.tagMuted}>
              <Text style={styles.tagMutedText}>+{item.interests.length - 2}</Text>
            </View>
          )}
        </View>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.messageButton} onPress={() => handleMessage(item)}>
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.likeButton} onPress={() => handleLike(item.id)}>
            <Text style={styles.likeButtonText}>Like</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Active Profiles</Text>
        <TouchableOpacity onPress={fetchProfiles} style={styles.headerButton}>
          {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="refresh" size={22} color="#fff" />}
        </TouchableOpacity>
      </LinearGradient>

      <FlatList
        data={profiles}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 50, gap: 16 }}
        renderItem={renderProfileCard}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchProfiles(); }} />}
        ListHeaderComponent={() => (
          <View>
            <View style={styles.headerCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="people" size={24} color="#FF6B9D" />
                <View>
                  <Text style={styles.headerCardTitle}>Active right now</Text>
                  <Text style={styles.headerCardSubtitle}>
                    {onlineCount} users online • {profiles.length} active profiles
                  </Text>
                </View>
              </View>
              <View style={styles.onlineIndicator}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Live</Text>
              </View>
            </View>
            {profiles.length === 0 && !loading && (
              <View style={styles.emptyCard}>
                <Ionicons name="people" size={32} color="#FF6B9D" />
                <Text style={styles.emptyTitle}>No Active Profiles</Text>
                <Text style={styles.emptyText}>Check back later when more users are online!</Text>
                <TouchableOpacity style={styles.likeButton} onPress={fetchProfiles}>
                  <Text style={styles.likeButtonText}>Refresh</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={() =>
          !loading ? null : (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color="#FF6B9D" />
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  imageWrapper: {
    height: 320,
    backgroundColor: '#E5E7EB',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusOnline: {
    backgroundColor: '#22C55E',
  },
  statusOffline: {
    backgroundColor: '#6B7280',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  statusTextOnline: {
    color: '#16A34A',
  },
  fabRow: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 10,
  },
  messageFab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
  likeFab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F472B6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F472B6',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
  cardBody: {
    padding: 20,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  education: {
    color: '#7C3AED',
    fontWeight: '600',
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  inlineText: {
    color: '#4B5563',
    flexShrink: 1,
  },
  about: {
    color: '#4B5563',
    fontSize: 14,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3E8FF',
  },
  tagText: {
    color: '#7C3AED',
    fontSize: 12,
    fontWeight: '600',
  },
  tagMuted: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },
  tagMutedText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  messageButton: {
    flex: 1,
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
  },
  messageButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  likeButton: {
    flex: 1,
    backgroundColor: '#F472B6',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
  },
  likeButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  headerCard: {
    marginBottom: 18,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  headerCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  headerCardSubtitle: {
    color: '#6B7280',
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    shadowColor: '#22C55E',
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
  onlineText: {
    color: '#047857',
    fontWeight: '600',
  },
  emptyCard: {
    marginTop: 10,
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  emptyText: {
    color: '#6B7280',
    textAlign: 'center',
  },
  loadingCard: {
    marginTop: 30,
    alignItems: 'center',
  },
});
