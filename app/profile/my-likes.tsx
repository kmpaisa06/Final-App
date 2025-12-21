import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';
const placeholderImage = 'https://via.placeholder.com/600x800.png?text=HeartHub';

type TabOption = 'likes' | 'views' | 'likes-given';

interface LikesCounts {
  whoLikedMe: number;
  whoVisitedMe: number;
  myLikes: number;
}

interface ProfileEntry {
  _id?: string;
  name?: string;
  photos?: string[];
  dob?: string;
  age?: number;
  about?: string;
  gender_identity?: string;
  location?: string;
  permanentLocation?: { city?: string };
  lastActive?: string;
  visitedAt?: string;
}

const calculateAge = (dob?: string | Date | null) => {
  if (!dob) return undefined;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const formatRelativeTime = (timestamp?: string) => {
  if (!timestamp) return 'Recently';
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 2) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const getProfilePhoto = (profile?: ProfileEntry) => {
  if (profile?.photos && profile.photos.length > 0) {
    return profile.photos[0];
  }
  return placeholderImage;
};

const getProfileLocation = (profile?: ProfileEntry) => {
  return profile?.permanentLocation?.city || profile?.location || 'Somewhere nearby';
};

export default function MyLikes() {
  const [activeTab, setActiveTab] = useState<TabOption>('likes');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [whoLikedMe, setWhoLikedMe] = useState<ProfileEntry[]>([]);
  const [whoVisitedMe, setWhoVisitedMe] = useState<ProfileEntry[]>([]);
  const [myLikes, setMyLikes] = useState<ProfileEntry[]>([]);
  const [counts, setCounts] = useState<LikesCounts>({ whoLikedMe: 0, whoVisitedMe: 0, myLikes: 0 });

  const fetchLikesData = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Login Required', 'Please sign in again to view this section.', [
          { text: 'OK', onPress: () => router.replace('/(auth)/login') },
        ]);
        return;
      }

      let userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          userId = tokenPayload.id || tokenPayload.userId;
        } catch (error) {
          console.warn('Token decode failed:', error);
        }
      }

      if (!userId) {
        throw new Error('Unable to determine user account. Please log in again.');
      }

      const response = await axios.get(`${API_URL}/api/profile/${userId}/likes-data`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data || {};
      const likesData: ProfileEntry[] = Array.isArray(data.whoLikedMe) ? data.whoLikedMe : [];
      const visitsData: ProfileEntry[] = Array.isArray(data.whoVisitedMe) ? data.whoVisitedMe : [];
      const myLikesData: ProfileEntry[] = Array.isArray(data.myLikes) ? data.myLikes : [];

      setIsPremium(Boolean(data.isPremium));
      setWhoLikedMe(likesData);
      setWhoVisitedMe(visitsData);
      setMyLikes(myLikesData);
      setCounts({
        whoLikedMe: likesData.length,
        whoVisitedMe: visitsData.length,
        myLikes: myLikesData.length,
      });
    } catch (error: any) {
      console.error('Likes data error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Unable to load likes data.');
      setWhoLikedMe([]);
      setWhoVisitedMe([]);
      setMyLikes([]);
      setCounts({ whoLikedMe: 0, whoVisitedMe: 0, myLikes: 0 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLikesData();
  }, [fetchLikesData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLikesData();
  }, [fetchLikesData]);

  const getActiveTabData = () => {
    switch (activeTab) {
      case 'likes':
        return whoLikedMe;
      case 'views':
        return whoVisitedMe;
      case 'likes-given':
        return myLikes;
      default:
        return [];
    }
  };

  const isTabLocked = !isPremium;

  interface CardOptions {
    blur?: boolean;
    locked?: boolean;
    index?: number;
  }

  const renderProfileCard = (profile: ProfileEntry, options: CardOptions = {}) => {
    const { blur = false, locked = false, index } = options;
    const age = profile.age ?? calculateAge(profile.dob);
    const location = getProfileLocation(profile);
    const visitLabel =
      activeTab === 'views' && profile.visitedAt ? `Visited ${formatRelativeTime(profile.visitedAt)}` : null;

    const cardContentStyle = [styles.cardContent, (blur || locked) && styles.cardContentHidden];

    return (
      <TouchableOpacity
        key={(profile._id || `${profile.name}-${index}` || String(index))}
        style={[styles.profileCard, (blur || locked) && styles.cardBlur]}
        activeOpacity={locked ? 1 : 0.85}
        disabled={!locked}
        onPress={locked ? () => setShowUpgradeModal(true) : undefined}
      >
        <Image
          source={{ uri: getProfilePhoto(profile) }}
          style={[styles.profilePhoto, locked && styles.profilePhotoLocked]}
          blurRadius={locked ? 12 : 0}
        />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.cardGradient} />
        <View style={cardContentStyle}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {profile.name || 'HeartHub Member'}
              {age ? `, ${age}` : ''}
            </Text>
            <Ionicons name="heart-circle" size={20} color="#fff" />
          </View>
          <Text style={styles.cardSubtitle} numberOfLines={1}>
            {location}
          </Text>
          {profile.about ? (
            <Text style={styles.cardAbout} numberOfLines={2}>
              {profile.about}
            </Text>
          ) : null}
          {visitLabel ? <Text style={styles.cardVisit}>{visitLabel}</Text> : null}
        </View>
        {locked && (
          <View style={styles.cardPremiumOverlay} pointerEvents="none">
            <View style={styles.cardPremiumMask} />
            <View style={styles.cardPremiumBadge}>
              <Ionicons name="ios-crown" size={16} color="#fff" />
              <Text style={styles.cardPremiumLabel}>Premium</Text>
            </View>
            <Text style={styles.cardPremiumCTA}>Tap to unlock</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = (title: string, message: string, icon: string) => (
    <View style={styles.emptyState}>
      <Ionicons name={icon as any} size={48} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );

  const lockedPreview = (data: ProfileEntry[], count: number, label: string) => {
    const fallbackData = whoLikedMe.concat(whoVisitedMe, myLikes);
    const previewItems = data.length ? data : fallbackData.slice(0, 6);
    if (previewItems.length === 0) {
      return (
        <View style={styles.lockedContainer}>
          {renderEmptyState('No activity yet', 'Once people interact with you, it will appear here.', 'heart-outline')}
          <TouchableOpacity style={styles.upgradeButton} onPress={() => setShowUpgradeModal(true)}>
            <Ionicons name="sparkles" color="#fff" size={18} />
            <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={styles.lockedContainer}>
        <View style={styles.cardsGrid}>
          {previewItems.map((profile, index) =>
            renderProfileCard(profile, { blur: true, locked: true, index })
          )}
        </View>
        <View style={styles.lockedMessageBox}>
          <Ionicons name="ios-crown" size={32} color="#FACC15" />
          <Text style={styles.premiumTitle}>Premium Feature</Text>
          <Text style={styles.premiumSubtitle}>
            {count > 0
              ? `${count} ${count === 1 ? 'person has' : 'people have'} ${label}.`
              : 'Unlock to see everyone interacting with you.'}
          </Text>
          <TouchableOpacity style={styles.upgradeButton} onPress={() => setShowUpgradeModal(true)}>
            <Ionicons name="sparkles" color="#fff" size={18} />
            <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderActiveTabContent = () => {
    const data = getActiveTabData();

    if (loading) {
      return (
        <View style={styles.loadingSection}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingLabel}>Loading your interactions...</Text>
        </View>
      );
    }

    if (!data.length) {
      if (isTabLocked) {
        const lockedCount =
          activeTab === 'likes' ? counts.whoLikedMe : activeTab === 'views' ? counts.whoVisitedMe : counts.myLikes;
        const lockedLabel =
          activeTab === 'likes' ? 'liked you' : activeTab === 'views' ? 'visited your profile' : 'you liked';
        return lockedPreview(data, lockedCount, lockedLabel);
      }

      const fallback =
        activeTab === 'likes'
          ? ['No likes yet', 'When someone likes you, they will appear here.', 'heart-outline']
          : activeTab === 'views'
          ? ['No visits yet', 'Profiles that view you will show up here.', 'eye-outline']
          : ['No likes sent', 'Start liking profiles to see them listed here.', 'paper-plane-outline'];

      return renderEmptyState(fallback[0], fallback[1], fallback[2]);
    }

    if (isTabLocked) {
      const lockedCount =
        activeTab === 'likes' ? counts.whoLikedMe : activeTab === 'views' ? counts.whoVisitedMe : counts.myLikes;
      const lockedLabel =
        activeTab === 'likes' ? 'liked you' : activeTab === 'views' ? 'visited your profile' : 'you liked';
      return lockedPreview(data, lockedCount, lockedLabel);
    }

    return (
      <View style={styles.cardsGrid}>
        {data.map((profile, index) =>
          renderProfileCard(profile, { index, blur: false, locked: !isPremium })
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Likes</Text>
        <TouchableOpacity onPress={fetchLikesData} style={styles.headerButton}>
          {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="refresh" size={22} color="#fff" />}
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#FF6B9D" />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'likes' && styles.tabButtonActive]}
            onPress={() => setActiveTab('likes')}
          >
            <Ionicons
              name="heart"
              size={18}
              color={activeTab === 'likes' ? '#fff' : '#EF476F'}
              style={styles.tabIcon}
            />
            <Text style={[styles.tabLabel, activeTab === 'likes' && styles.tabLabelActive]}>Likes</Text>
            {!isPremium && counts.whoLikedMe > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{counts.whoLikedMe}</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'views' && styles.tabButtonActive]}
            onPress={() => setActiveTab('views')}
          >
            <Ionicons
              name="eye"
              size={18}
              color={activeTab === 'views' ? '#fff' : '#2563EB'}
              style={styles.tabIcon}
            />
            <Text style={[styles.tabLabel, activeTab === 'views' && styles.tabLabelActive]}>Views</Text>
            {!isPremium && counts.whoVisitedMe > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{counts.whoVisitedMe}</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'likes-given' && styles.tabButtonActive]}
            onPress={() => setActiveTab('likes-given')}
          >
            <Ionicons
              name="paper-plane"
              size={18}
              color={activeTab === 'likes-given' ? '#fff' : '#DB2777'}
              style={styles.tabIcon}
            />
            <Text style={[styles.tabLabel, activeTab === 'likes-given' && styles.tabLabelActive]}>Likes given</Text>
            {counts.myLikes > 0 ? (
              <View style={[styles.badge, styles.badgeAlt]}>
                <Text style={styles.badgeText}>{counts.myLikes}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        {renderActiveTabContent()}
      </ScrollView>

      <Modal
        visible={showUpgradeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUpgradeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowUpgradeModal(false)}>
              <Ionicons name="close" size={20} color="#1F2937" />
            </TouchableOpacity>

            <View style={styles.modalIconWrapper}>
              <LinearGradient colors={['#FBBF24', '#FB7185']} style={styles.modalIconGradient}>
                <Ionicons name="ios-crown" size={42} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.modalTitle}>Upgrade to Premium</Text>
            <Text style={styles.modalSubtitle}>
              See everyone who is interested in you, track your profile views and unlock exclusive perks.
            </Text>

            <View style={styles.featureItem}>
              <Ionicons name="heart-circle" size={20} color="#EF476F" />
              <Text style={styles.featureText}>View all likes instantly</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="eye" size={20} color="#2563EB" />
              <Text style={styles.featureText}>Know who visited your profile</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="flash" size={20} color="#FB923C" />
              <Text style={styles.featureText}>Priority visibility across the app</Text>
            </View>

            <TouchableOpacity style={styles.modalUpgradeButton} onPress={() => setShowUpgradeModal(false)}>
              <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.modalUpgradeGradient}>
                <Ionicons name="sparkles" size={20} color="#fff" />
                <Text style={styles.modalUpgradeText}>Upgrade Now</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.modalHint}>Starting at ₹499 / month</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  scroll: {
    flex: 1,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 10,
  },
  tabButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    position: 'relative',
  },
  tabButtonActive: {
    backgroundColor: '#FF6B9D',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  tabLabelActive: {
    color: '#fff',
  },
  tabIcon: {
    marginRight: 6,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -2,
    backgroundColor: '#F87171',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeAlt: {
    backgroundColor: '#8B5CF6',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  cardsGrid: {
    marginTop: 24,
    paddingHorizontal: 20,
    gap: 16,
  },
  profileCard: {
    height: 260,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#111827',
    marginBottom: 16,
  },
  cardBlur: {
    opacity: 0.6,
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
  },
  profilePhotoLocked: {
    opacity: 0.22,
    blurRadius: 12,
  },
  cardGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: '40%',
  },
  cardContent: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    gap: 6,
  },
  cardContentHidden: {
    opacity: 0.25,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  cardSubtitle: {
    color: '#E5E7EB',
    fontSize: 14,
  },
  cardAbout: {
    color: '#F3F4F6',
    fontSize: 13,
  },
  cardVisit: {
    color: '#FDE68A',
    fontSize: 12,
    marginTop: 4,
  },
  cardPremiumOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPremiumMask: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  cardPremiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBBF24',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    zIndex: 2,
  },
  cardPremiumLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  cardPremiumCTA: {
    marginTop: 10,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 0.5,
    zIndex: 2,
  },
  emptyState: {
    marginTop: 40,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  lockedContainer: {
    marginTop: 32,
    paddingHorizontal: 20,
    minHeight: 320,
    justifyContent: 'center',
    position: 'relative',
  },
  lockedMessageBox: {
    marginTop: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  premiumTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
    color: '#111827',
  },
  premiumSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 6,
  },
  upgradeButton: {
    marginTop: 16,
    backgroundColor: '#FF6B9D',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  upgradeButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  loadingSection: {
    marginTop: 60,
    alignItems: 'center',
  },
  loadingLabel: {
    marginTop: 12,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 24,
    position: 'relative',
  },
  modalClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  modalIconWrapper: {
    alignItems: 'center',
    marginTop: 12,
  },
  modalIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FBBF24',
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  modalTitle: {
    marginTop: 18,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    color: '#111827',
  },
  modalSubtitle: {
    marginTop: 8,
    textAlign: 'center',
    color: '#6B7280',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  featureText: {
    color: '#374151',
    fontSize: 14,
  },
  modalUpgradeButton: {
    marginTop: 24,
    borderRadius: 999,
    overflow: 'hidden',
  },
  modalUpgradeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  modalUpgradeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  modalHint: {
    marginTop: 10,
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 12,
  },
});
