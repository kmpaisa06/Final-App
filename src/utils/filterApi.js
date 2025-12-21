import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Get filtered profile suggestions based on user preferences
 * @param {Object} filters - Filter object containing user preferences
 * @param {string} searchQuery - Optional search query for name/email
 * @returns {Promise<Object>} Response with filtered suggestions
 */
export const getFilteredProfiles = async (filters = {}, searchQuery = '') => {
  try {
    console.log('🔍 Fetching filtered profiles:', { filters, searchQuery });
    
    // Get authentication token
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    // Build query parameters
    const params = new URLSearchParams();
    
    // Add filters as JSON string
    if (Object.keys(filters).length > 0) {
      params.append('filters', JSON.stringify(filters));
    }
    
    // Add search query if provided
    if (searchQuery && searchQuery.trim()) {
      params.append('search', searchQuery.trim());
    }

    const url = `${API_BASE_URL}/api/profile/suggestions?${params.toString()}`;
    console.log('📡 API URL:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch filtered profiles');
    }

    console.log('✅ Filtered profiles fetched:', data.suggestions?.length || 0);
    return {
      success: true,
      profiles: data.suggestions || [],
      message: data.message
    };

  } catch (error) {
    console.error('❌ Filter API Error:', error);
    return {
      success: false,
      profiles: [],
      message: error.message || 'Failed to fetch filtered profiles'
    };
  }
};

/**
 * Get nearby profiles based on live location
 * @param {number} latitude - User's current latitude
 * @param {number} longitude - User's current longitude  
 * @param {number} radius - Search radius in kilometers (default: 10km)
 * @returns {Promise<Object>} Response with nearby profiles
 */
export const getNearbyProfiles = async (latitude, longitude, radius = 10) => {
  try {
    console.log('📍 Fetching nearby profiles:', { latitude, longitude, radius });
    
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      radius: radius.toString()
    });

    const url = `${API_BASE_URL}/api/profile/nearby?${params.toString()}`;
    console.log('📡 Nearby API URL:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch nearby profiles');
    }

    console.log('✅ Nearby profiles fetched:', data.profiles?.length || 0);
    return {
      success: true,
      profiles: data.profiles || [],
      noMoreProfiles: data.noMoreProfiles || false,
      message: data.message,
      debug: data.debug
    };

  } catch (error) {
    console.error('❌ Nearby API Error:', error);
    return {
      success: false,
      profiles: [],
      noMoreProfiles: false,
      message: error.message || 'Failed to fetch nearby profiles'
    };
  }
};

/**
 * Like a profile (Tinder style)
 * @param {string} profileId - ID of the profile to like
 * @returns {Promise<Object>} Response with match status
 */
export const likeProfile = async (profileId) => {
  try {
    console.log('❤️ Liking profile:', profileId);
    
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_BASE_URL}/api/profile/like`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ profileId }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to like profile');
    }

    console.log('✅ Profile liked successfully:', { isMatch: data.isMatch });
    return {
      success: true,
      isMatch: data.isMatch || false,
      matchData: data.matchData || null,
      message: data.message
    };

  } catch (error) {
    console.error('❌ Like API Error:', error);
    return {
      success: false,
      isMatch: false,
      matchData: null,
      message: error.message || 'Failed to like profile'
    };
  }
};

/**
 * Dislike a profile (Tinder style)
 * @param {string} profileId - ID of the profile to dislike
 * @returns {Promise<Object>} Response with success status
 */
export const dislikeProfile = async (profileId) => {
  try {
    console.log('👎 Disliking profile:', profileId);
    
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_BASE_URL}/api/profile/dislike`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ profileId }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to dislike profile');
    }

    console.log('✅ Profile disliked successfully');
    return {
      success: true,
      message: data.message
    };

  } catch (error) {
    console.error('❌ Dislike API Error:', error);
    return {
      success: false,
      message: error.message || 'Failed to dislike profile'
    };
  }
};

/**
 * Get user's matches
 * @returns {Promise<Object>} Response with matches list
 */
export const getUserMatches = async () => {
  try {
    console.log('🔍 Fetching user matches');
    
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_BASE_URL}/api/profile/matches`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch matches');
    }

    console.log('✅ Matches fetched:', data.matches?.length || 0);
    return {
      success: true,
      matches: data.matches || [],
      totalMatches: data.totalMatches || 0,
      message: data.message
    };

  } catch (error) {
    console.error('❌ Matches API Error:', error);
    return {
      success: false,
      matches: [],
      totalMatches: 0,
      message: error.message || 'Failed to fetch matches'
    };
  }
};

/**
 * Update user's live location for nearby matching
 * @param {number} latitude - User's current latitude
 * @param {number} longitude - User's current longitude
 * @param {string} city - Optional city name
 * @param {number} accuracy - Optional GPS accuracy in meters
 * @returns {Promise<Object>} Response with success status
 */
export const updateLiveLocation = async (latitude, longitude, city = null, accuracy = null) => {
  try {
    console.log('📍 Updating live location:', { latitude, longitude, city, accuracy });
    
    const token = await AsyncStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const requestBody = {
      latitude,
      longitude,
      ...(city && { city }),
      ...(accuracy && { accuracy })
    };

    const response = await fetch(`${API_BASE_URL}/api/profile/live-location`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update live location');
    }

    console.log('✅ Live location updated successfully');
    return {
      success: true,
      liveLocation: data.liveLocation,
      message: data.message
    };

  } catch (error) {
    console.error('❌ Live Location API Error:', error);
    return {
      success: false,
      liveLocation: null,
      message: error.message || 'Failed to update live location'
    };
  }
};

/**
 * Apply filters and get filtered profiles with caching
 * @param {Object} filterState - Complete filter state object
 * @returns {Promise<Object>} Response with filtered profiles
 */
export const applyFiltersAndSearch = async (filterState) => {
  try {
    console.log('🎯 Applying filters and searching:', filterState);
    
    // Save filters to AsyncStorage for persistence
    await AsyncStorage.setItem('user_filters', JSON.stringify(filterState));
    
    // Convert filter state to backend format
    const backendFilters = {
      ageRange: filterState.ageRange,
      height: filterState.height,
      religion: filterState.religion,
      education: filterState.education,
      relationshipGoal: filterState.relationshipGoal,
      gender: filterState.gender,
      distance: filterState.distance
    };
    
    // Get filtered profiles from backend
    const result = await getFilteredProfiles(backendFilters);
    
    console.log('🎯 Filters applied, got profiles:', result.profiles?.length || 0);
    
    return result;
    
  } catch (error) {
    console.error('❌ Apply Filters Error:', error);
    return {
      success: false,
      profiles: [],
      message: error.message || 'Failed to apply filters'
    };
  }
};

/**
 * Get saved filters from AsyncStorage
 * @returns {Promise<Object>} Saved filter state or default values
 */
export const getSavedFilters = async () => {
  try {
    const savedFilters = await AsyncStorage.getItem('user_filters');
    
    if (savedFilters) {
      return {
        success: true,
        filters: JSON.parse(savedFilters)
      };
    }
    
    // Return default filters if none saved
    const defaultFilters = {
      ageRange: { min: 18, max: 50 },
      height: { min: 4.0, max: 7.0 },
      religion: 'any',
      education: 'any',
      relationshipGoal: 'any',
      gender: 'everyone',
      distance: 25
    };
    
    return {
      success: true,
      filters: defaultFilters
    };
    
  } catch (error) {
    console.error('❌ Get Saved Filters Error:', error);
    return {
      success: false,
      filters: null,
      message: error.message || 'Failed to get saved filters'
    };
  }
};

// Export all functions
export default {
  getFilteredProfiles,
  getNearbyProfiles,
  likeProfile,
  dislikeProfile,
  getUserMatches,
  updateLiveLocation,
  applyFiltersAndSearch,
  getSavedFilters
};
