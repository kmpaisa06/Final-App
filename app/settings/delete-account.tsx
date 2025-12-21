import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function DeleteAccountScreen() {
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!password || password.trim() === '') {
      Alert.alert('Error', 'Please enter your password to confirm');
      return;
    }

    try {
      setIsDeleting(true);
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(
        `${API_URL}/api/auth/delete-account`,
        { password },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Show success message and redirect
      Alert.alert(
        '😢 Account Deleted',
        "We're sorry to see you go! Your account has been permanently deleted.",
        [
          {
            text: 'OK',
            onPress: async () => {
              await AsyncStorage.clear();
              router.replace('/(auth)/login');
            }
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to delete account. Please check your password.');
      setIsDeleting(false);
    }
  };

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    } else if (step === 3) {
      handleDeleteAccount();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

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
        <Text style={styles.headerTitle}>Delete Account</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={['#FFE5E5', '#FFFFFF']}
          style={styles.gradientBg}
        >
          {/* Step 1: Warning */}
          {step === 1 && (
            <>
              {/* Icon */}
              <View style={styles.iconContainer}>
                <Text style={styles.emoji}>⚠️</Text>
              </View>

              {/* Title */}
              <Text style={styles.title}>Delete Account?</Text>

              {/* Step Indicator */}
              <View style={styles.stepIndicator}>
                <View style={[styles.stepDot, styles.stepDotActive]} />
                <View style={styles.stepDot} />
                <View style={styles.stepDot} />
              </View>
              <Text style={styles.stepText}>Step 1/3</Text>

              {/* Description */}
              <Text style={styles.description}>
                This action cannot be undone
              </Text>

              {/* Warning Box */}
              <View style={styles.warningBox}>
                <Text style={styles.warningTitle}>⚠️ What will be deleted:</Text>
                <View style={styles.warningList}>
                  <View style={styles.warningItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.warningText}>Your profile and all photos</Text>
                  </View>
                  <View style={styles.warningItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.warningText}>All your matches and conversations</Text>
                  </View>
                  <View style={styles.warningItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.warningText}>Your account settings and preferences</Text>
                  </View>
                  <View style={styles.warningItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.warningText}>All your data will be permanently removed</Text>
                  </View>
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
                    colors={['#FF3B30', '#C62828']}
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

          {/* Step 2: Password Verification */}
          {step === 2 && (
            <>
              {/* Icon */}
              <View style={styles.iconContainer}>
                <Text style={styles.emoji}>🔐</Text>
              </View>

              {/* Title */}
              <Text style={styles.title}>Verify Your Identity</Text>

              {/* Step Indicator */}
              <View style={styles.stepIndicator}>
                <View style={styles.stepDot} />
                <View style={[styles.stepDot, styles.stepDotActive]} />
                <View style={styles.stepDot} />
              </View>
              <Text style={styles.stepText}>Step 2/3</Text>

              {/* Description */}
              <Text style={styles.description}>
                Enter your password to continue
              </Text>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
                </TouchableOpacity>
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
                  style={[styles.button, styles.continueButton, (!password || password.trim() === '') && styles.buttonDisabled]}
                  onPress={nextStep}
                  disabled={!password || password.trim() === ''}
                >
                  <LinearGradient
                    colors={(!password || password.trim() === '') ? ['#CCC', '#999'] : ['#FF3B30', '#C62828']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                  >
                    <Text style={styles.buttonText}>Verify</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Step 3: Final Confirmation */}
          {step === 3 && (
            <>
              {!isDeleting ? (
                <>
                  {/* Icon */}
                  <View style={styles.iconContainer}>
                    <Text style={styles.emoji}>😢</Text>
                  </View>

                  {/* Title */}
                  <Text style={styles.title}>We're Sad to See You Go</Text>

                  {/* Step Indicator */}
                  <View style={styles.stepIndicator}>
                    <View style={styles.stepDot} />
                    <View style={styles.stepDot} />
                    <View style={[styles.stepDot, styles.stepDotActive]} />
                  </View>
                  <Text style={styles.stepText}>Step 3/3</Text>

                  {/* Description */}
                  <Text style={styles.description}>
                    Are you absolutely sure?
                  </Text>

                  {/* Final Warning */}
                  <View style={styles.finalWarningBox}>
                    <Text style={styles.finalWarningText}>
                      ⚠️ This is your last chance! Once you delete your account, there's no going back. All your data will be permanently erased.
                    </Text>
                  </View>

                  {/* Buttons */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                      style={[styles.button, styles.cancelButtonStyle]}
                      onPress={prevStep}
                    >
                      <Text style={styles.cancelButtonText}>No, Keep My Account</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.button, styles.continueButton]}
                      onPress={nextStep}
                    >
                      <LinearGradient
                        colors={['#FF3B30', '#C62828']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradient}
                      >
                        <Text style={styles.buttonText}>Yes, Delete Forever</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#FF3B30" />
                  <Text style={styles.loadingText}>Deleting your account...</Text>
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
    backgroundColor: '#FF3B30',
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
  warningBox: {
    backgroundColor: '#FFE5E5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#FFC9C9',
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#C62828',
    marginBottom: 16,
  },
  warningList: {
    gap: 12,
  },
  warningItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    color: '#C62828',
    marginRight: 8,
    marginTop: 2,
  },
  warningText: {
    fontSize: 14,
    color: '#C62828',
    flex: 1,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 32,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  eyeIcon: {
    padding: 8,
  },
  finalWarningBox: {
    backgroundColor: '#FFF3CD',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  finalWarningText: {
    fontSize: 14,
    color: '#856404',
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
  buttonDisabled: {
    opacity: 0.5,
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
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    color: '#FF3B30',
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
});
