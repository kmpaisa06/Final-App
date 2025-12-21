import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import InfoCard from '../../components/InfoCard';

const API_BASE_URL = 'https://hearthub-dating-app-1.onrender.com';
const { width, height } = Dimensions.get('window');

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

const formatLabel = (value?: string) => {
  if (!value) return '';
  return value
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const prepareInfoCards = (profile: any) => {
  if (!profile) return [];

  const cards = [];
  const basicInfo = [];

  if (profile.about) {
    basicInfo.push({ label: 'About', value: profile.about, icon: 'information-circle' });
  }

  if (profile.dob || profile.dateOfBirth) {
    const age = calculateAge(profile.dob || profile.dateOfBirth);
    basicInfo.push({ label: 'Age', value: `${age} years old`, icon: 'calendar' });
  } else if (profile.age) {
    basicInfo.push({ label: 'Age', value: `${profile.age} years old`, icon: 'calendar' });
  }

  if (profile.gender_identity || profile.gender) {
    const genderValue = profile.gender_identity || profile.gender;
    const displayGender = genderValue.charAt(0).toUpperCase() + genderValue.slice(1);
    basicInfo.push({ label: 'Gender', value: displayGender, icon: 'person' });
  }

  if (profile.gender_interest) {
    const interestValue = profile.gender_interest;
    const displayInterest = interestValue.charAt(0).toUpperCase() + interestValue.slice(1);
    basicInfo.push({ label: 'Interested In', value: displayInterest, icon: 'heart-circle' });
  }

  if (profile.height || profile.height_feet) {
    const heightText = profile.height || `${profile.height_feet}'${profile.height_inches || 0}"`;
    basicInfo.push({ label: 'Height', value: heightText, icon: 'resize' });
  }

  if (profile.religion || profile.religion_preference || profile.custom_religion) {
    const religionValue = profile.religion || profile.religion_preference || profile.custom_religion;
    const displayReligion = religionValue.charAt(0).toUpperCase() + religionValue.slice(1);
    basicInfo.push({ label: 'Religion', value: displayReligion, icon: 'moon' });
  }

  if (profile.zodiac) {
    const displayZodiac = profile.zodiac.charAt(0).toUpperCase() + profile.zodiac.slice(1);
    basicInfo.push({ label: 'Zodiac', value: displayZodiac, icon: 'star' });
  }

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

  if (profile.education || profile.education_level) {
    const eduValue = profile.education || profile.education_level;
    const displayEdu = eduValue.toUpperCase();
    basicInfo.push({
      label: 'Education',
      value: displayEdu,
      icon: 'school'
    });
  }

  if (profile.liveLocation?.location || profile.location) {
    const locationValue = profile.liveLocation?.location || profile.location;
    const displayLocation = locationValue.charAt(0).toUpperCase() + locationValue.slice(1);
    basicInfo.push({
      label: 'Location',
      value: displayLocation,
      icon: 'location'
    });
  }

  if (profile.phone && profile.show_gender) {
    basicInfo.push({
      label: 'Phone',
      value: profile.phone,
      icon: 'call'
    });
  }

  if (profile.work || profile.occupation) {
    basicInfo.push({
      label: 'Work',
      value: profile.work || profile.occupation,
      icon: 'briefcase'
    });
  }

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
  }

  if (profile.interests && profile.interests.length > 0) {
    cards.push({
      title: 'Interests',
      items: [{ label: 'My Interests', value: profile.interests, icon: 'heart-outline' }]
    });
  }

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
  }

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
  }

  if (profile.photos && profile.photos.length > 1) {
    const additionalPhotos = profile.photos.slice(1);
    cards.push({
      title: 'My Photos',
      items: [{ label: 'Photos', value: additionalPhotos, icon: 'images-outline' }]
    });
  }

  return cards;
};

const getPrimaryPhoto = (profile: any) => {
  if (!profile) return undefined;
  if (profile.photos?.length) return profile.photos[0];
  if (profile.user_id?.photos?.length) return profile.user_id.photos[0];
  return profile.profilePhoto || profile.photo;
};

export default function MyProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Error', 'Please login again');
        router.replace('/(auth)/login');
        return;
      }
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const userId = tokenPayload.id || tokenPayload.userId;

      const response = await axios.get(`${API_BASE_URL}/api/profile/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success && response.data.profile) {
        setProfile(response.data.profile);
      } else {
        Alert.alert('Profile Missing', 'We could not find your profile. Please create one again.');
      }
    } catch (error: any) {
      console.error('My profile load error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const infoCards = useMemo(() => prepareInfoCards(profile), [profile]);
  const heroPhoto = getPrimaryPhoto(profile) || 'https://via.placeholder.com/600x800';
  const matchPercentage = profile?.match || profile?.matchPercentage || Math.floor(Math.random() * 30) + 70;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B9D" />
        <Text style={styles.loadingText}>Fetching your beautiful profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle" size={48} color="#ccc" />
        <Text style={styles.emptyText}>We could not find your profile details.</Text>
        <TouchableOpacity style={styles.editCta} onPress={() => router.push('/profile/edit-profile')}>
          <Text style={styles.editCtaText}>Create / Update Profile</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FF6B9D', '#C06C84']} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => router.push('/profile/edit-profile')} style={styles.headerButton}>
          <Ionicons name="create-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.photoSection}>
          <Image source={{ uri: heroPhoto }} style={styles.photo} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.65)']} style={styles.photoGradient} />
          <View style={styles.photoContent}>
            <Text style={styles.profileName}>{profile.name}</Text>
            {profile.education ? (
              <View style={styles.row}>
                <Ionicons name="school-outline" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.rowText}>{profile.education}</Text>
              </View>
            ) : null}
            {profile.location ? (
              <View style={styles.row}>
                <Ionicons name="location" size={16} color="#fff" />
                <Text style={styles.rowText}>{profile.location}</Text>
              </View>
            ) : null}
            {matchPercentage && (
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>{matchPercentage}%</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardsWrapper}>
          {infoCards.map((card, index) => (
            <InfoCard key={`info-${index}`} title={card.title} items={card.items} />
          ))}
        </View>

        <TouchableOpacity style={styles.editCta} onPress={() => router.push('/profile/edit-profile')}>
          <Ionicons name="create" size={18} color="#fff" />
          <Text style={styles.editCtaText}>Edit Profile</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  scroll: {
    flex: 1,
  },
  photoSection: {
    width: width - 32,
    height: height * 0.65,
    borderRadius: 24,
    marginHorizontal: 16,
    marginTop: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
  },
  photoContent: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  profileName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  rowText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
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
  cardsWrapper: {
    paddingTop: 20,
    backgroundColor: '#F5F5F5',
  },
  editCta: {
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#FF6B9D',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  editCtaText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 12,
    color: '#666',
    textAlign: 'center',
  },
});
