import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import axios from 'axios';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFilters } from '../../contexts/FilterContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

interface FilterState {
  ageRange: { min: number; max: number };
  height: { min: number; max: number };
  religion: string;
  education: string;
  relationshipGoal: string;
  gender: string;
  distance: number;
}

const RELIGION_OPTIONS = [
  { label: 'Any Religion', value: 'any' },
  { label: 'Hindu', value: 'hindu' },
  { label: 'Muslim', value: 'muslim' },
  { label: 'Christian', value: 'christian' },
  { label: 'Sikh', value: 'sikh' },
  { label: 'Buddhist', value: 'buddhist' },
  { label: 'Jain', value: 'jain' },
  { label: 'Other', value: 'other' },
];

const EDUCATION_OPTIONS = [
  { label: 'Any Education', value: 'any' },
  { label: 'High School', value: 'high school' },
  { label: 'Bachelor\'s Degree', value: 'bachelor' },
  { label: 'Master\'s Degree', value: 'master' },
  { label: 'PhD/Doctorate', value: 'phd' },
  { label: 'Diploma/Certificate', value: 'diploma' },
];

const RELATIONSHIP_OPTIONS = [
  { label: 'Any', value: 'any' },
  { label: 'Something Casual', value: 'casual' },
  { label: 'Long Term Partner', value: 'long_term' },
  { label: 'Marriage', value: 'marriage' },
  { label: 'New Friends', value: 'friends' },
];

const GENDER_OPTIONS = [
  { label: 'Everyone', value: 'everyone' },
  { label: 'Men', value: 'men' },
  { label: 'Women', value: 'women' },
];

export default function FiltersScreen() {
  const { 
    filters, 
    setFilters, 
    isLoading, 
    applyFilters, 
    resetFilters: contextResetFilters 
  } = useFilters();

  const [currentLocation, setCurrentLocation] = useState('Not set');
  const [locationCoords, setLocationCoords] = useState<{lat: number, lng: number} | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    loadSavedLocation();
  }, []);

  // Load location from AsyncStorage (set by dashboard)
  const loadSavedLocation = async () => {
    try {
      const saved = await AsyncStorage.getItem('userCurrentLocation');
      if (saved) {
        const parsed = JSON.parse(saved);
        setCurrentLocation(parsed.city || 'Current Location');
        setLocationCoords({ lat: parsed.latitude, lng: parsed.longitude });
        console.log('📍 Location loaded in filters:', parsed.city);
      }
    } catch (error) {
      console.error('Error loading saved location:', error);
    }
  };

  // Fetch current location manually
  const handleGetCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);

      // Check permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Please allow location access to use this feature.',
          [{ text: 'OK' }]
        );
        setIsLoadingLocation(false);
        return;
      }

      // Get current position with HIGHEST accuracy
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const { latitude, longitude } = location.coords;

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

      setCurrentLocation(locationString);
      setLocationCoords({ lat: latitude, lng: longitude });

      // Save to AsyncStorage with full details
      await AsyncStorage.setItem('userCurrentLocation', JSON.stringify({
        city: locationString,
        latitude,
        longitude,
        accuracy: location.coords.accuracy,
        timestamp: Date.now(),
      }));

      // Update backend
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        await axios.put(
          `${API_URL}/api/profile/live-location`,
          {
            latitude,
            longitude,
            city: locationString,
            accuracy: location.coords.accuracy,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      Alert.alert('Success! 📍', `Location updated to: ${locationString}`);
      setIsLoadingLocation(false);

    } catch (error: any) {
      console.error('Error getting location:', error);
      
      let errorMessage = 'Failed to get your current location. Please try again.';
      
      if (error.code === 'E_LOCATION_TIMEOUT') {
        errorMessage = 'Location request timed out. Please make sure GPS is enabled.';
      } else if (error.code === 'E_LOCATION_UNAVAILABLE') {
        errorMessage = 'Location services are unavailable. Please enable them in settings.';
      }
      
      Alert.alert('Error', errorMessage);
      setIsLoadingLocation(false);
    }
  };

  const saveFilters = async () => {
    try {
      await applyFilters();
      Alert.alert(
        'Filters Applied! 🎯', 
        'Your preferences have been saved. Check Dashboard to see filtered profiles for swiping.',
        [
          {
            text: 'View Profiles',
            onPress: () => router.replace('/(tabs)/dashboard')
          },
          { text: 'OK', style: 'cancel' }
        ]
      );
    } catch (error) {
      console.error('Error saving filters:', error);
      Alert.alert('Error', 'Failed to save filters');
    }
  };

  const resetFilters = () => {
    Alert.alert(
      'Reset Filters',
      'Are you sure you want to reset all filters to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: contextResetFilters,
        },
      ]
    );
  };

  const formatHeight = (heightInFeet: number) => {
    const feet = Math.floor(heightInFeet);
    const inches = Math.round((heightInFeet - feet) * 12);
    return `${feet}'${inches}"`;
  };

  const renderSliderSection = (
    title: string,
    value: number | { min: number; max: number },
    onValueChange: (val: any) => void,
    min: number,
    max: number,
    step: number = 1,
    isRange: boolean = false,
    formatter?: (val: number) => string
  ) => (
    <View style={styles.sliderSection}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderTitle}>{title}</Text>
        <Text style={styles.sliderValue}>
          {isRange && typeof value === 'object'
            ? `${formatter ? formatter(value.min) : value.min} - ${formatter ? formatter(value.max) : value.max}`
            : formatter && typeof value === 'number'
            ? formatter(value)
            : `${value}${title.includes('Distance') ? ' km' : ''}`}
        </Text>
      </View>
      {isRange && typeof value === 'object' ? (
        <View>
          <View style={styles.rangeContainer}>
            <Text style={styles.rangeLabel}>Min</Text>
            <Slider
              style={styles.slider}
              minimumValue={min}
              maximumValue={max}
              step={step}
              value={value.min}
              onValueChange={(val) => onValueChange({ ...value, min: val })}
              minimumTrackTintColor="#FF6B6B"
              maximumTrackTintColor="#E0E0E0"
            />
          </View>
          <View style={styles.rangeContainer}>
            <Text style={styles.rangeLabel}>Max</Text>
            <Slider
              style={styles.slider}
              minimumValue={min}
              maximumValue={max}
              step={step}
              value={value.max}
              onValueChange={(val) => onValueChange({ ...value, max: val })}
              minimumTrackTintColor="#FF6B6B"
              maximumTrackTintColor="#E0E0E0"
            />
          </View>
        </View>
      ) : (
        <Slider
          style={styles.slider}
          minimumValue={min}
          maximumValue={max}
          step={step}
          value={typeof value === 'number' ? value : 0}
          onValueChange={onValueChange}
          minimumTrackTintColor="#FF6B6B"
          maximumTrackTintColor="#E0E0E0"
        />
      )}
    </View>
  );

  const renderOptionsSection = (
    title: string,
    options: Array<{ label: string; value: string }>,
    selectedValue: string,
    onValueChange: (value: string) => void
  ) => (
    <View style={styles.optionsSection}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.optionButton,
              selectedValue === option.value && styles.optionButtonSelected,
            ]}
            onPress={() => onValueChange(option.value)}
          >
            <Text
              style={[
                styles.optionText,
                selectedValue === option.value && styles.optionTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
        <Text style={styles.headerTitle}>Filters</Text>
        <TouchableOpacity onPress={resetFilters} style={styles.resetButton}>
          <Ionicons name="refresh" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      {/* Current Filter Summary */}
      <View style={styles.currentFilters}>
        <Text style={styles.currentFiltersTitle}>Current Filters:</Text>
        <Text style={styles.currentFiltersText}>
          {filters.gender !== 'everyone' ? `${filters.gender.charAt(0).toUpperCase() + filters.gender.slice(1)} • ` : 'Everyone • '}
          Age {filters.ageRange.min}-{filters.ageRange.max} • 
          {filters.religion !== 'any' ? ` ${filters.religion.charAt(0).toUpperCase() + filters.religion.slice(1)} • ` : ''}
          Within {filters.distance}km
        </Text>
      </View>      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Age Range */}
        {renderSliderSection(
          'Age Range',
          filters.ageRange,
          (value) => setFilters({ ...filters, ageRange: value }),
          18,
          80,
          1,
          true
        )}

        {/* Height Range */}
        {renderSliderSection(
          'Height Range',
          filters.height,
          (value) => setFilters({ ...filters, height: value }),
          3.0, // 3'0"
          8.0, // 8'0"
          0.1,
          true,
          formatHeight
        )}

        {/* Current Location with Button */}
        <View style={styles.locationSection}>
          <View style={styles.locationHeader}>
            <Text style={styles.sectionTitle}>Your Location</Text>
            <TouchableOpacity 
              style={styles.locationButton}
              onPress={handleGetCurrentLocation}
              disabled={isLoadingLocation}
            >
              {isLoadingLocation ? (
                <ActivityIndicator size="small" color="#FF6B6B" />
              ) : (
                <>
                  <Ionicons name="location" size={16} color="#FF6B6B" />
                  <Text style={styles.locationButtonText}>Use Current Location</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          
          <View style={styles.locationCard}>
            <Ionicons name="pin" size={20} color="#FF6B6B" />
            <Text style={styles.locationText} numberOfLines={1}>
              {currentLocation}
            </Text>
            {locationCoords && (
              <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
            )}
          </View>
        </View>

        {/* Distance */}
        {renderSliderSection(
          'Maximum Distance',
          filters.distance,
          (value) => setFilters({ ...filters, distance: value }),
          1,
          100,
          1,
          false
        )}

        {/* Gender Preference */}
        {renderOptionsSection(
          'Show Me',
          GENDER_OPTIONS,
          filters.gender,
          (value) => setFilters({ ...filters, gender: value })
        )}

        {/* Religion */}
        {renderOptionsSection(
          'Religion',
          RELIGION_OPTIONS,
          filters.religion,
          (value) => setFilters({ ...filters, religion: value })
        )}

        {/* Education */}
        {renderOptionsSection(
          'Education Level',
          EDUCATION_OPTIONS,
          filters.education,
          (value) => setFilters({ ...filters, education: value })
        )}

        {/* Relationship Goals */}
        {renderOptionsSection(
          'Looking For',
          RELATIONSHIP_OPTIONS,
          filters.relationshipGoal,
          (value) => setFilters({ ...filters, relationshipGoal: value })
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
          onPress={saveFilters}
          disabled={isLoading}
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? 'Saving...' : 'Save Filters'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  resetButton: {
    padding: 5,
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sliderSection: {
    marginVertical: 20,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sliderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  sliderValue: {
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  slider: {
    width: '100%',
    height: 40,
  },

  rangeContainer: {
    marginBottom: 10,
  },
  rangeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    fontWeight: '500',
  },
  optionsSection: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  optionsContainer: {
    flexDirection: 'row',
  },
  optionButton: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  optionButtonSelected: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 20,
  },
  locationSection: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    gap: 6,
  },
  locationButtonText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  currentFilters: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  currentFiltersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  currentFiltersText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});
