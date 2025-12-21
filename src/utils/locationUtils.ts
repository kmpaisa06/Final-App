import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Location from 'expo-location';

type StoredLocation = {
  lat: number | null;
  lng: number | null;
  city: string;
  accuracy?: number | null;
  timestamp?: number;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';
const LOCATION_STORAGE_KEY = 'userLocation';

const buildLocationString = (locationData?: Location.LocationGeocodedAddress) => {
  if (!locationData) return 'Current Location';

  let locationString = '';
  if (locationData.city) {
    locationString = locationData.city;
  } else if (locationData.subregion) {
    locationString = locationData.subregion;
  } else if (locationData.district) {
    locationString = locationData.district;
  } else if (locationData.region) {
    locationString = locationData.region;
  } else if (locationData.postalCode) {
    locationString = locationData.postalCode;
  } else {
    locationString = 'Current Location';
  }

  if (locationData.region && locationData.region !== locationString) {
    locationString += `, ${locationData.region}`;
  }

  if (locationData.country && locationData.country !== locationString) {
    locationString += `, ${locationData.country}`;
  }

  return locationString;
};

export const calculateDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const getSavedLocation = async (): Promise<StoredLocation | null> => {
  try {
    const saved = await AsyncStorage.getItem(LOCATION_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.lat !== 'undefined' && typeof parsed.lng !== 'undefined') {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Error loading saved location:', error);
  }
  return null;
};

export const saveLocation = async (location: StoredLocation) => {
  try {
    await AsyncStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch (error) {
    console.error('Error saving location:', error);
  }
};

export const getDefaultLocation = (): StoredLocation => ({
  lat: null,
  lng: null,
  city: 'Location access required - enable GPS',
  accuracy: null,
  timestamp: Date.now(),
});

export const getCurrentUserLocation = async (): Promise<StoredLocation> => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied');
  }

  const currentPosition = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest,
  });

  const { latitude, longitude, accuracy } = currentPosition.coords;
  let city = 'Current Location';

  try {
    const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });
    city = buildLocationString(reverseGeocode[0]);
  } catch (error) {
    console.warn('Reverse geocode failed:', error);
  }

  return {
    lat: latitude,
    lng: longitude,
    city,
    accuracy: accuracy ? Math.round(accuracy) : null,
    timestamp: Date.now(),
  };
};

export const updateLiveLocationInBackend = async (location: StoredLocation) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    if (!token) throw new Error('No authentication token found');

    await axios.put(
      `${API_URL}/api/profile/live-location`,
      {
        latitude: location.lat,
        longitude: location.lng,
        city: location.city,
        accuracy: location.accuracy,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  } catch (error) {
    console.error('Error updating live location:', error);
    throw error;
  }
};

export const getCurrentLocationAndUpdate = async () => {
  const location = await getCurrentUserLocation();
  await saveLocation(location);
  try {
    await updateLiveLocationInBackend(location);
  } catch (error) {
    console.warn('Backend update failed, using local location');
  }
  return location;
};

export const formatLocationForDisplay = (location?: StoredLocation | null) => {
  if (!location) return 'Location not available';
  return location.city || 'Unknown Location';
};
