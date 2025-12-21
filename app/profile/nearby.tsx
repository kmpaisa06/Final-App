import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  formatLocationForDisplay,
  getCurrentLocationAndUpdate,
  getDefaultLocation,
  getSavedLocation,
} from '../../src/utils/locationUtils';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

interface StoredLocation {
  lat: number | null;
  lng: number | null;
  city: string;
  accuracy?: number | null;
  timestamp?: number;
}

interface NearbyProfile {
  _id?: string;
  id?: string;
  name?: string;
  photos?: string[];
  distance?: number;
  distanceInKm?: number;
  match?: number;
  matchPercentage?: number;
  about?: string;
  education?: string;
  location?: string;
  dob?: string;
  age?: number;
}

const calculateAge = (dob?: string) => {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const getPrimaryPhoto = (profile: NearbyProfile) => {
  if (profile.photos && profile.photos.length > 0) {
    return profile.photos[0];
  }
  return 'https://via.placeholder.com/400x600.png?text=HeartHub';
};

export default function Nearby() {
  const [nearbyProfiles, setNearbyProfiles] = useState<NearbyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState<StoredLocation | null>(null);
  const [selectedDistance, setSelectedDistance] = useState(10);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [noMoreProfiles, setNoMoreProfiles] = useState(false);

  const loadSavedLocation = useCallback(async () => {
    const saved = await getSavedLocation();
    if (saved) {
      setUserLocation(saved);
    } else {
      setUserLocation(getDefaultLocation());
    }
  }, []);

  const fetchLiveLocation = useCallback(async () => {
    try {
      setIsGettingLocation(true);
      setLocationError(null);
      const location = await getCurrentLocationAndUpdate();
      setUserLocation(location);
    } catch (error: any) {
      console.error('Live location error:', error);
      setLocationError(error.message || 'Failed to get location');
      await loadSavedLocation();
    } finally {
      setIsGettingLocation(false);
    }
  }, [loadSavedLocation]);

  const fetchNearbyProfiles = useCallback(async () => {
    if (!userLocation?.lat || !userLocation?.lng) {
      console.log('No coordinates available to fetch nearby profiles');
      return;
    }
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Login Required', 'Please login again to see nearby users.');
        router.replace('/(auth)/login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/profile/nearby`, {
        params: {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          radius: selectedDistance,
        },
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data || {};
      if (data.success) {
        setNearbyProfiles(data.profiles || []);
        setNoMoreProfiles(Boolean(data.noMoreProfiles));
      } else {
        setNearbyProfiles([]);
        setNoMoreProfiles(false);
      }
    } catch (error) {
      console.error('Error fetching nearby profiles:', error);
      setNearbyProfiles([]);
      setNoMoreProfiles(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDistance, userLocation]);

  useEffect(() => {
    fetchLiveLocation();
  }, [fetchLiveLocation]);

  useEffect(() => {
    if (userLocation?.lat && userLocation?.lng) {
      fetchNearbyProfiles();
    }
  }, [fetchNearbyProfiles, userLocation]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNearbyProfiles();
  };

  const handleLikeDislike = async (profile: NearbyProfile, action: 'like' | 'dislike') => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('Please login again');
      const profileId = profile._id || profile.id;
      if (!profileId) throw new Error('Invalid profile');

      await axios.post(
        `${API_URL}/api/profile/${action === 'like' ? 'like' : 'dislike'}`,
        { profileId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNearbyProfiles(prev => prev.filter(p => (p._id || p.id) !== profileId));
    } catch (error: any) {
      console.error(`Failed to ${action} profile:`, error);
      Alert.alert('Error', error.response?.data?.message || `Unable to ${action} this profile.`);
    }
  };

  const locationTitle = useMemo(() => formatLocationForDisplay(userLocation), [userLocation]);

  const renderProfileCard = ({ item }: { item: NearbyProfile }) => {
    const matchPercentage = item.matchPercentage || item.match || Math.floor(Math.random() * 30) + 70;
    const age = item.age || (item.dob ? calculateAge(item.dob) : null);
    const distance = item.distance ?? item.distanceInKm;
    return (
      <View style={styles.profileCard}>
        <View style={styles.photoWrapper}>
          <Image source={{ uri: getPrimaryPhoto(item) }} style={styles.profilePhoto} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.photoOverlay} />
          <View style={styles.photoTopRight}>
            <Text style={styles.matchBadgeText}>{matchPercentage}% Match</Text>
          </View>
          {typeof distance === 'number' && (
            <View style={styles.photoBottomLeft}>
              <Ionicons name="location" size={14} color="#fff" />
              <Text style={styles.distanceText}>{distance.toFixed(1)} km away</Text>
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileTitle} numberOfLines={1}>
                {item.name}{age ? `, ${age}` : ''}
              </Text>
              {item.education ? (
                <View style={styles.inlineRow}>
                  <Ionicons name="school-outline" size={14} color="#6B7280" />
                  <Text style={styles.inlineRowText} numberOfLines={1}>{item.education}</Text>
                </View>
              ) : null}
              {item.location ? (
                <View style={styles.inlineRow}>
                  <Ionicons name="flag-outline" size={14} color="#6B7280" />
                  <Text style={styles.inlineRowText} numberOfLines={1}>{item.location}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.secondaryAction} onPress={() => handleLikeDislike(item, 'dislike')}>
                <Ionicons name="close" size={20} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryAction} onPress={() => handleLikeDislike(item, 'like')}>
                <Ionicons name="heart" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          {item.about ? (
            <Text style={styles.aboutText} numberOfLines={3}>
              {item.about}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nearby</Text>
        <TouchableOpacity onPress={fetchLiveLocation} style={styles.headerButton}>
          {isGettingLocation ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Ionicons name="refresh" size={22} color="#fff" />
          )}
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.locationCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.locationLabel}>Your Location</Text>
            <Text style={styles.locationValue} numberOfLines={2}>
              {isGettingLocation ? 'Getting your live location...' : locationTitle}
            </Text>
            {userLocation?.accuracy ? (
              <Text style={styles.locationMeta}>Accuracy ~{userLocation.accuracy}m</Text>
            ) : null}
            {locationError ? <Text style={styles.locationError}>{locationError}</Text> : null}
          </View>
          <View style={styles.coordinatesWrapper}>
            <Ionicons name="navigate" size={20} color="#FF6B9D" />
            <Text style={styles.coordinatesText}>
              {userLocation?.lat && userLocation?.lng
                ? `${userLocation.lat.toFixed(3)}, ${userLocation.lng.toFixed(3)}`
                : 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.radiusCard}>
          <View style={styles.radiusHeader}>
            <Text style={styles.radiusTitle}>Search Radius</Text>
            <Text style={styles.radiusValue}>{selectedDistance} km</Text>
          </View>
          <Slider
            minimumValue={1}
            maximumValue={50}
            step={1}
            minimumTrackTintColor="#FF6B9D"
            maximumTrackTintColor="#E5E7EB"
            thumbTintColor="#FF6B9D"
            value={selectedDistance}
            onSlidingComplete={value => setSelectedDistance(Math.round(value))}
          />
          <View style={styles.quickDistanceRow}>
            {[5, 15, 25, 50].map(distance => (
              <TouchableOpacity
                key={distance}
                style={[
                  styles.quickDistanceButton,
                  selectedDistance === distance && styles.quickDistanceButtonActive,
                ]}
                onPress={() => setSelectedDistance(distance)}
              >
                <Text
                  style={[
                    styles.quickDistanceText,
                    selectedDistance === distance && styles.quickDistanceTextActive,
                  ]}
                >
                  {distance} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {(!userLocation?.lat || !userLocation?.lng) && !isGettingLocation ? (
          <View style={styles.emptyCard}>
            <Ionicons name="location-outline" size={32} color="#FF6B9D" />
            <Text style={styles.emptyTitle}>Location Required</Text>
            <Text style={styles.emptyText}>
              Please allow location access to discover people around you.
            </Text>
            <TouchableOpacity style={styles.primaryActionWide} onPress={fetchLiveLocation}>
              <Text style={styles.primaryActionWideText}>Enable Location</Text>
            </TouchableOpacity>
          </View>
        ) : loading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color="#FF6B9D" />
            <Text style={[styles.emptyTitle, { marginTop: 16 }]}>Finding people near you...</Text>
          </View>
        ) : nearbyProfiles.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name={noMoreProfiles ? 'heart' : 'map'} size={32} color="#FF6B9D" />
            <Text style={styles.emptyTitle}>
              {noMoreProfiles ? 'No more profiles nearby' : 'No one nearby yet'}
            </Text>
            <Text style={styles.emptyText}>
              {noMoreProfiles
                ? 'You have already seen every profile in this range. Check back later or increase your distance.'
                : 'Try increasing your search radius or refreshing your location.'}
            </Text>
            {!noMoreProfiles && (
              <TouchableOpacity
                style={styles.primaryActionWide}
                onPress={() => setSelectedDistance(distance => Math.min(50, distance + 10))}
              >
                <Text style={styles.primaryActionWideText}>Expand Search Area</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={nearbyProfiles}
            keyExtractor={item => (item._id || item.id || Math.random().toString())}
            renderItem={renderProfileCard}
            contentContainerStyle={{ gap: 16, paddingHorizontal: 20, paddingTop: 10 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          />
        )}
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  locationCard: {
    marginTop: 16,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  locationLabel: {
    fontSize: 14,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  locationValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
  },
  locationMeta: {
    fontSize: 12,
    color: '#22C55E',
    marginTop: 4,
  },
  locationError: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  coordinatesWrapper: {
    alignItems: 'flex-end',
  },
  coordinatesText: {
    marginTop: 4,
    fontSize: 13,
    color: '#6B7280',
  },
  radiusCard: {
    marginTop: 16,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  radiusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  radiusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  radiusValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  quickDistanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  quickDistanceButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  quickDistanceButtonActive: {
    backgroundColor: '#FF6B9D',
  },
  quickDistanceText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  quickDistanceTextActive: {
    color: '#fff',
  },
  emptyCard: {
    marginHorizontal: 20,
    marginTop: 30,
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  primaryAction: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FF6B9D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B9D',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
  primaryActionWide: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: '#FF6B9D',
  },
  primaryActionWideText: {
    color: '#fff',
    fontWeight: '700',
  },
  secondaryAction: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  photoWrapper: {
    height: 380,
    width: '100%',
    position: 'relative',
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '50%',
  },
  photoTopRight: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  matchBadgeText: {
    color: '#fff',
    fontWeight: '700',
  },
  photoBottomLeft: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  distanceText: {
    color: '#fff',
    fontWeight: '600',
  },
  cardBody: {
    padding: 20,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  profileTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  inlineRowText: {
    fontSize: 14,
    color: '#4B5563',
    flexShrink: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aboutText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
});
