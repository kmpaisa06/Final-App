import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { router } from 'expo-router';
import { useSocket } from '../../contexts/SocketContext';

const { width } = Dimensions.get('window');
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function ActiveProfilesScreen() {
  const [activeProfiles, setActiveProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { onlineUsers } = useSocket();

  useEffect(() => {
    fetchActiveProfiles();
  }, [onlineUsers]);



  const fetchActiveProfiles = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Error', 'Please login first');
        router.replace('/(auth)/login');
        return;
      }

      console.log('🔍 Fetching active profiles...');
      console.log('👥 Online users from socket:', Array.from(onlineUsers));

      const response = await axios.get(`${API_URL}/api/profile/suggestions`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success && response.data.suggestions) {
        // Filter profiles to show only online users and transform data
        const transformedProfiles = response.data.suggestions
          .filter((profile: any) => onlineUsers.has(profile._id) || isRecentlyActive(profile.lastActive))
          .map((profile: any) => ({
            id: profile._id,
            name: profile.name,
            age: calculateAge(profile.dob),
            photo: profile.photos && profile.photos.length > 0 ? profile.photos[0] : null,
            location: profile.location || "Unknown",
            occupation: profile.education || "Professional",
            lastActive: profile.lastActive,
            isOnline: onlineUsers.has(profile._id),
            bio: profile.about || "Hey there! I'm using HeartHub 💕",
            interests: getInterestsFromProfile(profile),
            distance: "2 km away" // This would come from location calculation
          }));

        setActiveProfiles(transformedProfiles);
        console.log('✅ Active profiles loaded:', transformedProfiles.length);
      } else {
        setActiveProfiles([]);
      }
    } catch (error: any) {
      console.error('❌ Error fetching active profiles:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to fetch profiles');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchActiveProfiles();
  };

  // Helper functions
  const calculateAge = (dob: string) => {
    if (!dob) return 25;
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const isRecentlyActive = (lastActive: string) => {
    if (!lastActive) return false;
    const now = new Date();
    const lastActiveDate = new Date(lastActive);
    const diffMinutes = (now.getTime() - lastActiveDate.getTime()) / (1000 * 60);
    return diffMinutes < 30; // Consider recently active if within last 30 minutes
  };

  const getLastActiveText = (lastActive: string, isOnline: boolean) => {
    if (isOnline) return "Online now";
    if (!lastActive) return "Some time ago";
    
    const now = new Date();
    const lastActiveDate = new Date(lastActive);
    const diffMinutes = (now.getTime() - lastActiveDate.getTime()) / (1000 * 60);
    
    if (diffMinutes < 2) return "Just now";
    if (diffMinutes < 60) return `${Math.floor(diffMinutes)}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return "Some time ago";
  };

  const getInterestsFromProfile = (profile: any) => {
    const interests = [];
    if (profile.education) interests.push(profile.education);
    if (profile.relationship_intent) interests.push(profile.relationship_intent);
    if (profile.gender_interest) interests.push("Dating");
    
    if (interests.length === 0) {
      interests.push("Music", "Travel", "Food");
    }
    
    return interests.slice(0, 3);
  };

  const handleLike = async (profileId: string) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      console.log('💖 Liking profile:', profileId);

      const response = await axios.post(
        `${API_URL}/api/profile/like`,
        { likedUserId: profileId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        if (response.data.isMatch) {
          Alert.alert(
            '🎉 It\'s a Match!',
            'You both liked each other! Start chatting now.',
            [
              { text: 'Continue Browsing', style: 'cancel' },
              { 
                text: 'Chat Now', 
                onPress: () => router.push(`/chat/${profileId}`)
              }
            ]
          );
        } else {
          Alert.alert('💖 Profile Liked!', 'Hope they like you back!');
        }
        
        // Remove the liked profile from active list
        setActiveProfiles(prev => prev.filter(p => p.id !== profileId));
      }
    } catch (error: any) {
      console.error('❌ Error liking profile:', error);
      Alert.alert('Error', 'Failed to like profile. Try again.');
    }
  };

  const handleMessage = (profileId: string, name: string) => {
    Alert.alert(
      'Start Conversation',
      `Like ${name}'s profile first to start a conversation!`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Like Profile', onPress: () => handleLike(profileId) }
      ]
    );
  };

  const handleViewProfile = (profile: any) => {
    // Navigate to detailed profile view
    console.log('👀 Viewing profile:', profile.name);
    Alert.alert('Profile Details', `Viewing ${profile.name}'s full profile...`);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#FF6B9D', '#C06C84']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Active Profiles</Text>
          <Text style={styles.headerSubtitle}>Finding users online...</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading active profiles...</Text>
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
      >
        <View style={styles.headerContent}>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Active Profiles</Text>
            <Text style={styles.headerSubtitle}>
              {activeProfiles.length} people online nearby
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={() => fetchActiveProfiles()}
          >
            <Ionicons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        

        
        {/* Online Status Indicator */}
        <View style={styles.statusIndicator}>
          <View style={styles.onlineDot} />
          <Text style={styles.statusText}>
            {activeProfiles.filter(p => p.isOnline).length} users online now
          </Text>
        </View>
      </LinearGradient>

      {/* Profiles List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6B9D']}
          />
        }
      >
        {activeProfiles.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>No Active Users</Text>
            <Text style={styles.emptySubtitle}>
              Check back later when more users are online!
            </Text>
            <TouchableOpacity 
              style={styles.refreshEmptyButton}
              onPress={onRefresh}
            >
              <Text style={styles.refreshEmptyText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.profilesGrid}>
            {activeProfiles.map((profile, index) => (
              <TouchableOpacity
                key={profile.id}
                style={styles.profileCard}
                onPress={() => handleViewProfile(profile)}
                activeOpacity={0.9}
              >
                {/* Profile Image */}
                <View style={styles.imageContainer}>
                  <Image
                    source={{ 
                      uri: profile.photo || 'https://via.placeholder.com/300x400'
                    }}
                    style={styles.profileImage}
                  />
                  
                  {/* Online Status Badge */}
                  <View style={[
                    styles.statusBadge,
                    profile.isOnline ? styles.onlineStatus : styles.offlineStatus
                  ]}>
                    <View style={[
                      styles.statusDot,
                      { backgroundColor: profile.isOnline ? '#fff' : '#4ade80' }
                    ]} />
                    <Text style={[
                      styles.statusBadgeText,
                      { color: profile.isOnline ? '#fff' : '#1f2937' }
                    ]}>
                      {getLastActiveText(profile.lastActive, profile.isOnline)}
                    </Text>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.messageButton}
                      onPress={() => handleMessage(profile.id, profile.name)}
                    >
                      <Ionicons name="chatbubble" size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.likeButton}
                      onPress={() => handleLike(profile.id)}
                    >
                      <Ionicons name="heart" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Profile Info */}
                <View style={styles.profileInfo}>
                  <View style={styles.nameAgeRow}>
                    <Text style={styles.profileName}>
                      {profile.name}, {profile.age}
                    </Text>
                    <Ionicons name="star" size={16} color="#fbbf24" />
                  </View>
                  
                  <Text style={styles.occupation}>{profile.occupation}</Text>
                  
                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={14} color="#6b7280" />
                    <Text style={styles.locationText}>
                      {profile.location} • {profile.distance}
                    </Text>
                  </View>
                  
                  <Text style={styles.bio} numberOfLines={2}>
                    {profile.bio}
                  </Text>
                  
                  {/* Interests */}
                  <View style={styles.interestsContainer}>
                    {profile.interests.slice(0, 2).map((interest: string, idx: number) => (
                      <View key={idx} style={styles.interestTag}>
                        <Text style={styles.interestText}>{interest}</Text>
                      </View>
                    ))}
                    {profile.interests.length > 2 && (
                      <View style={styles.moreInterestsTag}>
                        <Text style={styles.moreInterestsText}>
                          +{profile.interests.length - 2}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  {/* Action Buttons */}
                  <View style={styles.cardActionButtons}>
                    <TouchableOpacity
                      style={styles.cardMessageButton}
                      onPress={() => handleMessage(profile.id, profile.name)}
                    >
                      <Text style={styles.cardMessageText}>Message</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cardLikeButton}
                      onPress={() => handleLike(profile.id)}
                    >
                      <Text style={styles.cardLikeText}>Like</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#6b7280',
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4b5563',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  refreshEmptyButton: {
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  refreshEmptyText: {
    color: '#fff',
    fontWeight: '600',
  },
  profilesGrid: {
    padding: 20,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  imageContainer: {
    height: 250,
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  onlineStatus: {
    backgroundColor: '#4ade80',
  },
  offlineStatus: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  messageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  likeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ec4899',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    padding: 16,
  },
  nameAgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  occupation: {
    fontSize: 14,
    color: '#7c3aed',
    fontWeight: '600',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 4,
  },
  bio: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  interestTag: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  interestText: {
    fontSize: 12,
    color: '#7c3aed',
    fontWeight: '500',
  },
  moreInterestsTag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moreInterestsText: {
    fontSize: 12,
    color: '#6b7280',
  },
  cardActionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cardMessageButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cardMessageText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  cardLikeButton: {
    flex: 1,
    backgroundColor: '#ec4899',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cardLikeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  filtersDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginVertical: 8,
  },
  filtersText: {
    color: '#fff',
    fontSize: 13,
    marginLeft: 6,
    opacity: 0.9,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  adjustFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 6,
  },
  adjustFiltersText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
