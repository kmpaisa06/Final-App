import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

export default function ChangePasswordScreen() {
  const [step, setStep] = useState(1);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post(
        `${API_URL}/api/auth/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Auto navigate back after 2 seconds
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to change password. Please check your current password.');
      setLoading(false);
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
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={styles.placeholder} />
      </View>

      {step === 1 ? (
        // Step 1: Password Requirements
        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={['#E3F2FD', '#FFFFFF']}
            style={styles.gradientBg}
          >
            {/* Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="key" size={100} color="#2196F3" />
            </View>

            {/* Title */}
            <Text style={styles.title}>Create a Strong Password</Text>

            {/* Step Indicator */}
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepDot} />
            </View>
            <Text style={styles.stepText}>Step 1/2</Text>

            {/* Description */}
            <Text style={styles.description}>
              🔐 Your security is important! Follow these tips to create a strong password.
            </Text>

            {/* Requirements List */}
            <View style={styles.requirementsList}>
              <Text style={styles.sectionTitle}>Password Requirements:</Text>
              
              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  At least 6 characters long
                </Text>
              </View>

              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Mix of uppercase and lowercase letters
                </Text>
              </View>

              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Include numbers (0-9)
                </Text>
              </View>

              <View style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={styles.requirementText}>
                  Use special characters (!@#$%^&*)
                </Text>
              </View>
            </View>

            {/* Tips Box */}
            <View style={styles.tipsBox}>
              <Text style={styles.tipsTitle}>💡 Pro Tips:</Text>
              <Text style={styles.tipText}>• Use a unique password for each account</Text>
              <Text style={styles.tipText}>• Avoid personal information (birthdays, names)</Text>
              <Text style={styles.tipText}>• Consider using a passphrase</Text>
            </View>

            {/* Continue Button */}
            <TouchableOpacity 
              style={styles.button}
              onPress={() => setStep(2)}
            >
              <LinearGradient
                colors={['#2196F3', '#1976D2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                <Text style={styles.buttonText}>Continue</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity 
              onPress={() => router.back()}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </LinearGradient>
        </ScrollView>
      ) : (
        // Step 2: Password Change Form
        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={['#E3F2FD', '#FFFFFF']}
            style={styles.gradientBg}
          >
            {/* Icon */}
            <View style={styles.iconContainer}>
              <Text style={styles.confirmEmoji}>🔒</Text>
            </View>

            {/* Title */}
            <Text style={styles.title}>Enter Your Passwords</Text>

            {/* Step Indicator */}
            <View style={styles.stepIndicator}>
              <View style={styles.stepDot} />
              <View style={[styles.stepDot, styles.stepDotActive]} />
            </View>
            <Text style={styles.stepText}>Step 2/2</Text>

            {/* Description */}
            <Text style={styles.description}>
              Enter your current password and choose a new one.
            </Text>

            {!loading && (
              <>
                {/* Current Password */}
                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Current password"
                    placeholderTextColor="#999"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry={!showCurrent}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)} style={styles.eyeIcon}>
                    <Ionicons name={showCurrent ? 'eye-off' : 'eye'} size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                {/* New Password */}
                <View style={styles.inputContainer}>
                  <Ionicons name="key" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="New password"
                    placeholderTextColor="#999"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNew}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeIcon}>
                    <Ionicons name={showNew ? 'eye-off' : 'eye'} size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                {/* Confirm Password */}
                <View style={styles.inputContainer}>
                  <Ionicons name="checkmark-circle" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm new password"
                    placeholderTextColor="#999"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeIcon}>
                    <Ionicons name={showConfirm ? 'eye-off' : 'eye'} size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                {/* Validation Messages */}
                {newPassword && (
                  <View style={styles.validationBox}>
                    <View style={styles.validationItem}>
                      <Ionicons 
                        name={newPassword.length >= 6 ? "checkmark-circle" : "close-circle"} 
                        size={18} 
                        color={newPassword.length >= 6 ? "#4CAF50" : "#FF3B30"} 
                      />
                      <Text style={[styles.validationText, newPassword.length >= 6 && styles.validationSuccess]}>
                        At least 6 characters
                      </Text>
                    </View>
                    {confirmPassword && (
                      <View style={styles.validationItem}>
                        <Ionicons 
                          name={newPassword === confirmPassword ? "checkmark-circle" : "close-circle"} 
                          size={18} 
                          color={newPassword === confirmPassword ? "#4CAF50" : "#FF3B30"} 
                        />
                        <Text style={[styles.validationText, newPassword === confirmPassword && styles.validationSuccess]}>
                          Passwords match
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {/* Change Password Button */}
                <TouchableOpacity 
                  style={[
                    styles.button,
                    (!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 6) && styles.buttonDisabled
                  ]}
                  onPress={handleChangePassword}
                  disabled={!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 6}
                >
                  <LinearGradient
                    colors={
                      (!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 6)
                        ? ['#CCC', '#999']
                        : ['#2196F3', '#1976D2']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                  >
                    <Text style={styles.buttonText}>Change Password 🔐</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Back Button */}
                <TouchableOpacity 
                  onPress={() => setStep(1)}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>Go Back</Text>
                </TouchableOpacity>
              </>
            )}

            {loading && (
              <View style={styles.successContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.successText}>
                  Changing your password...
                </Text>
                <Text style={styles.successSubtext}>
                  Please wait a moment
                </Text>
              </View>
            )}
          </LinearGradient>
        </ScrollView>
      )}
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
  confirmEmoji: {
    fontSize: 100,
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
    backgroundColor: '#2196F3',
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
    paddingHorizontal: 20,
  },
  requirementsList: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  requirementText: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  tipsBox: {
    backgroundColor: '#FFF9E6',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE082',
    marginBottom: 32,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#856404',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 6,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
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
  validationBox: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  validationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  validationText: {
    fontSize: 14,
    color: '#666',
  },
  validationSuccess: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    color: '#2196F3',
  },
  successSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
});
