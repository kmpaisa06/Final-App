// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import { useRouter } from 'expo-router';
// import { StatusBar } from 'expo-status-bar';
// import React, { useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   Image,
//   StyleSheet,
//   Switch,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View
// } from 'react-native';

// const API_BASE_URL = 'https://hearthub-dating-app-1.onrender.com';
// const { width, height } = Dimensions.get('window');

// export default function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);
//   const router = useRouter();

//   const handleLoginSubmit = async () => {
//     setIsLoading(true);
//     setError('');
//     setSuccess('');

//     // Validation
//     if (!email || !email.includes('@')) {
//       setError('Please enter a valid email address');
//       setIsLoading(false);
//       return;
//     }

//     if (!password) {
//       setError('Please enter your password');
//       setIsLoading(false);
//       return;
//     }

//     try {
//       console.log('=== LOGIN ===');
//       console.log('Email:', email);

//       // Use simple login endpoint
//       const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
//         email,
//         password,
//       });

//       console.log('✅ Login successful');
//       console.log('Response:', response.data);

//       // Check if admin based on response
//       const isAdmin = response.data.user?.role === 'admin' || email === 'admin123@gmail.com';

//       if (isAdmin) {
//         // Admin login
//         await AsyncStorage.setItem('adminToken', response.data.token);
//         await AsyncStorage.setItem('isAdmin', 'true');
//         await AsyncStorage.setItem('admin', JSON.stringify(response.data.user));
        
//         setSuccess('Admin login successful!');
//         Alert.alert('Success', 'Admin login successful!');
//       } else {
//         // Regular user login
//         const { token, user } = response.data;
        
//         await AsyncStorage.setItem('userToken', token);
//         await AsyncStorage.setItem('isLoggedIn', 'true');
//         await AsyncStorage.setItem('user', JSON.stringify(user));
//         await AsyncStorage.setItem('userId', user._id);

//         setSuccess('Login successful!');
        
//         Alert.alert('Success! 🎉', 'Welcome back to HeartHub!', [
//           {
//             text: 'OK',
//             onPress: () => {
//               router.replace('/(tabs)/dashboard'); // Navigate to dashboard
//             },
//           },
//         ]);
//       }
//     } catch (err: any) {
//       console.error('Login Error:', err.response?.data);
//       const errorMessage = err.response?.data?.message || 'Login failed';
//       setError(errorMessage);
//       Alert.alert('Error', errorMessage);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <StatusBar style="dark" />
//       <View style={styles.background}>
//         <View style={styles.contentWrapper}>
//           {/* Floating Animated Shapes */}
//           <View style={[styles.floatingShape, styles.shape1]} />
//           <View style={[styles.floatingShape, styles.shape2]} />

//           {/* Main Card */}
//           <Animated.View style={styles.card}>
//             {/* Header */}
//             <View style={styles.header}>
//               <View style={styles.iconContainer}>
//                 <Text style={styles.icon}>�</Text>
//               </View>
//               <Text style={styles.title}>Welcome Back!</Text>
//               <Text style={styles.subtitle}>
//                 Sign in to find your perfect match 💞
//               </Text>
//             </View>

//             {/* Error Alert */}
//             {error ? (
//               <View style={styles.errorAlert}>
//                 <Text style={styles.errorText}>{error}</Text>
//               </View>
//             ) : null}

//             {/* Success Alert */}
//             {success ? (
//               <View style={styles.successAlert}>
//                 <Text style={styles.successText}>{success}</Text>
//               </View>
//             ) : null}

//             {/* Form */}
//             <View style={styles.form}>
//               {/* Email Input */}
//               <View style={styles.inputGroup}>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="Enter your email"
//                   placeholderTextColor="#9CA3AF"
//                   value={email}
//                   onChangeText={setEmail}
//                   keyboardType="email-address"
//                   autoCapitalize="none"
//                   autoComplete="email"
//                 />
//               </View>

//               {/* Password Input */}
//               <View style={styles.inputGroup}>
//                 <View style={styles.passwordContainer}>
//                   <TextInput
//                     style={styles.passwordInput}
//                     placeholder="Enter your password"
//                     placeholderTextColor="#9CA3AF"
//                     value={password}
//                     onChangeText={setPassword}
//                     secureTextEntry={!showPassword}
//                     autoCapitalize="none"
//                   />
//                   <TouchableOpacity
//                     onPress={() => setShowPassword(!showPassword)}
//                     style={styles.eyeButton}
//                   >
//                     <Text style={styles.eyeIcon}>
//                       {showPassword ? '👁️' : '👁️‍🗨️'}
//                     </Text>
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               {/* Remember Me & Forgot Password */}
//               <View style={styles.optionsRow}>
//                 <View style={styles.rememberMe}>
//                   <Switch
//                     value={rememberMe}
//                     onValueChange={setRememberMe}
//                     trackColor={{ false: '#E5E7EB', true: '#EC4899' }}
//                     thumbColor={rememberMe ? '#FFFFFF' : '#f4f3f4'}
//                   />
//                   <Text style={styles.rememberMeText}>Remember me</Text>
//                 </View>
//                 <TouchableOpacity>
//                   <Text style={styles.forgotPassword}>Forgot password?</Text>
//                 </TouchableOpacity>
//               </View>

//               {/* Submit Button */}
//               <TouchableOpacity
//                 onPress={handleLoginSubmit}
//                 disabled={isLoading}
//                 activeOpacity={0.85}
//               >
//                 <View style={styles.submitButton}>
//                   {isLoading ? (
//                     <ActivityIndicator color="#FFFFFF" size="small" />
//                   ) : (
//                     <Text style={styles.submitButtonText}>Sign In ✨</Text>
//                   )}
//                 </View>
//               </TouchableOpacity>

//               {/* Divider */}
//               <View style={styles.divider}>
//                 <View style={styles.dividerLine} />
//                 <Text style={styles.dividerText}>Or continue with</Text>
//                 <View style={styles.dividerLine} />
//               </View>

//               {/* Social Buttons */}
//               <View style={styles.socialButtons}>
//                 <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
//                   <View style={styles.socialButtonGradient}>
//                     <Image
//                       source={{
//                         uri: 'https://www.svgrepo.com/show/475656/google-color.svg',
//                       }}
//                       style={styles.socialIcon}
//                     />
//                     <Text style={styles.socialButtonText}>Google</Text>
//                   </View>
//                 </TouchableOpacity>

//                 <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
//                   <View style={styles.socialButtonGradient}>
//                     <Image
//                       source={{
//                         uri: 'https://www.svgrepo.com/show/512120/facebook-176.svg',
//                       }}
//                       style={styles.socialIcon}
//                     />
//                     <Text style={styles.socialButtonText}>Facebook</Text>
//                   </View>
//                 </TouchableOpacity>
//               </View>
//             </View>

//             {/* Footer Links */}
//             <View style={styles.footer}>
//               <Text style={styles.footerText}>Don't have an account? </Text>
//               <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
//                 <Text style={styles.footerLink}>Sign up now</Text>
//               </TouchableOpacity>
//             </View>

//             <TouchableOpacity 
//               style={styles.backToHome}
//               onPress={() => router.push('/')}
//             >
//               <Text style={styles.backToHomeText}>← Back to Home</Text>
//             </TouchableOpacity>
//           </Animated.View>
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   background: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   contentWrapper: {
//     flex: 1,
//     paddingHorizontal: 20,
//     paddingTop: height * 0.15,
//   },
//   floatingShape: {
//     position: 'absolute',
//     borderRadius: 9999,
//     opacity: 0.08,
//   },
//   shape1: {
//     top: 40,
//     left: 60,
//     width: 120,
//     height: 120,
//     backgroundColor: '#FF1B6D',
//   },
//   shape2: {
//     bottom: 80,
//     right: 60,
//     width: 150,
//     height: 150,
//     backgroundColor: '#000000',
//   },
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 24,
//     padding: 20,
//     shadowColor: '#000000',
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.1,
//     shadowRadius: 30,
//     elevation: 10,
//     borderWidth: 2,
//     borderColor: '#FF1B6D',
//   },
//   header: {
//     alignItems: 'center',
//     marginTop: 4,
//     marginBottom: 20,
//   },
//   iconContainer: {
//     width: 70,
//     height: 70,
//     borderRadius: 35,
//     backgroundColor: '#FF1B6D',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   icon: {
//     fontSize: 35,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: '900',
//     color: '#FF1B6D',
//     marginBottom: 6,
//   },
//   subtitle: {
//     fontSize: 13,
//     color: '#000000',
//     textAlign: 'center',
//     marginTop: 2,
//     fontWeight: '500',
//     opacity: 0.6,
//   },
//   errorAlert: {
//     backgroundColor: 'rgba(239, 68, 68, 0.1)',
//     borderWidth: 1,
//     borderColor: 'rgba(239, 68, 68, 0.3)',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 16,
//   },
//   errorText: {
//     color: '#EF4444',
//     fontSize: 13,
//     fontWeight: '500',
//   },
//   successAlert: {
//     backgroundColor: 'rgba(34, 197, 94, 0.1)',
//     borderWidth: 1,
//     borderColor: 'rgba(34, 197, 94, 0.3)',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 16,
//   },
//   successText: {
//     color: '#22C55E',
//     fontSize: 13,
//     fontWeight: '500',
//   },
//   form: {
//     gap: 16,
//   },
//   inputGroup: {
//     gap: 8,
//   },
//   label: {
//     fontSize: 15,
//     fontWeight: '600',
//     color: '#000000',
//     marginBottom: 4,
//     opacity: 0.8,
//   },
//   input: {
//     backgroundColor: '#FFFFFF',
//     borderWidth: 2,
//     borderColor: '#000000',
//     borderRadius: 14,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     fontSize: 15,
//     color: '#000000',
//     fontWeight: '500',
//   },
//   passwordContainer: {
//     position: 'relative',
//   },
//   passwordInput: {
//     backgroundColor: '#FFFFFF',
//     borderWidth: 2,
//     borderColor: '#000000',
//     borderRadius: 14,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     paddingRight: 48,
//     fontSize: 15,
//     color: '#000000',
//     fontWeight: '500',
//   },
//   eyeButton: {
//     position: 'absolute',
//     right: 14,
//     top: 0,
//     bottom: 0,
//     justifyContent: 'center',
//   },
//   eyeIcon: {
//     fontSize: 20,
//   },
//   optionsRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 4,
//   },
//   rememberMe: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   rememberMeText: {
//     fontSize: 13,
//     color: '#000000',
//     fontWeight: '500',
//     opacity: 0.7,
//   },
//   forgotPassword: {
//     fontSize: 13,
//     color: '#FF1B6D',
//     fontWeight: '600',
//   },
//   submitButton: {
//     borderRadius: 14,
//     paddingVertical: 14,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FF1B6D',
//     shadowColor: '#FF1B6D',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 12,
//     elevation: 8,
//   },
//   submitButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '800',
//     letterSpacing: 0.5,
//   },
//   divider: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginVertical: 22,
//   },
//   dividerLine: {
//     flex: 1,
//     height: 1,
//     backgroundColor: '#000000',
//     opacity: 0.1,
//   },
//   dividerText: {
//     marginHorizontal: 12,
//     fontSize: 13,
//     color: '#000000',
//     fontWeight: '500',
//     opacity: 0.5,
//   },
//   socialButtons: {
//     flexDirection: 'row',
//     gap: 12,
//   },
//   socialButton: {
//     flex: 1,
//     borderRadius: 14,
//     overflow: 'hidden',
//     borderWidth: 2,
//     borderColor: '#000000',
//     backgroundColor: '#FFFFFF',
//   },
//   socialButtonGradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//   },
//   socialIcon: {
//     width: 20,
//     height: 20,
//   },
//   socialButtonText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#000000',
//   },
//   footer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 24,
//   },
//   footerText: {
//     fontSize: 13,
//     color: '#000000',
//     opacity: 0.6,
//   },
//   footerLink: {
//     fontSize: 13,
//     color: '#FF1B6D',
//     fontWeight: '700',
//   },
//   backToHome: {
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   backToHomeText: {
//     fontSize: 14,
//     color: '#000000',
//     fontWeight: '500',
//     opacity: 0.5,
//   },
// });








import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'https://hearthub-dating-app-1.onrender.com';
const { width, height } = Dimensions.get('window');
const isSmallScreen = height < 700;
const isMediumScreen = height >= 700 && height < 850;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const shape1Anim = useRef(new Animated.Value(0)).current;
  const shape2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Waving hand animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(1000),
      ])
    ).start();

    // Floating shapes animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(shape1Anim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(shape1Anim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shape2Anim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(shape2Anim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleLoginSubmit = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Trim values for validation
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // Validation
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    if (!trimmedPassword) {
      setError('Please enter your password');
      setIsLoading(false);
      return;
    }

    try {
      console.log('=== LOGIN ===');
      console.log('Email:', trimmedEmail);
      console.log('Password length:', trimmedPassword.length);
      console.log('Password first char:', trimmedPassword.charAt(0));
      console.log('Password last char:', trimmedPassword.charAt(trimmedPassword.length - 1));

      // Use simple login endpoint
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email: trimmedEmail,
        password: trimmedPassword,
      });

      console.log('✅ Login successful');
      console.log('Response:', response.data);

      // Check if admin based on response
      const isAdmin = response.data.user?.role === 'admin' || email === 'admin123@gmail.com';

      if (isAdmin) {
        // Admin login
        await AsyncStorage.setItem('adminToken', response.data.token);
        await AsyncStorage.setItem('isAdmin', 'true');
        await AsyncStorage.setItem('admin', JSON.stringify(response.data.user));
        const savedAdminToken = await AsyncStorage.getItem('adminToken');
        console.log('✅ Admin token saved?', !!savedAdminToken);
        
        setSuccess('Admin login successful!');
        Alert.alert('Success', 'Admin login successful!');
      } else {
        // Regular user login
        const { token, user } = response.data;
        
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('isLoggedIn', 'true');
        await AsyncStorage.setItem('user', JSON.stringify(user));
        await AsyncStorage.setItem('userId', user._id);
        const savedToken = await AsyncStorage.getItem('userToken');
        console.log('✅ User token saved?', !!savedToken);

        setSuccess('Login successful!');
        
        Alert.alert('Success! 🎉', 'Welcome back to HeartHub!', [
          {
            text: 'OK',
            onPress: () => {
              router.replace('/(tabs)/dashboard');
            },
          },
        ]);
      }
    } catch (err: any) {
      console.error('Login Error:', err.response?.data);
      const errorMessage = err.response?.data?.message || 'Login failed';
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <LinearGradient
        colors={['#FFE5F0', '#FFF0F7', '#FFFFFF']}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        {/* Back Button - Outside KeyboardAvoidingView */}
        <Animated.View style={{ opacity: fadeAnim, position: 'absolute', top: 50, left: 20, zIndex: 1000 }}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        </Animated.View>

        <KeyboardAvoidingView 
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
          <View style={styles.contentWrapper}>
          {/* Floating Animated Shapes */}
          <Animated.View 
            style={[
              styles.floatingShape, 
              styles.shape1,
              {
                transform: [{
                  translateY: shape1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -30]
                  })
                }],
                opacity: shape1Anim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.08, 0.12, 0.08]
                })
              }
            ]} 
          />
          <Animated.View 
            style={[
              styles.floatingShape, 
              styles.shape2,
              {
                transform: [{
                  translateY: shape2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 30]
                  })
                }],
                opacity: shape2Anim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.08, 0.12, 0.08]
                })
              }
            ]} 
          />

          {/* Main Card */}
          <Animated.View 
            style={[
              styles.card,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <Animated.View 
                style={[
                  styles.iconContainer,
                  { 
                    transform: [{ 
                      rotate: waveAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '20deg']
                      })
                    }] 
                  }
                ]}
              >
                <Text style={styles.icon}>👋</Text>
              </Animated.View>
              <Text style={styles.title}>Welcome Back!</Text>
              <Text style={styles.subtitle}>
                Sign in to find your perfect match 💞
              </Text>
            </View>

            {/* Error Alert */}
            {error ? (
              <View style={styles.errorAlert}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Success Alert */}
            {success ? (
              <View style={styles.successAlert}>
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputGroup}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    <Text style={styles.eyeIcon}>
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={styles.optionsRow}>
                <View style={styles.rememberMe}>
                  <Switch
                    value={rememberMe}
                    onValueChange={setRememberMe}
                    trackColor={{ false: '#E5E7EB', true: '#EC4899' }}
                    thumbColor={rememberMe ? '#FFFFFF' : '#f4f3f4'}
                  />
                  <Text style={styles.rememberMeText}>Remember me</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.forgotPassword}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleLoginSubmit}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                <View style={styles.submitButton}>
                  {isLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>Sign In ✨</Text>
                  )}
                </View>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Buttons */}
              <View style={styles.socialButtons}>
                <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
                  <View style={styles.socialButtonGradient}>
                    <Image
                      source={{
                        uri: 'https://www.svgrepo.com/show/475656/google-color.svg',
                      }}
                      style={styles.socialIcon}
                    />
                    <Text style={styles.socialButtonText}>Google</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
                  <View style={styles.socialButtonGradient}>
                    <Image
                      source={{
                        uri: 'https://www.svgrepo.com/show/512120/facebook-176.svg',
                      }}
                      style={styles.socialIcon}
                    />
                    <Text style={styles.socialButtonText}>Facebook</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer Links */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                <Text style={styles.footerLink}>Sign up now</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.backToHome}
              onPress={() => router.push('/')}
            >
              <Text style={styles.backToHomeText}>← Back to Home</Text>
            </TouchableOpacity>
          </Animated.View>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE5F0',
  },
  background: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  contentWrapper: {
    paddingHorizontal: 20,
    paddingTop: height * 0.12,
    paddingBottom: 40,
  },
  floatingShape: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.08,
  },
  shape1: {
    top: 40,
    left: 60,
    width: 120,
    height: 120,
    backgroundColor: '#FF0066',
  },
  shape2: {
    bottom: 80,
    right: 60,
    width: 150,
    height: 150,
    backgroundColor: '#FF1A75',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 40,
    elevation: 12,
    borderWidth: 2,
    borderColor: '#FF0066',
  },
  header: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 18,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF0066',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FF0066',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#000000',
    textAlign: 'center',
    marginTop: 3,
    fontWeight: '500',
    opacity: 0.6,
  },
  errorAlert: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '500',
  },
  successAlert: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
  },
  successText: {
    color: '#22C55E',
    fontSize: 14,
    fontWeight: '500',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#000000',
    fontWeight: '500',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 48,
    fontSize: 15,
    color: '#000000',
    fontWeight: '500',
  },
  eyeButton: {
    position: 'absolute',
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  eyeIcon: {
    fontSize: 20,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  rememberMe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rememberMeText: {
    fontSize: 13,
    color: '#000000',
    fontWeight: '500',
    opacity: 0.7,
  },
  forgotPassword: {
    fontSize: 13,
    color: '#FF0066',
    fontWeight: '600',
  },
  submitButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF0066',
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#000000',
    opacity: 0.1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    color: '#000000',
    fontWeight: '500',
    opacity: 0.5,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#FFFFFF',
  },
  socialButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  socialButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 13,
    color: '#000000',
    opacity: 0.6,
  },
  footerLink: {
    fontSize: 13,
    color: '#FF0066',
    fontWeight: '700',
  },
  backToHome: {
    alignItems: 'center',
    marginTop: 20,
  },
  backToHomeText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
    opacity: 0.5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1.5,
    borderColor: '#F0F0F0',
  },
  backIcon: {
    fontSize: 24,
    color: '#000000',
    fontWeight: '600',
  },
});
