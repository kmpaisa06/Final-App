import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function PauseAccountScreen() {
  const [step, setStep] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isPausing, setIsPausing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPauseStatus();
  }, []);

  const fetchPauseStatus = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(
        `${API_URL}/api/auth/pause-status`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setIsPaused(response.data.isPaused);
      }
    } catch (error: any) {
      console.error('Fetch pause status error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePause = async () => {
    try {
      setIsPausing(true);
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post(
        `${API_URL}/api/auth/toggle-pause-account`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        const newStatus = response.data.isPaused;
        Alert.alert(
          newStatus ? '⏸️ Account Paused' : '✨ Welcome Back!',
          response.data.message || (newStatus ? 'Your account has been paused successfully.' : 'Your account is now active!'),
          [
            {
              text: 'OK',
              onPress: () => router.back()
            }
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to pause/resume account');
    } finally {
      setIsPausing(false);
    }
  };

  const nextStep = () => {
    if (step < 2) {
      setStep(step + 1);
    } else if (step === 2) {
      handleTogglePause();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pause Account</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9500" />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isPaused ? 'Resume Account' : 'Pause Account'}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={['#FFF8E6', '#FFFFFF']}
          style={styles.gradientBg}
        >
          {/* Step 1: Information */}
          {step === 1 && (
            <>
              {/* Icon */}
              <View style={styles.iconContainer}>
                <Text style={styles.emoji}>{isPaused ? '✨' : '⏸️'}</Text>
              </View>

              {/* Title */}
              <Text style={styles.title}>
                {isPaused ? 'Resume Account?' : 'Pause Account?'}
              </Text>

              {/* Step Indicator */}
              <View style={styles.stepIndicator}>
                <View style={[styles.stepDot, styles.stepDotActive]} />
                <View style={styles.stepDot} />
              </View>
              <Text style={styles.stepText}>Step 1/2</Text>

              {/* Description */}
              <Text style={styles.description}>
                {isPaused ? 'Your account is currently paused' : 'Take a break from HeartHub'}
              </Text>

              {/* Info Box */}
              <View style={styles.infoBox}>
                <Text style={styles.infoTitle}>
                  {isPaused ? '✨ When you resume:' : '⏸️ When paused:'}
                </Text>
                <View style={styles.infoList}>
                  {isPaused ? (
                    <>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>Your profile will be visible again</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>You can match with people</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>You can send and receive messages</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>You'll appear in others' recommendations</Text>
                      </View>
                    </>
                  ) : (
                    <>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>Your profile will be hidden</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>You won't appear in recommendations</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>Your matches and messages stay safe</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.infoText}>Resume anytime you want</Text>
                      </View>
                    </>
                  )}
                </View>
              </View>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={[styles.button, styles.cancelButtonStyle]}
                  onPress={() => router.back()}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.button, styles.continueButton]}
                  onPress={nextStep}
                >
                  <LinearGradient
                    colors={isPaused ? ['#4CAF50', '#388E3C'] : ['#FF9500', '#FF6B00']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                  >
                    <Text style={styles.buttonText}>Continue</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Step 2: Confirmation */}
          {step === 2 && (
            <>
              {!isPausing ? (
                <>
                  {/* Icon */}
                  <View style={styles.iconContainer}>
                    <Text style={styles.emoji}>{isPaused ? '😊' : '😴'}</Text>
                  </View>

                  {/* Title */}
                  <Text style={styles.title}>
                    {isPaused ? 'Ready to come back?' : 'Taking a break?'}
                  </Text>

                  {/* Step Indicator */}
                  <View style={styles.stepIndicator}>
                    <View style={styles.stepDot} />
                    <View style={[styles.stepDot, styles.stepDotActive]} />
                  </View>
                  <Text style={styles.stepText}>Step 2/2</Text>

                  {/* Description */}
                  <Text style={styles.description}>
                    {isPaused ? 'Your profile will be active again' : 'Your profile will be hidden'}
                  </Text>

                  {/* Confirmation Box */}
                  <View style={styles.confirmBox}>
                    <Text style={styles.confirmText}>
                      {isPaused 
                        ? '✨ Welcome back! Your account will be reactivated and visible to others.'
                        : '💤 Take your time! You can resume your account whenever you\'re ready.'
                      }
                    </Text>
                  </View>

                  {/* Buttons */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                      style={[styles.button, styles.cancelButtonStyle]}
                      onPress={prevStep}
                    >
                      <Text style={styles.cancelButtonText}>Back</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.button, styles.continueButton]}
                      onPress={nextStep}
                    >
                      <LinearGradient
                        colors={isPaused ? ['#4CAF50', '#388E3C'] : ['#FF9500', '#FF6B00']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradient}
                      >
                        <Text style={styles.buttonText}>
                          {isPaused ? 'Yes, Resume Account' : 'Yes, Pause Account'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="large" color={isPaused ? '#4CAF50' : '#FF9500'} />
                  <Text style={styles.loadingText}>
                    {isPaused ? 'Resuming your account...' : 'Pausing your account...'}
                  </Text>
                  <Text style={styles.loadingSubtext}>Please wait a moment</Text>
                </View>
              )}
            </>
          )}
        </LinearGradient>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  gradientBg: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CCC',
  },
  stepDotActive: {
    backgroundColor: '#FF9500',
    width: 24,
  },
  stepText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  infoBox: {
    backgroundColor: '#FFF8E6',
    padding: 20,
    borderRadius: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#856404',
    marginBottom: 16,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    color: '#856404',
    marginRight: 8,
    marginTop: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#856404',
    flex: 1,
    lineHeight: 20,
  },
  confirmBox: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#90CAF9',
  },
  confirmText: {
    fontSize: 14,
    color: '#1565C0',
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  cancelButtonStyle: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  continueButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    color: '#FF9500',
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
});
