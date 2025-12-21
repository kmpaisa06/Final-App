import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';
import InfoCard from '../../components/InfoCard';
import MatchModal from '../../components/MatchModal';
import Toast from '../../components/Toast';
import { useFilters } from '../../contexts/FilterContext';
import { getFilteredProfiles } from '../../src/utils/filterApi';
import { consumeSettingsReopen, requestSettingsReopen } from '../../src/utils/settingsIntent';

const { width, height } = Dimensions.get('window');
const AnimatedSettingsPanel = Animated.createAnimatedComponent(TouchableOpacity);

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

const getPrimaryProfilePhoto = (profile: any) => {
  if (!profile) return null;
  const arrayCandidates = [
    profile.photos,
    profile.profilePhotos,
    profile.images,
    profile.media,
    profile.user_id?.photos,
    profile.user?.photos,
    profile.profile?.photos,
    profile.profileData?.photos,
  ];

  for (const candidate of arrayCandidates) {
    if (Array.isArray(candidate) && candidate.length > 0) {
      const found = candidate.find((photo: string) => typeof photo === 'string' && photo.trim().length > 0);
      if (found) return found;
    }
  }

  const singleField =
    profile.profilePhoto ||
    profile.photo ||
    profile.avatar ||
    profile.image ||
    profile.profileImage ||
    profile.user?.profilePhoto ||
    profile.user_id?.profilePhoto;
  return typeof singleField === 'string' && singleField.trim().length > 0 ? singleField : null;
};

const getApprovalState = (profile: any) => {
  if (!profile) return undefined;
  const booleanFields = [
    'isApproved',
    'adminApproved',
    'is_profile_approved',
    'profileApproved',
    'isProfileApproved',
  ];

  for (const field of booleanFields) {
    if (typeof profile?.[field] === 'boolean') {
      return profile[field];
    }
  }

  const statusFields = ['approvalStatus', 'profileStatus', 'adminStatus', 'status'];
  for (const field of statusFields) {
    const value = profile?.[field];
    if (typeof value === 'string') {
      const normalized = value.toLowerCase();
      if (normalized === 'approved' || normalized === 'active') return true;
      if (normalized === 'pending' || normalized === 'rejected' || normalized === 'blocked') return false;
    }
  }

  return undefined;
};

const hasArrayContent = (value: any) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).length > 0;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return Boolean(value);
};

const hasNumberValue = (value: any) => {
  if (typeof value === 'number') {
    return !Number.isNaN(value);
  }
  if (typeof value === 'string') {
    if (!value.trim()) {
      return false;
    }
    const parsed = Number(value);
    return !Number.isNaN(parsed);
  }
  return false;
};

const PROFILE_COMPLETION_FIELDS = [
  { label: 'Name', check: (profile: any) => Boolean(profile?.name) },
  { label: 'Birthday', check: (profile: any) => Boolean(profile?.dob || profile?.dateOfBirth) },
  { label: 'Gender', check: (profile: any) => Boolean(profile?.gender_identity || profile?.gender) },
  { label: 'Gender Interest', check: (profile: any) => Boolean(profile?.gender_interest) },
  { label: 'Education', check: (profile: any) => Boolean(profile?.education) },
  { label: 'Location', check: (profile: any) => Boolean(profile?.location || profile?.liveLocation?.location) },
  {
    label: 'Relationship Intent',
    check: (profile: any) => hasArrayContent(profile?.relationship_intent),
  },
  {
    label: 'Age Range',
    check: (profile: any) => hasNumberValue(profile?.min_age) && hasNumberValue(profile?.max_age),
  },
  {
    label: 'Distance Range',
    check: (profile: any) => hasNumberValue(profile?.min_distance) && hasNumberValue(profile?.max_distance),
  },
  {
    label: 'Height',
    check: (profile: any) => hasNumberValue(profile?.height_feet) && hasNumberValue(profile?.height_inches),
  },
  {
    label: 'Height Preference',
    check: (profile: any) => hasNumberValue(profile?.min_height_feet) && hasNumberValue(profile?.max_height_feet),
  },
  {
    label: 'Religion',
    check: (profile: any) => Boolean(profile?.religion_preference || profile?.custom_religion),
  },
  { label: 'Personality', check: (profile: any) => hasArrayContent(profile?.personality) },
  { label: 'Zodiac', check: (profile: any) => Boolean(profile?.zodiac) },
  { label: 'Lifestyle', check: (profile: any) => hasArrayContent(profile?.lifestyle) },
  { label: 'Interests', check: (profile: any) => hasArrayContent(profile?.interests) },
  {
    label: 'About',
    check: (profile: any) => Boolean(profile?.about && profile?.about.trim()),
  },
  {
    label: 'Photos',
    check: (profile: any) => {
      if (Array.isArray(profile?.photos)) {
        return profile.photos.filter((photo: string) => !!photo).length >= 2;
      }
      return Boolean(profile?.photos);
    },
  },
];

const calculateProfileCompletion = (profile: any) => {
  if (!profile) return 0;
  const total = PROFILE_COMPLETION_FIELDS.length;
  const filled = PROFILE_COMPLETION_FIELDS.reduce(
    (count, field) => (field.check(profile) ? count + 1 : count),
    0
  );
  return Math.round((filled / total) * 100);
};

export default function Dashboard() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [isSettingsModalVisible, setIsSettingsModalVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [matchData, setMatchData] = useState<any>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'like' | 'dislike'>('like');
  const [profileDetails, setProfileDetails] = useState<any>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [shouldReopenSettings, setShouldReopenSettings] = useState(false);
  
  // Ref to track if location permission already requested
  const locationRequestedRef = useRef(false);
  const settingsMenuStateRef = useRef(showSettingsMenu);
  const settingsSlideAnim = useRef(new Animated.Value(-width)).current;
  
  // Use FilterContext instead of local state
  const { filters, filteredProfiles, isLoading: filtersLoading } = useFilters();

  useEffect(() => {
    loadUserAndProfiles();
    
    // Request location permission once
    if (!locationRequestedRef.current) {
      locationRequestedRef.current = true;
      requestLocationPermission();
    }
  }, []);

  // Reload profiles when filters change
  useEffect(() => {
    if (user) {
      console.log('🔄 Filters changed, reloading dashboard profiles...');
      fetchFilteredProfiles();
    }
  }, [filters]);

  // Refresh detailed profile info whenever settings menu is opened
  useEffect(() => {
    if (showSettingsMenu) {
      fetchProfileDetails();
    }
  }, [showSettingsMenu]);

  useFocusEffect(
    useCallback(() => {
      if (consumeSettingsReopen()) {
        setShouldReopenSettings(true);
      }
    }, [])
  );

  useLayoutEffect(() => {
    if (shouldReopenSettings) {
      setIsSettingsModalVisible(true);
      settingsSlideAnim.setValue(0);
      setShowSettingsMenu(true);
      setShouldReopenSettings(false);
    }
  }, [shouldReopenSettings, settingsSlideAnim]);

  // Animate the settings drawer so it slides in/out from the left
  useEffect(() => {
    settingsMenuStateRef.current = showSettingsMenu;

    if (showSettingsMenu) {
      if (!isSettingsModalVisible) {
        setIsSettingsModalVisible(true);
        return;
      }
      settingsSlideAnim.stopAnimation();
      Animated.timing(settingsSlideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else if (isSettingsModalVisible) {
      settingsSlideAnim.stopAnimation();
      Animated.timing(settingsSlideAnim, {
        toValue: -width,
        duration: 260,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && !settingsMenuStateRef.current) {
          setIsSettingsModalVisible(false);
        }
      });
    }
  }, [showSettingsMenu, isSettingsModalVisible, settingsSlideAnim]);

  // Recalculate completion whenever user/profile details update
  useEffect(() => {
    const profileData = profileDetails || user;
    if (profileData) {
      setProfileCompletion(calculateProfileCompletion(profileData));
    } else {
      setProfileCompletion(0);
    }
  }, [profileDetails, user]);

  const fetchProfileDetails = async (tokenOverride?: string, userIdOverride?: string) => {
    try {
      const token = tokenOverride || await AsyncStorage.getItem('userToken');
      let userId = userIdOverride || profileDetails?._id || profileDetails?.user_id?._id || user?._id || user?.id;
      if (!userId) {
        userId = await AsyncStorage.getItem('userId');
      }

      if (!token || !userId) {
        return;
      }

      const response = await axios.get(`${API_URL}/api/profile/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.profile) {
        setProfileDetails(response.data.profile);
      } else if (response.data?.user) {
        setProfileDetails(response.data.user);
      } else if (response.data?.data?.profile) {
        setProfileDetails(response.data.data.profile);
      }
    } catch (error) {
      console.error('❌ Error fetching profile details:', error);
    }
  };

  const loadUserAndProfiles = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (!token || !userData) {
        Alert.alert('Error', 'Please login first');
        router.replace('/(auth)/login');
        return;
      }

      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchProfileDetails(token || undefined, parsedUser?._id || parsedUser?.id);
      await fetchFilteredProfiles();
    } catch (error) {
      console.error('Error loading user:', error);
      Alert.alert('Error', 'Failed to load user data');
    }
  };

  // Request location permission when dashboard loads
  const requestLocationPermission = async () => {
    try {
      // Check if already asked in this session
      const alreadyAsked = await AsyncStorage.getItem('locationAskedThisSession');
      if (alreadyAsked === 'true') {
        console.log('📍 Location already asked this session');
        return;
      }

      // Request system permission (shows 3 options: While Using, Only This Time, Don't Allow)
      console.log('📍 Requesting location permission (system dialog)...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      // Mark as asked in this session
      await AsyncStorage.setItem('locationAskedThisSession', 'true');
      
      // If permission granted, automatically get location
      if (status === 'granted') {
        console.log('✅ Location permission granted! Getting location...');
        await getCurrentLocation();
      } else {
        console.log('❌ Location permission denied');
      }

    } catch (error) {
      console.error('❌ Error requesting location permission:', error);
    }
  };

  // Get current location and save to AsyncStorage for filters page
  const getCurrentLocation = async () => {
    try {
      console.log('🌍 Getting current location with highest accuracy...');
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const { latitude, longitude } = location.coords;
      console.log('📍 Location obtained:', { latitude, longitude });

      // Reverse geocode to get detailed location
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      const locationData = reverseGeocode[0];
      
      // Build detailed location string
      let locationString = '';
      if (locationData?.city) {
        locationString = locationData.city;
      } else if (locationData?.subregion) {
        locationString = locationData.subregion;
      } else if (locationData?.district) {
        locationString = locationData.district;
      } else if (locationData?.region) {
        locationString = locationData.region;
      } else {
        locationString = 'Current Location';
      }
      
      // Add state/region for better context
      if (locationData?.region && locationData?.region !== locationString) {
        locationString += `, ${locationData.region}`;
      }

      console.log('🏙️ Location:', locationString);

      // IMPORTANT: Save to AsyncStorage for filters page to use
      await AsyncStorage.setItem('userCurrentLocation', JSON.stringify({
        city: locationString,
        latitude,
        longitude,
        accuracy: location.coords.accuracy,
        timestamp: Date.now(),
      }));
      
      console.log('💾 Location saved to AsyncStorage for filters page');

      // Update backend with live location
      await updateLiveLocationInBackend({
        latitude,
        longitude,
        city: locationString,
        accuracy: location.coords.accuracy,
      });

    } catch (error) {
      console.error('❌ Error getting current location:', error);
    }
  };

  // Update live location in backend
  const updateLiveLocationInBackend = async (locationData: any) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      console.log('📡 Updating live location in backend:', locationData);

      const response = await axios.put(
        `${API_URL}/api/profile/live-location`,
        {
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          city: locationData.city,
          accuracy: locationData.accuracy,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log('✅ Location updated in backend:', response.data);
    } catch (error) {
      console.error('❌ Error updating location in backend:', error);
    }
  };

  const fetchFilteredProfiles = async () => {
    try {
      setLoading(true);
      
      console.log('🎯 Fetching filtered profiles for dashboard...');
      console.log('🔍 Applied filters:', filters);
      
      // Use filter API to get filtered profiles
      const result = await getFilteredProfiles(filters) as any;
      
      if (!result.success) {
        console.error('❌ Failed to fetch filtered profiles:', result.message);
        setProfiles([]);
        Alert.alert('No Profiles', result.message || 'No more profiles available. Try adjusting your filters!');
        return;
      }

      const suggestions = result.profiles || [];
      console.log('📊 Filtered profiles received:', suggestions.length);

      if (suggestions.length > 0) {
        setProfiles(suggestions);
        setCurrentIndex(0);
        console.log('✅ Dashboard profiles updated with filters');
      } else {
        setProfiles([]);
        Alert.alert('No Matches', 'No profiles match your current filters. Try adjusting your preferences!');
      }
    } catch (error: any) {
      console.error('❌ Error fetching filtered profiles:', error);
      setProfiles([]);
      Alert.alert('Error', 'Failed to fetch profiles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (currentIndex >= profiles.length) return;

    try {
      console.log('🔥 SWIPE RIGHT - Like action triggered!', {
        currentIndex,
        profileCount: profiles.length,
        profileId: profiles[currentIndex]?.id
      });
      
      const token = await AsyncStorage.getItem('userToken');
      const currentProfile = profiles[currentIndex];

      console.log('❤️ Liking profile:', currentProfile.id);

      const response = await axios.post(
        `${API_URL}/api/profile/like`,
        { profileId: currentProfile.id }, // Backend expects 'profileId', not 'likedUserId'
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log('✅ Like response:', response.data);

      // Show toast notification
      setToastMessage('You liked this profile!');
      setToastType('like');
      setToastVisible(true);

      // Check if it's a match
      if (response.data.isMatch) {
        setMatchData(response.data.matchData);
        setShowMatchModal(true);
      }

      // Move to next profile
      moveToNextProfile();
    } catch (error: any) {
      console.error('❌ Error liking profile:', error);
      
      // Check if it's an "already liked" or "already disliked" error
      const errorMessage = error.response?.data?.message || '';
      
      if (errorMessage.toLowerCase().includes('already liked')) {
        setToastMessage('You already liked this profile');
        setToastType('like');
        setToastVisible(true);
        moveToNextProfile();
      } else if (errorMessage.toLowerCase().includes('already disliked') || 
                 errorMessage.toLowerCase().includes('disliked')) {
        // User changed their mind - they disliked before but now want to like
        setToastMessage('You disliked earlier, but now you liked this profile!');
        setToastType('like');
        setToastVisible(true);
        
        // Try to update from dislike to like
        try {
          const token = await AsyncStorage.getItem('userToken');
          const currentProfile = profiles[currentIndex];
          
          // First remove from dislike, then add to like
          await axios.post(
            `${API_URL}/api/profile/unlike`,
            { profileId: currentProfile.id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          // Now like the profile
          const likeResponse = await axios.post(
            `${API_URL}/api/profile/like`,
            { profileId: currentProfile.id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          // Check if it's a match
          if (likeResponse.data.isMatch) {
            setMatchData(likeResponse.data.matchData);
            setShowMatchModal(true);
          }
        } catch (retryError) {
          console.error('Failed to update like status:', retryError);
        }
        
        moveToNextProfile();
      } else {
        Alert.alert('Error', errorMessage || 'Failed to like profile');
      }
    }
  };

  const handleDislike = async () => {
    if (currentIndex >= profiles.length) return;

    try {
      console.log('🔥 SWIPE LEFT - Dislike action triggered!', {
        currentIndex,
        profileCount: profiles.length,
        profileId: profiles[currentIndex]?.id
      });
      
      const token = await AsyncStorage.getItem('userToken');
      const currentProfile = profiles[currentIndex];

      console.log('👎 Disliking profile:', currentProfile.id);

      await axios.post(
        `${API_URL}/api/profile/dislike`,
        { profileId: currentProfile.id }, // Backend expects 'profileId', not 'dislikedUserId'
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log('✅ Dislike successful');

      // Show toast notification
      setToastMessage('You disliked this profile');
      setToastType('dislike');
      setToastVisible(true);

      // Move to next profile
      moveToNextProfile();
    } catch (error: any) {
      console.error('❌ Error disliking profile:', error);
      
      // Check if it's an "already disliked" or "already liked" error
      const errorMessage = error.response?.data?.message || '';
      
      if (errorMessage.toLowerCase().includes('already disliked')) {
        setToastMessage('You already disliked this profile');
        setToastType('dislike');
        setToastVisible(true);
        moveToNextProfile();
      } else if (errorMessage.toLowerCase().includes('already liked') || 
                 errorMessage.toLowerCase().includes('liked')) {
        // User changed their mind - they liked before but now want to dislike
        setToastMessage('You liked earlier, but now you disliked this profile');
        setToastType('dislike');
        setToastVisible(true);
        
        // Try to update from like to dislike
        try {
          const token = await AsyncStorage.getItem('userToken');
          const currentProfile = profiles[currentIndex];
          
          // First remove from like, then add to dislike
          await axios.post(
            `${API_URL}/api/profile/unlike`,
            { profileId: currentProfile.id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          // Now dislike the profile
          await axios.post(
            `${API_URL}/api/profile/dislike`,
            { profileId: currentProfile.id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (retryError) {
          console.error('Failed to update dislike status:', retryError);
        }
        
        moveToNextProfile();
      } else {
        Alert.alert('Error', errorMessage || 'Failed to dislike profile');
      }
    }
  };

  const moveToNextProfile = () => {
    // Immediate index update for smoother UX
    setCurrentIndex(prevIndex => {
      const nextIndex = prevIndex + 1;
      if (nextIndex >= profiles.length) {
        // No more profiles, fetch new ones after a short delay
        setTimeout(() => fetchFilteredProfiles(), 100);
        return prevIndex; // Keep current index until new profiles load
      }
      return nextIndex;
    });
  };

  // Helper function to prepare data cards for current profile
  const prepareInfoCards = (profile: any) => {
    if (!profile) return [];
    
    console.log('📊 Preparing InfoCards for:', profile.name);
    console.log('📊 COMPLETE Profile data:', profile);
    console.log('📊 Available fields:', Object.keys(profile));
    
    const cards = [];
    
    // Card 1: Basic Info (About, Age, Height, Religion, etc)
    const basicInfo = [];
    
    // About/Bio
    if (profile.about) {
      basicInfo.push({ label: 'About', value: profile.about, icon: 'information-circle' });
    }
    
    // Age - calculate from dob
    if (profile.dob || profile.dateOfBirth) {
      const age = calculateAge(profile.dob || profile.dateOfBirth);
      basicInfo.push({ label: 'Age', value: `${age} years old`, icon: 'calendar' });
    } else if (profile.age) {
      basicInfo.push({ label: 'Age', value: `${profile.age} years old`, icon: 'calendar' });
    }
    
    // Gender Identity
    if (profile.gender_identity || profile.gender) {
      const genderValue = profile.gender_identity || profile.gender;
      const displayGender = genderValue.charAt(0).toUpperCase() + genderValue.slice(1);
      basicInfo.push({ label: 'Gender', value: displayGender, icon: 'person' });
    }
    
    // Interested In
    if (profile.gender_interest) {
      const interestValue = profile.gender_interest;
      const displayInterest = interestValue.charAt(0).toUpperCase() + interestValue.slice(1);
      basicInfo.push({ label: 'Interested In', value: displayInterest, icon: 'heart-circle' });
    }
    
    // Height
    if (profile.height || profile.height_feet) {
      const heightText = profile.height || `${profile.height_feet}'${profile.height_inches || 0}"`;
      basicInfo.push({ label: 'Height', value: heightText, icon: 'resize' });
    }
    
    // Religion
    if (profile.religion || profile.religion_preference || profile.custom_religion) {
      const religionValue = profile.religion || profile.religion_preference || profile.custom_religion;
      const displayReligion = religionValue.charAt(0).toUpperCase() + religionValue.slice(1);
      basicInfo.push({ label: 'Religion', value: displayReligion, icon: 'moon' });
    }
    
    // Zodiac
    if (profile.zodiac) {
      const displayZodiac = profile.zodiac.charAt(0).toUpperCase() + profile.zodiac.slice(1);
      basicInfo.push({ label: 'Zodiac', value: displayZodiac, icon: 'star' });
    }
    
    // Relationship Intent / Looking For
    if (profile.relationshipIntent || profile.relationship_intent) {
      const intentValue = profile.relationshipIntent || profile.relationship_intent;
      const displayIntent = intentValue.split('_').map((word: string) => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      basicInfo.push({ 
        label: 'Looking For', 
        value: displayIntent, 
        icon: 'heart' 
      });
    }
    
    // Education
    if (profile.education || profile.education_level) {
      const eduValue = profile.education || profile.education_level;
      const displayEdu = eduValue.toUpperCase();
      basicInfo.push({ 
        label: 'Education', 
        value: displayEdu, 
        icon: 'school' 
      });
    }
    
    // Location (from liveLocation or location)
    if (profile.liveLocation?.location || profile.location) {
      const locationValue = profile.liveLocation?.location || profile.location;
      const displayLocation = locationValue.charAt(0).toUpperCase() + locationValue.slice(1);
      basicInfo.push({ 
        label: 'Location', 
        value: displayLocation, 
        icon: 'location' 
      });
    }
    
    // Phone (optional - can be hidden for privacy)
    if (profile.phone && profile.show_gender) { // Using show_gender as privacy flag
      basicInfo.push({ 
        label: 'Phone', 
        value: profile.phone, 
        icon: 'call' 
      });
    }
    
    // Work/Occupation
    if (profile.work || profile.occupation) {
      basicInfo.push({ 
        label: 'Work', 
        value: profile.work || profile.occupation, 
        icon: 'briefcase' 
      });
    }
    
    // Languages
    if (profile.language || profile.languages) {
      const langValue = Array.isArray(profile.languages) ? profile.languages : profile.language;
      basicInfo.push({ 
        label: 'Languages', 
        value: langValue, 
        icon: 'language' 
      });
    }
    
    if (basicInfo.length > 0) {
      cards.push({ title: 'About Me', items: basicInfo });
      console.log('✅ Added Basic Info card with', basicInfo.length, 'items');
    }
    
    // Card 2: Interests & Hobbies
    if (profile.interests && profile.interests.length > 0) {
      cards.push({
        title: 'Interests',
        items: [{ label: 'My Interests', value: profile.interests, icon: 'heart-outline' }]
      });
      console.log('✅ Added Interests card');
    }
    
    // Card 3: Personality & Lifestyle
    const lifestyleInfo = [];
    if (profile.personality && profile.personality.length > 0) {
      lifestyleInfo.push({ label: 'Personality', value: profile.personality, icon: 'happy-outline' });
    }
    if (profile.lifestyle && profile.lifestyle.length > 0) {
      lifestyleInfo.push({ label: 'Lifestyle', value: profile.lifestyle, icon: 'bicycle-outline' });
    }
    if (profile.drinking || profile.drink) {
      lifestyleInfo.push({ label: 'Drinking', value: profile.drinking || profile.drink, icon: 'wine-outline' });
    }
    if (profile.smoking || profile.smoke) {
      lifestyleInfo.push({ label: 'Smoking', value: profile.smoking || profile.smoke, icon: 'fitness-outline' });
    }
    if (profile.exercise || profile.fitness) {
      lifestyleInfo.push({ label: 'Exercise', value: profile.exercise || profile.fitness, icon: 'barbell-outline' });
    }
    if (profile.diet || profile.eating) {
      lifestyleInfo.push({ label: 'Diet', value: profile.diet || profile.eating, icon: 'restaurant-outline' });
    }
    
    if (lifestyleInfo.length > 0) {
      cards.push({ title: 'Lifestyle', items: lifestyleInfo });
      console.log('✅ Added Lifestyle card');
    }
    
    // Card 4: Preferences (What they're looking for)
    const preferences = [];
    if (profile.min_age && profile.max_age) {
      preferences.push({ 
        label: 'Age Preference', 
        value: `${profile.min_age} - ${profile.max_age} years`, 
        icon: 'calendar-outline' 
      });
    }
    if (profile.min_height_feet && profile.max_height_feet) {
      const minHeight = `${profile.min_height_feet}'${profile.min_height_inches || 0}"`;
      const maxHeight = `${profile.max_height_feet}'${profile.max_height_inches || 0}"`;
      preferences.push({ 
        label: 'Height Preference', 
        value: `${minHeight} - ${maxHeight}`, 
        icon: 'resize-outline' 
      });
    }
    if (profile.min_distance && profile.max_distance) {
      preferences.push({ 
        label: 'Distance Preference', 
        value: `${profile.min_distance} - ${profile.max_distance} km`, 
        icon: 'navigate-outline' 
      });
    }
    
    if (preferences.length > 0) {
      cards.push({ title: 'My Preferences', items: preferences });
      console.log('✅ Added Preferences card with', preferences.length, 'items');
    }
    
    // Card 5: Photos Gallery (All user's photos except the first one which is already shown at top)
    if (profile.photos && profile.photos.length > 1) {
      const additionalPhotos = profile.photos.slice(1); // Skip first photo (already shown at top)
      cards.push({
        title: 'My Photos',
        items: [{ label: 'Photos', value: additionalPhotos, icon: 'images-outline' }]
      });
      console.log('✅ Added Photos card with', additionalPhotos.length, 'additional photos');
    }
    
    console.log('📊 Total InfoCards generated:', cards.length);
    return cards;
  };

  // Generate alternating card list: Profile -> InfoCard1 -> InfoCard2 -> ...
  const generateCardStack = () => {
    if (profiles.length === 0 || currentIndex >= profiles.length) return [];
    
    const currentProfile = profiles[currentIndex];
    const infoCards = prepareInfoCards(currentProfile);
    
    console.log('🎴 Generating card stack for:', currentProfile.name);
    console.log('🎴 InfoCards count:', infoCards.length);
    
    // Build stack: ProfileCard first, then InfoCards
    const stack = [
      { type: 'profile', data: currentProfile, isTop: true },
      ...infoCards.map((card, idx) => ({ 
        type: 'info', 
        data: card, 
        isTop: false 
      }))
    ];
    
    console.log('🎴 Total cards in stack:', stack.length);
    
    // Add next profile's ProfileCard at the end (visible underneath)
    if (currentIndex + 1 < profiles.length) {
      stack.push({ 
        type: 'profile', 
        data: profiles[currentIndex + 1], 
        isTop: false 
      });
      console.log('🎴 Added next profile preview:', profiles[currentIndex + 1].name);
    }
    
    console.log('🎴 Final stack structure:', stack.map(c => c.type));
    return stack;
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

  const calculateDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    }
    return `${Math.round(distance)}km away`;
  };

  const matchPercentage = profiles[currentIndex]?.match || profiles[currentIndex]?.matchPercentage || Math.floor(Math.random() * 30) + 70;

  const handleSuperLike = async () => {
    // Similar to like but with superLike flag
    Alert.alert('Super Like', 'Super Like feature coming soon!');
    handleLike();
  };

  const handleRefresh = async () => {
    fetchFilteredProfiles();
  };

  const navigateFromSettings = (path: string) => {
    requestSettingsReopen();
    if (showSettingsMenu) {
      setShowSettingsMenu(false);
    }
    router.push(path);
  };

  const handleOpenEditProfile = () => {
    navigateFromSettings('/profile/edit-profile');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleChangePassword = () => {
    setShowSettingsMenu(false);
    Alert.prompt(
      'Change Password',
      'Enter your current password',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Next',
          onPress: async (currentPassword?: string) => {
            if (!currentPassword) {
              Alert.alert('Error', 'Please enter current password');
              return;
            }
            Alert.prompt(
              'New Password',
              'Enter your new password (min 6 characters)',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Change Password',
                  onPress: async (newPassword?: string) => {
                    if (!newPassword || newPassword.length < 6) {
                      Alert.alert('Error', 'Password must be at least 6 characters');
                      return;
                    }
                    try {
                      const token = await AsyncStorage.getItem('userToken');
                      const response = await axios.post(
                        `${API_URL}/api/auth/change-password`,
                        { currentPassword, newPassword },
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      Alert.alert('Success', response.data.message || 'Password changed successfully!');
                    } catch (error: any) {
                      Alert.alert('Error', error.response?.data?.message || 'Failed to change password');
                    }
                  },
                },
              ],
              'secure-text'
            );
          },
        },
      ],
      'secure-text'
    );
  };

  const handlePauseAccount = async () => {
    setShowSettingsMenu(false);
    Alert.alert(
      'Pause Account',
      'Your profile will be hidden from other users. You can reactivate anytime from settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pause',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              const response = await axios.post(
                `${API_URL}/api/auth/toggle-pause-account`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );
              Alert.alert('Success', response.data.message || 'Account paused successfully');
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to pause account');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    setShowSettingsMenu(false);
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.prompt(
              'Verify Password',
              'Enter your password to confirm account deletion',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete Forever',
                  style: 'destructive',
                  onPress: async (password?: string) => {
                    if (!password) {
                      Alert.alert('Error', 'Password is required');
                      return;
                    }
                    try {
                      const token = await AsyncStorage.getItem('userToken');
                      await axios.post(
                        `${API_URL}/api/auth/delete-account`,
                        { password },
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      await AsyncStorage.clear();
                      Alert.alert('Account Deleted', 'Your account has been permanently deleted.', [
                        { text: 'OK', onPress: () => router.replace('/(auth)/login') }
                      ]);
                    } catch (error: any) {
                      Alert.alert('Error', error.response?.data?.message || 'Failed to delete account');
                    }
                  },
                },
              ],
              'secure-text'
            );
          },
        },
      ]
    );
  };

  const activeProfile = profileDetails || user;
  const completionPercentage = Math.min(Math.max(profileCompletion, 0), 100);
  const profileDisplayName = activeProfile?.name || 'Your Profile';
  const profileInitial = profileDisplayName?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const profilePhoto = getPrimaryProfilePhoto(activeProfile);
  const approvalState = getApprovalState(activeProfile);
  const shouldShowProfilePhoto = Boolean(profilePhoto && (approvalState === undefined || approvalState === true));
  const completionLabel = `Profile ${completionPercentage}% Complete`;
  const circleRadius = 36;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const circleDashOffset = circleCircumference - (completionPercentage / 100) * circleCircumference;
  const circleCenter = 44;
  const completionAngle = (completionPercentage / 100) * 360 - 90; // start from top
  const completionAngleRad = (completionAngle * Math.PI) / 180;
  const percentBadgeRadius = circleRadius;
  const percentBadgeX = circleCenter + percentBadgeRadius * Math.cos(completionAngleRad);
  const percentBadgeY = circleCenter + percentBadgeRadius * Math.sin(completionAngleRad);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B9D" />
        <Text style={styles.loadingText}>Finding amazing people for you...</Text>
      </View>
    );
  }

  if (profiles.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-dislike-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>No More Profiles</Text>
        <Text style={styles.emptyText}>
          We've run out of people for you to see. Try adjusting your filters!
        </Text>
        <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
          <LinearGradient
            colors={['#FF6B9D', '#C06C84']}
            style={styles.refreshGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.refreshText}>Refresh</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Simple Header - HeartHub Title with Settings Menu */}
      <LinearGradient
        colors={['#FF6B9D', '#C06C84']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Settings Menu Button (Hamburger) */}
        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => setShowSettingsMenu(true)}
        >
          <Ionicons name="menu" size={28} color="#fff" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>HeartHub</Text>
        
        {/* Empty view for centering */}
        <View style={styles.menuButton} />
      </LinearGradient>

      {/* Settings Menu Modal */}
      <Modal
        visible={isSettingsModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowSettingsMenu(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowSettingsMenu(false)}
        >
          <AnimatedSettingsPanel
            style={[styles.settingsModal, { transform: [{ translateX: settingsSlideAnim }] }]}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <TouchableOpacity onPress={() => setShowSettingsMenu(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              <View style={styles.profileSummaryWrapper}>
                <TouchableOpacity
                  style={styles.profileSummaryCard}
                  activeOpacity={0.9}
                  onPress={handleOpenEditProfile}
                >
                  <View style={styles.profileSummaryRow}>
                    <View style={styles.profileSummaryChartWrapper}>
                      <Svg width={88} height={88} viewBox="0 0 88 88">
                        <Circle
                          cx={44}
                          cy={44}
                          r={circleRadius}
                          stroke="#F3E2EA"
                          strokeWidth={6}
                          fill="none"
                        />
                        <Circle
                          cx={44}
                          cy={44}
                          r={circleRadius}
                          stroke="#FF6B9D"
                          strokeWidth={6}
                          strokeLinecap="round"
                          strokeDasharray={`${circleCircumference} ${circleCircumference}`}
                          strokeDashoffset={circleDashOffset}
                          fill="none"
                          transform="rotate(-90 44 44)"
                        />
                      </Svg>
                      <View style={styles.profileSummaryChartLabel}>
                        {shouldShowProfilePhoto ? (
                          <View style={styles.profileSummaryPhotoWrapper}>
                            <Image
                              source={{ uri: profilePhoto }}
                              style={styles.profileSummaryPhoto}
                              resizeMode="cover"
                            />
                          </View>
                        ) : (
                          <Text style={styles.profileSummaryChartInitial}>{profileInitial}</Text>
                        )}
                      </View>
                      <View
                        style={[
                          styles.profileSummaryPercentBadge,
                          {
                            left: percentBadgeX - 18,
                            top: percentBadgeY - 18,
                          },
                        ]}
                      >
                        <Text style={styles.profileSummaryPercentText}>{completionPercentage}%</Text>
                      </View>
                    </View>
                    <View style={styles.profileSummaryInfo}>
                      <Text style={styles.profileSummaryName}>{profileDisplayName}</Text>
                      <View style={styles.profileSummaryInlineTrack}>
                        <View
                          style={[
                            styles.profileSummaryProgressFill,
                            { width: `${completionPercentage}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.profileSummaryStatusText} numberOfLines={1}>
                        {completionLabel}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Account Section */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Account</Text>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/profile/active-profiles')}
                >
                  <Ionicons name="people-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Active Profiles</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/profile/my-profile')}
                >
                  <Ionicons name="eye-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>My Profile</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/profile/nearby')}
                >
                  <Ionicons name="navigate-circle-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Nearby</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/profile/my-likes')}
                >
                  <Ionicons name="ios-crown" size={24} color="#FBBF24" />
                  <Text style={styles.modalMenuText}>My Likes (Premium)</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={handleOpenEditProfile}
                >
                  <Ionicons name="person-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Edit Profile</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/settings/change-password')}
                >
                  <Ionicons name="key-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Change Password</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/settings/pause-account')}
                >
                  <Ionicons name="pause-circle-outline" size={24} color="#FF9800" />
                  <Text style={styles.modalMenuText}>Pause Account</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalMenuItem}
                  onPress={() => navigateFromSettings('/settings/delete-account')}
                >
                  <Ionicons name="trash-outline" size={24} color="#F44336" />
                  <Text style={styles.modalMenuText}>Delete Account</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalMenuItem}>
                  <Ionicons name="settings-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Preferences</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalMenuItem}>
                  <Ionicons name="shield-checkmark-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Privacy</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>
              </View>

              {/* Support Section */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Support</Text>
                
                <TouchableOpacity style={styles.modalMenuItem}>
                  <Ionicons name="help-circle-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>Help & Support</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalMenuItem}>
                  <Ionicons name="information-circle-outline" size={24} color="#666" />
                  <Text style={styles.modalMenuText}>About</Text>
                  <Ionicons name="chevron-forward" size={24} color="#ccc" />
                </TouchableOpacity>
              </View>

              {/* Logout Button */}
              <TouchableOpacity 
                style={styles.modalLogoutButton} 
                onPress={() => {
                  setShowSettingsMenu(false);
                  handleLogout();
                }}
              >
                <LinearGradient
                  colors={['#FF6B9D', '#C06C84']}
                  style={styles.modalLogoutGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="log-out-outline" size={24} color="#fff" />
                  <Text style={styles.modalLogoutText}>Logout</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </AnimatedSettingsPanel>
        </TouchableOpacity>
      </Modal>

      {/* Boo Style: Scrollable Profile with Data Cards Below */}
      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Profile Photo Section */}
        <View style={styles.photoSection}>
          <Image
            source={{
              uri: profiles[currentIndex]?.photos?.[0] || 'https://via.placeholder.com/400',
            }}
            style={styles.profilePhoto}
            resizeMode="cover"
          />
          
          {/* Gradient Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.photoGradient}
          />
          
          {/* Profile Info Overlay */}
          <View style={styles.photoInfo}>
            {/* Name Only - No Age */}
            <Text style={styles.profileName}>
              {profiles[currentIndex]?.name}
            </Text>
            
            {/* Education */}
            {profiles[currentIndex]?.education && (
              <View style={styles.educationRow}>
                <Ionicons name="school-outline" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.educationText}>
                  {profiles[currentIndex].education}
                </Text>
              </View>
            )}
            
            {/* Location */}
            {profiles[currentIndex]?.location && (
              <View style={styles.locationRow}>
                <Ionicons name="location" size={16} color="#fff" />
                <Text style={styles.locationText}>
                  {calculateDistance(profiles[currentIndex].distance || 5)}
                </Text>
              </View>
            )}
            
            {/* Match Badge */}
            {matchPercentage && (
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>{matchPercentage}%</Text>
              </View>
            )}
          </View>
        </View>

        {/* Data Cards Below Photo */}
        <View style={styles.dataCardsContainer}>
          {prepareInfoCards(profiles[currentIndex]).map((card, index) => (
            <View key={`info-${index}`} style={styles.infoCardMargin}>
              <InfoCard
                title={card.title}
                items={card.items}
              />
            </View>
          ))}
        </View>

        {/* Bottom Padding for Action Buttons */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleDislike}>
          <LinearGradient
            colors={['#FF6B9D', '#E85D75']}
            style={styles.actionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="close" size={34} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.superLikeButton} onPress={handleSuperLike}>
          <LinearGradient
            colors={['#56CCF2', '#2F80ED']}
            style={styles.actionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="heart" size={36} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <LinearGradient
            colors={['#4FACFE', '#00F2FE']}
            style={styles.actionGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="checkmark" size={34} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Match Modal */}
      {showMatchModal && matchData && (
        <MatchModal
          visible={showMatchModal}
          matchData={matchData}
          onClose={() => setShowMatchModal(false)}
          onSendMessage={() => {
            setShowMatchModal(false);
            router.push('/(tabs)/chat');
          }}
        />
      )}

      {/* Toast Notification */}
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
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
  refreshButton: {
    width: 150,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
  },
  refreshGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  refreshText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  skipText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginLeft: 10,
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  photoSection: {
    width: width - 40, // Card width with margins (20px each side)
    height: height * 0.7,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 20, // All corners rounded like card
    marginHorizontal: 20,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
  },
  photoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  photoInfo: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  nameAgeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 8,
  },
  profileName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  educationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  educationText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  matchBadge: {
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  matchText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  dataCardsContainer: {
    paddingTop: 16,
    paddingBottom: 0,
    backgroundColor: '#F5F5F5',
  },
  infoCardMargin: {
    marginBottom: 16,
  },
  bottomPadding: {
    height: 140, // More space for fixed action buttons
  },
  infoCardWrapper: {
    position: 'absolute',
    width: width - 24,
    height: height * 0.70, // Match ProfileCard height
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingBottom: 35,
    gap: 25,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  actionButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  superLikeButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#56CCF2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  actionGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  filtersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    justifyContent: 'space-between',
  },
  filtersText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 6,
    flex: 1,
    opacity: 0.9,
  },
  editFiltersButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginLeft: 8,
  },
  editFiltersText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  // Settings Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    flexDirection: 'row',
  },
  settingsModal: {
    backgroundColor: '#fff',
    width: width * 0.80, // 80% of screen width
    height: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 4,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60, // Account for status bar
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  profileSummaryWrapper: {
    marginTop: 16,
  },
  profileSummaryCard: {
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F2F2F2',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  profileSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileSummaryChartWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  profileSummaryChartLabel: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    overflow: 'hidden',
  },
  profileSummaryPhotoWrapper: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: '#fff',
    padding: 1,
    overflow: 'hidden',
  },
  profileSummaryPhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 27,
  },
  profileSummaryChartInitial: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  profileSummaryPercentBadge: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B9D',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B9D',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  profileSummaryPercentText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  profileSummaryInfo: {
    flex: 1,
    gap: 10,
  },
  profileSummaryName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  profileSummaryInlineTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  profileSummaryStatusText: {
    fontSize: 12,
    color: '#555',
    fontWeight: '500',
    flexShrink: 1,
  },
  profileSummaryProgressFill: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 5,
  },
  modalSection: {
    marginTop: 24,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  modalMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  modalMenuText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginLeft: 12,
  },
  modalLogoutButton: {
    marginTop: 24,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalLogoutGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  modalLogoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
