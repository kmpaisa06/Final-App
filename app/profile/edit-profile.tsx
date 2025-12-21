import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const API_BASE_URL = 'https://hearthub-dating-app-1.onrender.com';
const { width } = Dimensions.get('window');

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  dob: string;
  education: string;
  location: string;
  height_feet: number;
  height_inches: number;
  min_age: number;
  max_age: number;
  min_distance: number;
  max_distance: number;
  min_height_feet: number;
  min_height_inches: number;
  max_height_feet: number;
  max_height_inches: number;
  religion_preference: string;
  custom_religion: string;
  gender_identity: string;
  gender_interest: string;
  relationship_intent: string;
  show_gender: boolean;
  about: string;
  photos: string[];
}

export default function EditProfile() {
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    phone: '',
    dob: '',
    education: '',
    location: '',
    height_feet: 5,
    height_inches: 6,
    min_age: 18,
    max_age: 35,
    min_distance: 1,
    max_distance: 50,
    min_height_feet: 5,
    min_height_inches: 0,
    max_height_feet: 6,
    max_height_inches: 6,
    religion_preference: 'any',
    custom_religion: '',
    gender_identity: 'man',
    gender_interest: 'woman',
    relationship_intent: '',
    show_gender: true,
    about: '',
    photos: ['', '', '', '', '', ''],
  });

  useEffect(() => {
    fetchProfileData();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
      Alert.alert('Permission Required', 'Camera and photo library access is required to upload photos.');
    }
  };

  const fetchProfileData = async () => {
    try {
      setFetchLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      
      if (!token) {
        Alert.alert('Error', 'Authentication token not found');
        router.back();
        return;
      }

      // Decode JWT to get userId
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const userId = tokenPayload.id || tokenPayload.userId;

      const response = await axios.get(`${API_BASE_URL}/api/profile/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success && response.data.profile) {
        const profile = response.data.profile;
        
        // Format date for input
        let formattedDob = '';
        if (profile.dob) {
          const date = new Date(profile.dob);
          formattedDob = date.toISOString().split('T')[0];
        }

        // Ensure photos array has 6 slots
        const photos = [...(profile.photos || [])];
        while (photos.length < 6) {
          photos.push('');
        }

        setProfileData({
          name: profile.name || '',
          email: profile.email || profile.user_id?.email || '',
          phone: profile.phone || profile.user_id?.phone || '',
          dob: formattedDob,
          education: profile.education || '',
          location: profile.location || '',
          height_feet: profile.height_feet || 5,
          height_inches: profile.height_inches || 6,
          min_age: profile.min_age || 18,
          max_age: profile.max_age || 35,
          min_distance: profile.min_distance || 1,
          max_distance: profile.max_distance || 50,
          min_height_feet: profile.min_height_feet || 5,
          min_height_inches: profile.min_height_inches || 0,
          max_height_feet: profile.max_height_feet || 6,
          max_height_inches: profile.max_height_inches || 6,
          religion_preference: profile.religion_preference || 'any',
          custom_religion: profile.custom_religion || '',
          gender_identity: profile.gender_identity || 'man',
          gender_interest: profile.gender_interest || 'woman',
          relationship_intent: profile.relationship_intent || '',
          show_gender: profile.show_gender !== undefined ? profile.show_gender : true,
          about: profile.about || '',
          photos: photos,
        });
      }
    } catch (error) {
      console.error('Fetch profile error:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Validation
      if (!profileData.name.trim()) {
        Alert.alert('Validation Error', 'Name is required');
        return;
      }

      // Filter out empty photos
      const validPhotos = profileData.photos.filter(photo => photo && photo.trim() !== '');
      
      if (validPhotos.length < 2) {
        Alert.alert('Validation Error', 'At least 2 photos are required');
        return;
      }

      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      
      if (!token) {
        Alert.alert('Error', 'Authentication token not found');
        return;
      }

      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const userId = tokenPayload.id || tokenPayload.userId;

      const response = await axios.put(
        `${API_BASE_URL}/api/profile/${userId}`,
        {
          ...profileData,
          photos: validPhotos,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        Alert.alert('Success', 'Profile updated successfully', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (error: any) {
      console.error('Save profile error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProfileData, value: any) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const pickImage = async (index: number) => {
    Alert.alert(
      'Upload Photo',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: () => openCamera(index),
        },
        {
          text: 'Gallery',
          onPress: () => openGallery(index),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const openCamera = async (index: number) => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newPhotos = [...profileData.photos];
        newPhotos[index] = result.assets[0].uri;
        setProfileData(prev => ({ ...prev, photos: newPhotos }));
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to open camera');
    }
  };

  const openGallery = async (index: number) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newPhotos = [...profileData.photos];
        newPhotos[index] = result.assets[0].uri;
        setProfileData(prev => ({ ...prev, photos: newPhotos }));
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert('Error', 'Failed to open gallery');
    }
  };

  const removePhoto = (index: number) => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const newPhotos = [...profileData.photos];
            newPhotos[index] = '';
            setProfileData(prev => ({ ...prev, photos: newPhotos }));
          },
        },
      ]
    );
  };

  if (fetchLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B9D" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient
        colors={['#FF6B9D', '#C06C84']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
          )}
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.previewCard}>
          <View>
            <Text style={styles.previewTitle}>Preview your profile</Text>
            <Text style={styles.previewSubtitle}>See exactly what others see</Text>
          </View>
          <TouchableOpacity
            style={styles.previewButton}
            onPress={() => router.push('/profile/my-profile')}
          >
            <Ionicons name="eye" size={18} color="#fff" />
            <Text style={styles.previewButtonText}>View</Text>
          </TouchableOpacity>
        </View>
        {/* Photos Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photos (At least 2 required)</Text>
          <View style={styles.photoGrid}>
            {profileData.photos.map((photo, index) => (
              <TouchableOpacity
                key={index}
                style={styles.photoBox}
                onPress={() => pickImage(index)}
                onLongPress={() => photo && removePhoto(index)}
              >
                {photo ? (
                  <>
                    <Image source={{ uri: photo }} style={styles.photoImage} />
                    <TouchableOpacity
                      style={styles.removePhotoButton}
                      onPress={() => removePhoto(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="#FF6B9D" />
                    </TouchableOpacity>
                  </>
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Ionicons name="camera" size={32} color="#ccc" />
                    <Text style={styles.photoPlaceholderText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={profileData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="Enter your full name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email (Read-only)</Text>
            <TextInput
              style={[styles.input, styles.readOnlyInput]}
              value={profileData.email}
              editable={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={profileData.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              value={profileData.dob}
              onChangeText={(value) => handleInputChange('dob', value)}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Education</Text>
            <TextInput
              style={styles.input}
              value={profileData.education}
              onChangeText={(value) => handleInputChange('education', value)}
              placeholder="Enter your education"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={profileData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              placeholder="Enter your location"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Height</Text>
            <View style={styles.heightContainer}>
              <View style={styles.heightPicker}>
                <Text style={styles.heightLabel}>Feet</Text>
                <TextInput
                  style={styles.heightInput}
                  value={String(profileData.height_feet)}
                  onChangeText={(value) => handleInputChange('height_feet', parseInt(value) || 5)}
                  keyboardType="number-pad"
                  maxLength={1}
                />
              </View>
              <View style={styles.heightPicker}>
                <Text style={styles.heightLabel}>Inches</Text>
                <TextInput
                  style={styles.heightInput}
                  value={String(profileData.height_inches)}
                  onChangeText={(value) => handleInputChange('height_inches', parseInt(value) || 0)}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Dating Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dating Preferences</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>I Am</Text>
            <View style={styles.radioGroup}>
              {['man', 'woman', 'non-binary', 'other'].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.radioButton,
                    profileData.gender_identity === gender && styles.radioButtonActive,
                  ]}
                  onPress={() => handleInputChange('gender_identity', gender)}
                >
                  <Text
                    style={[
                      styles.radioButtonText,
                      profileData.gender_identity === gender && styles.radioButtonTextActive,
                    ]}
                  >
                    {gender.charAt(0).toUpperCase() + gender.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Interested In</Text>
            <View style={styles.radioGroup}>
              {['man', 'woman', 'everyone'].map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.radioButton,
                    profileData.gender_interest === interest && styles.radioButtonActive,
                  ]}
                  onPress={() => handleInputChange('gender_interest', interest)}
                >
                  <Text
                    style={[
                      styles.radioButtonText,
                      profileData.gender_interest === interest && styles.radioButtonTextActive,
                    ]}
                  >
                    {interest.charAt(0).toUpperCase() + interest.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Relationship Intent</Text>
            <View style={styles.radioGroup}>
              {[
                { value: 'serious', label: 'Long-term' },
                { value: 'casual', label: 'Casual' },
                { value: 'friends', label: 'Friends' },
                { value: 'unsure', label: 'Not sure' },
              ].map((intent) => (
                <TouchableOpacity
                  key={intent.value}
                  style={[
                    styles.radioButton,
                    profileData.relationship_intent === intent.value && styles.radioButtonActive,
                  ]}
                  onPress={() => handleInputChange('relationship_intent', intent.value)}
                >
                  <Text
                    style={[
                      styles.radioButtonText,
                      profileData.relationship_intent === intent.value && styles.radioButtonTextActive,
                    ]}
                  >
                    {intent.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* About Me */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={profileData.about}
            onChangeText={(value) => handleInputChange('about', value)}
            placeholder="Tell people about yourself..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Age Range Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Age Preference</Text>
          <View style={styles.rangeContainer}>
            <View style={styles.rangeInput}>
              <Text style={styles.rangeLabel}>Min Age</Text>
              <TextInput
                style={styles.input}
                value={String(profileData.min_age)}
                onChangeText={(value) => handleInputChange('min_age', parseInt(value) || 18)}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.rangeInput}>
              <Text style={styles.rangeLabel}>Max Age</Text>
              <TextInput
                style={styles.input}
                value={String(profileData.max_age)}
                onChangeText={(value) => handleInputChange('max_age', parseInt(value) || 35)}
                keyboardType="number-pad"
              />
            </View>
          </View>
        </View>

        {/* Distance Range Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Distance Preference (km)</Text>
          <View style={styles.rangeContainer}>
            <View style={styles.rangeInput}>
              <Text style={styles.rangeLabel}>Min Distance</Text>
              <TextInput
                style={styles.input}
                value={String(profileData.min_distance)}
                onChangeText={(value) => handleInputChange('min_distance', parseInt(value) || 1)}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.rangeInput}>
              <Text style={styles.rangeLabel}>Max Distance</Text>
              <TextInput
                style={styles.input}
                value={String(profileData.max_distance)}
                onChangeText={(value) => handleInputChange('max_distance', parseInt(value) || 50)}
                keyboardType="number-pad"
              />
            </View>
          </View>
        </View>

        {/* Religion Preference */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Religion Preference</Text>
          <View style={styles.radioGroup}>
            {['any', 'christian', 'muslim', 'hindu', 'buddhist', 'jewish', 'sikh', 'other', 'none'].map((religion) => (
              <TouchableOpacity
                key={religion}
                style={[
                  styles.radioButton,
                  profileData.religion_preference === religion && styles.radioButtonActive,
                ]}
                onPress={() => handleInputChange('religion_preference', religion)}
              >
                <Text
                  style={[
                    styles.radioButtonText,
                    profileData.religion_preference === religion && styles.radioButtonTextActive,
                  ]}
                >
                  {religion.charAt(0).toUpperCase() + religion.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {profileData.religion_preference === 'other' && (
            <TextInput
              style={[styles.input, styles.marginTop]}
              value={profileData.custom_religion}
              onChangeText={(value) => handleInputChange('custom_religion', value)}
              placeholder="Specify your religion"
              placeholderTextColor="#999"
            />
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  previewCard: {
    marginTop: 16,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  previewSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  previewButton: {
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  photoBox: {
    width: (width - 60) / 3,
    height: (width - 60) / 3 * 1.3,
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  readOnlyInput: {
    backgroundColor: '#e8e8e8',
    color: '#666',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  heightContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heightPicker: {
    flex: 1,
    marginRight: 10,
  },
  heightLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  heightInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    textAlign: 'center',
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  radioButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  radioButtonActive: {
    backgroundColor: '#FF6B9D',
    borderColor: '#FF6B9D',
  },
  radioButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  radioButtonTextActive: {
    color: '#fff',
  },
  rangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  rangeInput: {
    flex: 1,
  },
  rangeLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  marginTop: {
    marginTop: 10,
  },
  bottomPadding: {
    height: 40,
  },
});
