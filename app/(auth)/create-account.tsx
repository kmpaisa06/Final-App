import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE_URL = 'https://hearthub-dating-app-1.onrender.com';
const { width, height } = Dimensions.get('window');

// Constants from website
const INTERESTS = [
  'Travel', 'Photography', 'Music', 'Movies', 'Reading', 'Cooking', 'Gaming',
  'Art', 'Sports', 'Fitness', 'Yoga', 'Dancing', 'Singing', 'Writing',
  'Fashion', 'Shopping', 'Coffee', 'Wine', 'Beer', 'Tea',
  'Hiking', 'Camping', 'Swimming', 'Running', 'Cycling', 'Skiing',
  'Surfing', 'Gym', 'Meditation', 'Hot Yoga', 'Pilates',
  'Foodie', 'Sushi', 'Pizza', 'Vegan', 'Vegetarian',
  'Netflix', 'Series', 'Anime', 'Cricket', 'Football', 'Basketball',
  'Tennis', 'Badminton', 'Volleyball', 'Cars', 'Bikes', 'Technology',
  'Coding', 'Startups', 'Entrepreneurship'
];

const RELATIONSHIP_INTENTS = [
  { value: 'long_term_partner', label: 'Long term partner', emoji: '💑' },
  { value: 'situationship', label: 'Situationship', emoji: '🤝' },
  { value: 'casual_vibes', label: 'Casual vibes', emoji: '✨' },
  { value: 'coffee_dates', label: 'Coffee dates', emoji: '☕' },
  { value: 'romantic_vibes', label: 'Romantic vibes', emoji: '💕' },
  { value: 'travel_buddy', label: 'Travel buddy', emoji: '✈️' },
  { value: 'gym_partner', label: 'Gym partner', emoji: '💪' },
  { value: 'foodie_friend', label: 'Foodie friend', emoji: '🍕' },
  { value: 'movie_nights', label: 'Movie nights', emoji: '🎬' },
  { value: 'adventure_partner', label: 'Adventure partner', emoji: '🏔️' },
  { value: 'study_buddy', label: 'Study buddy', emoji: '📚' },
  { value: 'party_friend', label: 'Party friend', emoji: '🎉' },
  { value: 'serious_relationship', label: 'Serious relationship', emoji: '💍' },
  { value: 'friendship_first', label: 'Friendship first', emoji: '👫' },
  { value: 'open_to_everything', label: 'Open to everything', emoji: '🌈' },
  { value: 'still_figuring_out', label: 'Still figuring out', emoji: '🤔' }
];

const PERSONALITY_TRAITS = [
  { value: 'funny', label: 'Funny', emoji: '😂' },
  { value: 'romantic', label: 'Romantic', emoji: '💕' },
  { value: 'loyal', label: 'Loyal', emoji: '🤝' },
  { value: 'adventurous', label: 'Adventurous', emoji: '🏔️' },
  { value: 'introvert', label: 'Introvert', emoji: '📚' },
  { value: 'extrovert', label: 'Extrovert', emoji: '🎉' },
  { value: 'ambitious', label: 'Ambitious', emoji: '🎯' },
  { value: 'calm', label: 'Calm', emoji: '🧘' }
];

const ZODIAC_SIGNS = [
  { value: 'aries', label: 'Aries', emoji: '♈' },
  { value: 'taurus', label: 'Taurus', emoji: '♉' },
  { value: 'gemini', label: 'Gemini', emoji: '♊' },
  { value: 'cancer', label: 'Cancer', emoji: '♋' },
  { value: 'leo', label: 'Leo', emoji: '♌' },
  { value: 'virgo', label: 'Virgo', emoji: '♍' },
  { value: 'libra', label: 'Libra', emoji: '♎' },
  { value: 'scorpio', label: 'Scorpio', emoji: '♏' },
  { value: 'sagittarius', label: 'Sagittarius', emoji: '♐' },
  { value: 'capricorn', label: 'Capricorn', emoji: '♑' },
  { value: 'aquarius', label: 'Aquarius', emoji: '♒' },
  { value: 'pisces', label: 'Pisces', emoji: '♓' }
];

const LIFESTYLE_OPTIONS = [
  { value: 'smoke_never', label: 'Never smoke', emoji: '🚭' },
  { value: 'smoke_social', label: 'Social smoker', emoji: '🚬' },
  { value: 'smoke_regular', label: 'Regular smoker', emoji: '🚬' },
  { value: 'drink_never', label: 'Never drink', emoji: '🚫' },
  { value: 'drink_social', label: 'Social drinker', emoji: '🍺' },
  { value: 'drink_regular', label: 'Regular drinker', emoji: '🍻' },
  { value: 'gym_regular', label: 'Gym regular', emoji: '💪' },
  { value: 'gym_sometimes', label: 'Gym sometimes', emoji: '🏃' },
  { value: 'gym_never', label: 'No gym', emoji: '🛋️' },
  { value: 'eat_veg', label: 'Vegetarian', emoji: '🥗' },
  { value: 'eat_non_veg', label: 'Non-vegetarian', emoji: '🍖' },
  { value: 'eat_vegan', label: 'Vegan', emoji: '🌱' }
];

const RELIGIONS = [
  'Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain',
  'Jewish', 'Atheist', 'Agnostic', 'Spiritual', 'Other'
];

export default function CreateAccount() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Step 1: Name
  const [name, setName] = useState('');
  
  // Step 2: Date of Birth
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  
  // Step 6: Gender
  const [gender, setGender] = useState('');
  
  // Step 7: Gender Interest
  const [genderInterest, setGenderInterest] = useState('');
  
  // Step 8: Show Gender
  const [showGender, setShowGender] = useState(true);
  
  // Step 9: Education
  const [education, setEducation] = useState('');
  
  // Step 10: Location
  const [location, setLocation] = useState('');
  
  // Step 11: Height
  const [heightFeet, setHeightFeet] = useState('');
  const [heightInches, setHeightInches] = useState('');
  
  // Step 12: Relationship Intent
  const [relationshipIntent, setRelationshipIntent] = useState<string[]>([]);
  
  // Step 13: Age Range
  const [ageRangeMin, setAgeRangeMin] = useState('18');
  const [ageRangeMax, setAgeRangeMax] = useState('35');
  
  // Step 14: Distance Range
  const [distanceRangeMin, setDistanceRangeMin] = useState('0');
  const [distanceRangeMax, setDistanceRangeMax] = useState('50');
  
  // Step 15: Height Preference Range
  const [heightPrefMinFeet, setHeightPrefMinFeet] = useState('4');
  const [heightPrefMinInches, setHeightPrefMinInches] = useState('0');
  const [heightPrefMaxFeet, setHeightPrefMaxFeet] = useState('7');
  const [heightPrefMaxInches, setHeightPrefMaxInches] = useState('0');
  
  // Step 16: Religion
  const [religion, setReligion] = useState('');
  const [customReligion, setCustomReligion] = useState('');
  
  // Step 17: Personality
  const [personality, setPersonality] = useState<string[]>([]);
  
  // Step 18: Zodiac
  const [zodiac, setZodiac] = useState('');
  
  // Step 19: Lifestyle
  const [lifestyle, setLifestyle] = useState<string[]>([]);
  
  // Step 20: Interests
  const [interests, setInterests] = useState<string[]>([]);
  
  // Step 18: Photos
  const [photos, setPhotos] = useState<string[]>([]);

  const totalSteps = 18;

  // Calculate zodiac from DOB
  useEffect(() => {
    if (day && month) {
      const d = parseInt(day);
      const m = parseInt(month);
      
      if (m === 3 && d >= 21 || m === 4 && d <= 19) setZodiac('aries');
      else if (m === 4 && d >= 20 || m === 5 && d <= 20) setZodiac('taurus');
      else if (m === 5 && d >= 21 || m === 6 && d <= 20) setZodiac('gemini');
      else if (m === 6 && d >= 21 || m === 7 && d <= 22) setZodiac('cancer');
      else if (m === 7 && d >= 23 || m === 8 && d <= 22) setZodiac('leo');
      else if (m === 8 && d >= 23 || m === 9 && d <= 22) setZodiac('virgo');
      else if (m === 9 && d >= 23 || m === 10 && d <= 22) setZodiac('libra');
      else if (m === 10 && d >= 23 || m === 11 && d <= 21) setZodiac('scorpio');
      else if (m === 11 && d >= 22 || m === 12 && d <= 21) setZodiac('sagittarius');
      else if (m === 12 && d >= 22 || m === 1 && d <= 19) setZodiac('capricorn');
      else if (m === 1 && d >= 20 || m === 2 && d <= 18) setZodiac('aquarius');
      else if (m === 2 && d >= 19 || m === 3 && d <= 20) setZodiac('pisces');
    }
  }, [day, month]);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSkip = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleSelection = (array: string[], item: string, maxLimit?: number) => {
    if (array.includes(item)) {
      return array.filter((i) => i !== item);
    } else {
      if (maxLimit && array.length >= maxLimit) {
        Alert.alert('Limit Reached', `You can only select up to ${maxLimit} items`);
        return array;
      }
      return [...array, item];
    }
  };

  const pickImage = async () => {
    if (photos.length >= 6) {
      Alert.alert('Limit Reached', 'You can upload up to 6 photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setPhotos([...photos, base64Image]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const email = await AsyncStorage.getItem('email');
      const password = await AsyncStorage.getItem('signupPassword');
      
      if (!email) {
        Alert.alert('Error', 'Email not found. Please signup again.');
        router.push('/(auth)/signup');
        return;
      }

      if (!password) {
        Alert.alert('Error', 'Password not found. Please signup again.');
        router.push('/(auth)/signup');
        return;
      }

      // Create complete profile with User + Profile in one API call
      const profileData = {
        // User data
        name,
        email,
        password, // Include password from signup
        
        // Profile data
        dob: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`,
        gender_identity: gender,
        gender_interest: genderInterest,
        show_gender: showGender,
        education,
        location,
        
        // Height
        height_feet: parseInt(heightFeet) || null,
        height_inches: parseInt(heightInches) || null,
        
        // Relationship intent
        relationship_intent: relationshipIntent.join(', '),
        
        // Age preferences
        min_age: parseInt(ageRangeMin),
        max_age: parseInt(ageRangeMax),
        
        // Distance preferences
        min_distance: parseInt(distanceRangeMin),
        max_distance: parseInt(distanceRangeMax),
        
        // Height preferences
        min_height_feet: parseInt(heightPrefMinFeet) || null,
        min_height_inches: parseInt(heightPrefMinInches) || null,
        max_height_feet: parseInt(heightPrefMaxFeet) || null,
        max_height_inches: parseInt(heightPrefMaxInches) || null,
        
        // Religion
        religion_preference: religion === 'Other' ? 'other' : religion.toLowerCase(),
        custom_religion: religion === 'Other' ? customReligion : null,
        
        // Arrays
        personality,
        zodiac,
        lifestyle,
        interests,
        
        // Photos (backend needs at least 2)
        photos,
        
        // Optional fields
        about: '',
        url: null,
        matches: []
      };

      console.log('🚀 Creating profile...');
      
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/create-profile`,
        profileData
      );

      console.log('✅ Profile created successfully');
      
      // Save token and user data
      if (response.data.token) {
        await AsyncStorage.setItem('userToken', response.data.token);
        await AsyncStorage.setItem('isLoggedIn', 'true');
        await AsyncStorage.setItem('user', JSON.stringify(response.data.data.user));
        await AsyncStorage.setItem('userId', response.data.data.user._id);
        
        // Clear temporary signup data for security
        await AsyncStorage.removeItem('email');
        await AsyncStorage.removeItem('signupPassword');
      }
      
      Alert.alert('Success! 🎉', 'Your profile has been created successfully! Now you can login.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') }
      ]);
      
    } catch (err: any) {
      console.error('❌ Submit Error:', err.response?.data);
      const errorMsg = err.response?.data?.message || 'Failed to create profile';
      Alert.alert('Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your name?</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              value={name}
              onChangeText={setName}
              autoFocus
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>When's your birthday?</Text>
            <View style={styles.dateInputs}>
              <TextInput
                style={[styles.input, styles.dateInput]}
                placeholder="DD"
                value={day}
                onChangeText={(text) => {
                  setDay(text);
                  if (text.length === 2 && month.length === 2 && year.length === 4) {
                    setTimeout(() => handleNext(), 500);
                  }
                }}
                keyboardType="number-pad"
                maxLength={2}
              />
              <TextInput
                style={[styles.input, styles.dateInput]}
                placeholder="MM"
                value={month}
                onChangeText={(text) => {
                  setMonth(text);
                  if (day.length === 2 && text.length === 2 && year.length === 4) {
                    setTimeout(() => handleNext(), 500);
                  }
                }}
                keyboardType="number-pad"
                maxLength={2}
              />
              <TextInput
                style={[styles.input, styles.dateInput]}
                placeholder="YYYY"
                value={year}
                onChangeText={(text) => {
                  setYear(text);
                  if (day.length === 2 && month.length === 2 && text.length === 4) {
                    setTimeout(() => handleNext(), 500);
                  }
                }}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your gender?</Text>
            <View style={styles.optionsGrid}>
              {['Man', 'Woman', 'Transgender', 'More'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    gender === option.toLowerCase() && styles.optionButtonSelected
                  ]}
                  onPress={() => {
                    setGender(option.toLowerCase());
                    setTimeout(() => handleNext(), 300);
                  }}
                >
                  <Text style={[
                    styles.optionText,
                    gender === option.toLowerCase() && styles.optionTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Who are you interested in?</Text>
            <View style={styles.optionsGrid}>
              {['Man', 'Woman', 'Everyone'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    genderInterest === option.toLowerCase() && styles.optionButtonSelected
                  ]}
                  onPress={() => {
                    setGenderInterest(option.toLowerCase());
                    setTimeout(() => handleNext(), 300);
                  }}
                >
                  <Text style={[
                    styles.optionText,
                    genderInterest === option.toLowerCase() && styles.optionTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Show your gender on profile?</Text>
            <View style={styles.optionsGrid}>
              <TouchableOpacity
                style={[styles.optionButton, showGender && styles.optionButtonSelected]}
                onPress={() => {
                  setShowGender(true);
                  setTimeout(() => handleNext(), 300);
                }}
              >
                <Text style={[styles.optionText, showGender && styles.optionTextSelected]}>
                  Yes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.optionButton, !showGender && styles.optionButtonSelected]}
                onPress={() => {
                  setShowGender(false);
                  setTimeout(() => handleNext(), 300);
                }}
              >
                <Text style={[styles.optionText, !showGender && styles.optionTextSelected]}>
                  No
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 6:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your education?</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Bachelor's in Computer Science"
              value={education}
              onChangeText={setEducation}
              autoFocus
            />
          </View>
        );

      case 7:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Where do you live?</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your city"
              value={location}
              onChangeText={setLocation}
              autoFocus
            />
          </View>
        );

      case 8:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>How tall are you?</Text>
            <View style={styles.heightInputs}>
              <View style={styles.heightGroup}>
                <TextInput
                  style={[styles.input, styles.heightInput]}
                  placeholder="Feet"
                  value={heightFeet}
                  onChangeText={(text) => {
                    setHeightFeet(text);
                    if (text.length >= 1 && heightInches.length >= 1) {
                      setTimeout(() => handleNext(), 500);
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={1}
                />
                <Text style={styles.heightLabel}>ft</Text>
              </View>
              <View style={styles.heightGroup}>
                <TextInput
                  style={[styles.input, styles.heightInput]}
                  placeholder="Inches"
                  value={heightInches}
                  onChangeText={(text) => {
                    setHeightInches(text);
                    if (heightFeet.length >= 1 && text.length >= 1) {
                      setTimeout(() => handleNext(), 500);
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={2}
                />
                <Text style={styles.heightLabel}>in</Text>
              </View>
            </View>
          </View>
        );

      case 9:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What are you looking for?</Text>
            <Text style={styles.stepSubtitle}>Select all that apply</Text>
            <ScrollView style={styles.scrollOptions}>
              <View style={styles.optionsGrid}>
                {RELATIONSHIP_INTENTS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      relationshipIntent.includes(option.value) && styles.optionButtonSelected
                    ]}
                    onPress={() => setRelationshipIntent(
                      toggleSelection(relationshipIntent, option.value)
                    )}
                  >
                    <Text style={styles.optionEmoji}>{option.emoji}</Text>
                    <Text style={[
                      styles.optionText,
                      relationshipIntent.includes(option.value) && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );

      case 10:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Preferred age range?</Text>
            <View style={styles.rangeInputs}>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Min Age</Text>
                <TextInput
                  style={styles.input}
                  value={ageRangeMin}
                  onChangeText={setAgeRangeMin}
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Max Age</Text>
                <TextInput
                  style={styles.input}
                  value={ageRangeMax}
                  onChangeText={setAgeRangeMax}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </View>
        );

      case 11:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Distance range (km)?</Text>
            <View style={styles.rangeInputs}>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Min (km)</Text>
                <TextInput
                  style={styles.input}
                  value={distanceRangeMin}
                  onChangeText={setDistanceRangeMin}
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Max (km)</Text>
                <TextInput
                  style={styles.input}
                  value={distanceRangeMax}
                  onChangeText={setDistanceRangeMax}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </View>
        );

      case 12:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Height preference range?</Text>
            <View style={styles.rangeInputs}>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Min Height</Text>
                <View style={styles.heightInputs}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="ft"
                    value={heightPrefMinFeet}
                    onChangeText={setHeightPrefMinFeet}
                    keyboardType="number-pad"
                    maxLength={1}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="in"
                    value={heightPrefMinInches}
                    onChangeText={setHeightPrefMinInches}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                </View>
              </View>
              <View style={styles.rangeGroup}>
                <Text style={styles.rangeLabel}>Max Height</Text>
                <View style={styles.heightInputs}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="ft"
                    value={heightPrefMaxFeet}
                    onChangeText={setHeightPrefMaxFeet}
                    keyboardType="number-pad"
                    maxLength={1}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="in"
                    value={heightPrefMaxInches}
                    onChangeText={setHeightPrefMaxInches}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                </View>
              </View>
            </View>
          </View>
        );

      case 13:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your religion?</Text>
            <ScrollView style={styles.scrollOptions}>
              <View style={styles.optionsGrid}>
                {RELIGIONS.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      religion === option && styles.optionButtonSelected
                    ]}
                    onPress={() => setReligion(option)}
                  >
                    <Text style={[
                      styles.optionText,
                      religion === option && styles.optionTextSelected
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            {religion === 'Other' && (
              <TextInput
                style={[styles.input, { marginTop: 16 }]}
                placeholder="Specify your religion"
                value={customReligion}
                onChangeText={setCustomReligion}
              />
            )}
          </View>
        );

      case 14:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your personality traits</Text>
            <Text style={styles.stepSubtitle}>Select all that apply</Text>
            <View style={styles.optionsGrid}>
              {PERSONALITY_TRAITS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    personality.includes(option.value) && styles.optionButtonSelected
                  ]}
                  onPress={() => setPersonality(
                    toggleSelection(personality, option.value)
                  )}
                >
                  <Text style={styles.optionEmoji}>{option.emoji}</Text>
                  <Text style={[
                    styles.optionText,
                    personality.includes(option.value) && styles.optionTextSelected
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 15:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What's your zodiac sign?</Text>
            {zodiac && (
              <Text style={styles.stepSubtitle}>Auto-detected from your birthday</Text>
            )}
            <ScrollView style={styles.scrollOptions}>
              <View style={styles.optionsGrid}>
                {ZODIAC_SIGNS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      zodiac === option.value && styles.optionButtonSelected
                    ]}
                    onPress={() => setZodiac(option.value)}
                  >
                    <Text style={styles.optionEmoji}>{option.emoji}</Text>
                    <Text style={[
                      styles.optionText,
                      zodiac === option.value && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );

      case 16:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your lifestyle</Text>
            <Text style={styles.stepSubtitle}>Select all that apply</Text>
            <ScrollView style={styles.scrollOptions}>
              <View style={styles.optionsGrid}>
                {LIFESTYLE_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      lifestyle.includes(option.value) && styles.optionButtonSelected
                    ]}
                    onPress={() => setLifestyle(
                      toggleSelection(lifestyle, option.value)
                    )}
                  >
                    <Text style={styles.optionEmoji}>{option.emoji}</Text>
                    <Text style={[
                      styles.optionText,
                      lifestyle.includes(option.value) && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );

      case 17:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your interests</Text>
            <Text style={styles.stepSubtitle}>Select up to 6</Text>
            <ScrollView style={styles.scrollOptions}>
              <View style={styles.optionsGrid}>
                {INTERESTS.map((interest) => (
                  <TouchableOpacity
                    key={interest}
                    style={[
                      styles.optionButton,
                      interests.includes(interest) && styles.optionButtonSelected
                    ]}
                    onPress={() => setInterests(
                      toggleSelection(interests, interest, 6)
                    )}
                  >
                    <Text style={[
                      styles.optionText,
                      interests.includes(interest) && styles.optionTextSelected
                    ]}>
                      {interest}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <Text style={styles.selectedCount}>{interests.length}/6 selected</Text>
          </View>
        );

      case 18:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Add your photos</Text>
            <Text style={styles.stepSubtitle}>Upload at least 2 photos (up to 6)</Text>
            <View style={styles.photosGrid}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Text style={styles.photoPlaceholder}>Photo {index + 1}</Text>
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Text style={styles.removePhotoText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {photos.length < 6 && (
                <TouchableOpacity
                  style={styles.addPhotoButton}
                  onPress={pickImage}
                >
                  <Text style={styles.addPhotoText}>+</Text>
                  <Text style={styles.addPhotoLabel}>Add Photo</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.selectedCount}>{photos.length}/6 photos</Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient
        colors={['#FFE5F0', '#FFF0F7', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          {/* Top Back Button */}
          <TouchableOpacity 
            style={styles.topBackButton}
            onPress={() => {
              if (currentStep === 1) {
                router.push('/(auth)/signup');
              } else {
                handleBack();
              }
            }}
          >
            <Text style={styles.topBackIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(currentStep / totalSteps) * 100}%` }
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            Step {currentStep} of {totalSteps}
          </Text>
        </View>

        {/* Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {renderStep()}
          </View>
        </ScrollView>

        {/* Navigation Buttons */}
        <View style={styles.navigation}>
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
          >
            <Text style={styles.skipButtonText}>Skip →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={currentStep === totalSteps ? handleSubmit : handleNext}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextButtonText}>
                {currentStep === totalSteps ? 'Complete' : 'Next →'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    position: 'relative',
  },
  topBackButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  topBackIcon: {
    fontSize: 20,
    color: '#FF0066',
    fontWeight: 'bold',
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 0, 102, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 50,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF0066',
  },
  progressText: {
    marginTop: 8,
    fontSize: 12,
    color: '#FF0066',
    textAlign: 'center',
    fontWeight: '600',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  stepContent: {
    gap: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF0066',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#555555',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
  },
  dateInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flex: 1,
    textAlign: 'center',
  },
  heightInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  heightGroup: {
    flex: 1,
    gap: 8,
  },
  heightInput: {
    textAlign: 'center',
  },
  heightLabel: {
    fontSize: 14,
    color: '#555555',
    textAlign: 'center',
    fontWeight: '600',
  },
  rangeInputs: {
    gap: 16,
  },
  rangeGroup: {
    gap: 8,
  },
  rangeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555555',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    minWidth: '45%',
    alignItems: 'center',
  },
  optionButtonSelected: {
    borderColor: '#FF0066',
    backgroundColor: '#FFE5F0',
  },
  optionText: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#FF0066',
    fontWeight: '700',
  },
  optionEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  scrollOptions: {
    maxHeight: 400,
  },
  selectedCount: {
    fontSize: 14,
    color: '#555555',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoContainer: {
    width: (width - 80) / 3,
    height: (width - 80) / 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  photoPlaceholder: {
    fontSize: 12,
    color: '#888888',
    fontWeight: '600',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF0066',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addPhotoButton: {
    width: (width - 80) / 3,
    height: (width - 80) / 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FF0066',
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 32,
    color: '#FF0066',
    fontWeight: 'bold',
  },
  addPhotoLabel: {
    fontSize: 12,
    color: '#FF0066',
    marginTop: 4,
    fontWeight: '600',
  },
  navigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  backButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButtonText: {
    color: '#FF0066',
    fontSize: 16,
    fontWeight: '700',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  skipButtonText: {
    color: '#FF0066',
    fontSize: 16,
    fontWeight: '700',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#FF0066',
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});






