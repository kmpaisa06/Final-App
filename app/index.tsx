// import { useRouter } from 'expo-router';
// import LottieView from 'lottie-react-native';
// import { useEffect, useRef } from 'react';
// import { Animated, Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// const { width, height } = Dimensions.get('window');

// // Check if small screen
// const isSmallScreen = width < 375;
// const isMediumScreen = width >= 375 && width < 414;

// export default function Index() {
//   const router = useRouter();
  
//   // Animation values
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.8)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const floatAnim1 = useRef(new Animated.Value(0)).current;
//   const floatAnim2 = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     // Fade in and scale up animation
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 1200,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         friction: 5,
//         tension: 40,
//         useNativeDriver: true,
//       }),
//     ]).start();

//     // Continuous pulse animation
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 1.08,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();

//     // Floating animations for decorative elements
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(floatAnim1, {
//           toValue: -20,
//           duration: 3000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(floatAnim1, {
//           toValue: 0,
//           duration: 3000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(floatAnim2, {
//           toValue: 20,
//           duration: 4000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(floatAnim2, {
//           toValue: 0,
//           duration: 4000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" />
//       <View style={styles.background}>
//         {/* Animated Decorative elements */}
//         <Animated.View 
//           style={[
//             styles.decorativeCircle1,
//             { transform: [{ translateY: floatAnim1 }] }
//           ]} 
//         />
//         <Animated.View 
//           style={[
//             styles.decorativeCircle2,
//             { transform: [{ translateY: floatAnim2 }] }
//           ]} 
//         />
        
//         <ScrollView 
//           contentContainerStyle={styles.scrollContent}
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.content}>
//             {/* Logo/Title Section */}
//             <Animated.View 
//               style={[
//                 styles.headerSection,
//                 {
//                   opacity: fadeAnim,
//                   transform: [{ scale: scaleAnim }]
//                 }
//               ]}
//             >
//               <Animated.View 
//                 style={[
//                   styles.logoContainer,
//                   { transform: [{ scale: pulseAnim }] }
//                 ]}
//               >
//                 <View style={styles.logoGradient}>
//                   <Image 
//                     source={require('../assets/images/icon.png')} 
//                     style={styles.logoImage}
//                     resizeMode="contain"
//                   />
//                 </View>
//               </Animated.View>
              
//               <Animated.Text 
//                 style={styles.title}
//               >
//                 HeartHub
//               </Animated.Text>
              
//               <View style={styles.subtitleContainer}>
//                 <View style={styles.heartDivider} />
//                 <Text style={styles.subtitle}>Where Hearts Connect</Text>
//                 <View style={styles.heartDivider} />
//               </View>
//             </Animated.View>

//             {/* Lottie Animation with glow effect */}
//             <Animated.View 
//               style={[
//                 styles.animationContainer,
//                 { opacity: fadeAnim }
//               ]}
//             >
//               <View style={styles.glowEffect}>
//                 <LottieView
//                   source={require('../assets/anim/love.json')}
//                   autoPlay
//                   loop
//                   style={styles.lottieAnimation}
//                 />
//               </View>
//             </Animated.View>

//             {/* Main Content */}
//             <Animated.View 
//               style={[
//                 styles.mainContent,
//                 { opacity: fadeAnim }
//               ]}
//             >
//               <Text style={styles.tagline}>
//                 Find your perfect match and create beautiful memories that last forever
//               </Text>
              
//               <View style={styles.featureContainer}>
//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>💝</Text>
//                   </View>
//                   <Text style={styles.featureText}>Real Connections</Text>
//                 </View>
//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>✨</Text>
//                   </View>
//                   <Text style={styles.featureText}>Perfect Matches</Text>
//                 </View>
//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>🔒</Text>
//                   </View>
//                   <Text style={styles.featureText}>Safe & Secure</Text>
//                 </View>
//               </View>
//             </Animated.View>

//             {/* Action Buttons */}
//             <Animated.View 
//               style={[
//                 styles.buttonContainer,
//                 { opacity: fadeAnim }
//               ]}
//             >
//               <TouchableOpacity 
//                 style={styles.primaryButton}
//                 activeOpacity={0.85}
//                 onPress={() => router.push('/(auth)/signup')}
//               >
//                 <View style={styles.primaryButtonGradient}>
//                   <Text style={styles.primaryButtonText}>Get Started ✨</Text>
//                 </View>
//               </TouchableOpacity>
              
//               <TouchableOpacity 
//                 style={styles.secondaryButton}
//                 activeOpacity={0.85}
//                 onPress={() => router.push('/(auth)/login')}
//               >
//                 <View style={styles.secondaryButtonGradient}>
//                   <Text style={styles.secondaryButtonText}>Sign In</Text>
//                 </View>
//               </TouchableOpacity>

//               <Text style={styles.termsText}>
//                 By continuing, you agree to our{'\n'}
//                 <Text style={styles.termsLink}>Terms of Service</Text> & <Text style={styles.termsLink}>Privacy Policy</Text>
//               </Text>
//             </Animated.View>
//           </View>
//         </ScrollView>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   background: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   scrollContent: {
//     flexGrow: 1,
//   },
//   decorativeCircle1: {
//     position: 'absolute',
//     width: width * 0.7,
//     height: width * 0.7,
//     borderRadius: width * 0.35,
//     backgroundColor: 'rgba(255, 27, 109, 0.08)',
//     top: -width * 0.3,
//     right: -width * 0.25,
//   },
//   decorativeCircle2: {
//     position: 'absolute',
//     width: width * 0.6,
//     height: width * 0.6,
//     borderRadius: width * 0.3,
//     backgroundColor: 'rgba(0, 0, 0, 0.03)',
//     bottom: height * 0.15,
//     left: -width * 0.25,
//   },
//   content: {
//     flex: 1,
//     paddingHorizontal: width * 0.064,
//     paddingTop: height * 0.08,
//     paddingBottom: height * 0.049,
//     minHeight: height,
//   },
//   headerSection: {
//     alignItems: 'center',
//     paddingTop: height * 0.025,
//     marginBottom: height * 0.025,
//   },
//   logoContainer: {
//     width: isSmallScreen ? 110 : isMediumScreen ? 125 : 140,
//     height: isSmallScreen ? 110 : isMediumScreen ? 125 : 140,
//     borderRadius: isSmallScreen ? 55 : isMediumScreen ? 62.5 : 70,
//     marginBottom: height * 0.025,
//     backgroundColor: '#FF1B6D',
//     shadowColor: '#FF1B6D',
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.4,
//     shadowRadius: 20,
//     elevation: 15,
//     overflow: 'hidden',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 10,
//   },
//   logoGradient: {
//     width: '100%',
//     height: '100%',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   logoImage: {
//     width: '100%',
//     height: '100%',
//   },
//   title: {
//     fontSize: isSmallScreen ? 42 : isMediumScreen ? 48 : 54,
//     fontWeight: '900',
//     color: '#FF1B6D',
//     marginBottom: height * 0.012,
//     letterSpacing: 2,
//   },
//   subtitleContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   heartDivider: {
//     width: 30,
//     height: 2,
//     backgroundColor: '#FF1B6D',
//     borderRadius: 1,
//     opacity: 0.3,
//   },
//   subtitle: {
//     fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 17,
//     color: '#000000',
//     fontWeight: '600',
//     letterSpacing: 1.5,
//     opacity: 0.6,
//   },
//   animationContainer: {
//     width: '100%',
//     height: isSmallScreen ? 140 : isMediumScreen ? 160 : 180,
//     marginBottom: height * 0.02,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   glowEffect: {
//     shadowColor: '#FF1B6D',
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.3,
//     shadowRadius: 30,
//   },
//   lottieAnimation: {
//     width: width * 0.7,
//     height: isSmallScreen ? 140 : isMediumScreen ? 160 : 180,
//   },
//   mainContent: {
//     alignItems: 'center',
//     paddingHorizontal: width * 0.027,
//     flex: 1,
//     justifyContent: 'center',
//   },
//   tagline: {
//     fontSize: isSmallScreen ? 15 : isMediumScreen ? 16 : 18,
//     color: '#000000',
//     textAlign: 'center',
//     lineHeight: isSmallScreen ? 22 : isMediumScreen ? 25 : 28,
//     marginBottom: height * 0.04,
//     fontWeight: '500',
//     paddingHorizontal: width * 0.04,
//     opacity: 0.7,
//   },
//   featureContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     width: '100%',
//     paddingHorizontal: width * 0.013,
//     marginBottom: height * 0.02,
//   },
//   featureItem: {
//     alignItems: 'center',
//     flex: 1,
//   },
//   featureIconContainer: {
//     width: isSmallScreen ? 56 : isMediumScreen ? 62 : 68,
//     height: isSmallScreen ? 56 : isMediumScreen ? 62 : 68,
//     borderRadius: isSmallScreen ? 28 : isMediumScreen ? 31 : 34,
//     backgroundColor: '#FFFFFF',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: height * 0.012,
//     shadowColor: '#000000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 8,
//     borderWidth: 2,
//     borderColor: '#FF1B6D',
//   },
//   featureIcon: {
//     fontSize: isSmallScreen ? 28 : isMediumScreen ? 30 : 32,
//   },
//   featureText: {
//     fontSize: isSmallScreen ? 11 : isMediumScreen ? 12 : 13,
//     color: '#000000',
//     fontWeight: '600',
//     textAlign: 'center',
//     opacity: 0.8,
//   },
//   buttonContainer: {
//     width: '100%',
//     paddingTop: height * 0.02,
//   },
//   primaryButton: {
//     borderRadius: 30,
//     marginBottom: height * 0.017,
//     shadowColor: '#FF1B6D',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 12,
//     elevation: 10,
//     overflow: 'hidden',
//     backgroundColor: '#FF1B6D',
//   },
//   primaryButtonGradient: {
//     paddingVertical: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
//     paddingHorizontal: width * 0.053,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#FF1B6D',
//   },
//   primaryButtonText: {
//     color: '#FFFFFF',
//     fontSize: isSmallScreen ? 17 : isMediumScreen ? 18 : 19,
//     fontWeight: '800',
//     letterSpacing: 0.8,
//   },
//   secondaryButton: {
//     marginBottom: height * 0.022,
//     alignItems: 'center',
//     borderRadius: 30,
//     overflow: 'hidden',
//     borderWidth: 2,
//     borderColor: '#FF1B6D',
//     backgroundColor: '#FFFFFF',
//   },
//   secondaryButtonGradient: {
//     paddingVertical: isSmallScreen ? 15 : isMediumScreen ? 16 : 18,
//     paddingHorizontal: width * 0.053,
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: '100%',
//     backgroundColor: '#FFFFFF',
//   },
//   secondaryButtonText: {
//     color: '#FF1B6D',
//     fontSize: isSmallScreen ? 15 : isMediumScreen ? 16 : 17,
//     fontWeight: '700',
//   },
//   termsText: {
//     color: '#000000',
//     fontSize: isSmallScreen ? 10 : isMediumScreen ? 11 : 12,
//     textAlign: 'center',
//     paddingHorizontal: width * 0.053,
//     lineHeight: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
//     opacity: 0.5,
//   },
//   termsLink: {
//     color: '#FF1B6D',
//     fontWeight: '600',
//   },
// });







// import {
//   Text,
//   View,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   StatusBar,
//   Dimensions,
//   ScrollView,
//   Animated,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import LottieView from "lottie-react-native";
// import { useEffect, useRef } from "react";
// import { useRouter } from "expo-router";
// import axios from "axios";

// // 🔔 PUSH NOTIFICATION HOOK
// import { usePushNotifications } from "../src/hooks/hooks";
// // 👆 path agar alag ho to adjust kar lena

// const { width, height } = Dimensions.get("window");

// // Screen sizes
// const isSmallScreen = width < 375;
// const isMediumScreen = width >= 375 && width < 414;

// export default function Index() {
//   const router = useRouter();

//   // 🔔 PUSH NOTIFICATION
//   const { expoPushToken, notification } = usePushNotifications();
  

//   // 🔴 CHANGE THESE (IMPORTANT)
//   const API_URL = "https://YOUR_BACKEND_URL"; // eg: https://hearthub-dating-app-1.onrender.com
//   const authToken = "USER_JWT_TOKEN"; // login ke baad jo JWT milta hai

//   // 📤 SEND TOKEN TO BACKEND
//   useEffect(() => {
//     if (!expoPushToken?.data) return;

//     console.log("📤 Sending push token to backend:", expoPushToken.data);

//     axios
//       .post(
//         `${API_URL}/api/save-token`,
//         { expoPushToken: expoPushToken.data },
//         {
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       )
//       .then(() => {
//         console.log("✅ Push token saved in backend");
//       })
//       .catch((err) => {
//         console.log(
//           "❌ Push token save error:",
//           err?.response?.data || err.message
//         );
//       });
//   }, [expoPushToken]);

//   // Debug: notification received
//   useEffect(() => {
//     if (notification) {
//       console.log("📩 Notification received in app:", notification);
//     }
//   }, [notification]);

//   // 🎬 Animations
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.8)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;

//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 1000,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         friction: 4,
//         tension: 40,
//         useNativeDriver: true,
//       }),
//     ]).start();

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnim, {
//           toValue: 1.05,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(pulseAnim, {
//           toValue: 1,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" />
//       <LinearGradient
//         colors={["#FFE5F0", "#FFF0F7", "#FFFFFF"]}
//         style={styles.gradientBackground}
//       >
//         <View style={styles.decorativeCircle1} />
//         <View style={styles.decorativeCircle2} />

//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           <View style={styles.content}>
//             {/* Header */}
//             <View style={styles.headerSection}>
//               <View style={styles.logoContainer}>
//                 <Image
//                   source={require("../assets/images/icon.png")}
//                   style={styles.logoImage}
//                   resizeMode="contain"
//                 />
//               </View>

//               <Animated.View
//                 style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}
//               >
//                 <Animated.Text
//                   style={[
//                     styles.title,
//                     { transform: [{ scale: pulseAnim }] },
//                   ]}
//                 >
//                   HeartHub
//                 </Animated.Text>
//               </Animated.View>

//               <Animated.Text style={[styles.subtitle, { opacity: fadeAnim }]}>
//                 Where Hearts Connect
//               </Animated.Text>
//             </View>

//             {/* Lottie */}
//             <View style={styles.animationContainer}>
//               <LottieView
//                 source={require("../assets/anim/love.json")}
//                 autoPlay
//                 loop
//                 style={styles.lottieAnimation}
//               />
//             </View>

//             {/* Content */}
//             <View style={styles.mainContent}>
//               <Text style={styles.tagline}>
//                 Find your soulmate and create beautiful memories together
//               </Text>

//               <View style={styles.featureContainer}>
//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>💝</Text>
//                   </View>
//                   <Text style={styles.featureText}>Real Connections</Text>
//                 </View>

//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>✨</Text>
//                   </View>
//                   <Text style={styles.featureText}>Perfect Matches</Text>
//                 </View>

//                 <View style={styles.featureItem}>
//                   <View style={styles.featureIconContainer}>
//                     <Text style={styles.featureIcon}>🔒</Text>
//                   </View>
//                   <Text style={styles.featureText}>Safe & Secure</Text>
//                 </View>
//               </View>
//             </View>

//             {/* Buttons */}
//             <View style={styles.buttonContainer}>
//               <TouchableOpacity
//                 style={styles.primaryButton}
//                 onPress={() => router.push("/(auth)/signup")}
//               >
//                 <LinearGradient
//                   colors={["#FF0066", "#FF1A75"]}
//                   style={styles.primaryButtonGradient}
//                 >
//                   <Text style={styles.primaryButtonText}>Get Started</Text>
//                 </LinearGradient>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={styles.secondaryButton}
//                 onPress={() => router.push("/(auth)/login")}
//               >
//                 <Text style={styles.secondaryButtonText}>Sign In</Text>
//               </TouchableOpacity>

//               <Text style={styles.termsText}>
//                 By signing up, you agree to our Terms & Privacy Policy
//               </Text>
//             </View>
//           </View>
//         </ScrollView>
//       </LinearGradient>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   gradientBackground: {
//     flex: 1,
//   },
//   decorativeCircle1: {
//     position: "absolute",
//     width: width * 0.7,
//     height: width * 0.7,
//     borderRadius: width * 0.35,
//     backgroundColor: "rgba(255, 27, 109, 0.08)",
//     top: -width * 0.3,
//     right: -width * 0.25,
//   },
//   decorativeCircle2: {
//     position: "absolute",
//     width: width * 0.6,
//     height: width * 0.6,
//     borderRadius: width * 0.3,
//     backgroundColor: "rgba(0, 0, 0, 0.03)",
//     bottom: height * 0.15,
//     left: -width * 0.25,
//   },
//   scrollContent: {
//     flexGrow: 1,
//   },
//   content: {
//     flex: 1,
//     paddingHorizontal: width * 0.064,
//     paddingTop: height * 0.08,
//     paddingBottom: height * 0.049,
//     minHeight: height,
//   },
//   headerSection: {
//     alignItems: "center",
//     paddingTop: height * 0.025,
//     marginBottom: height * 0.025,
//   },
//   logoContainer: {
//     width: isSmallScreen ? 110 : isMediumScreen ? 125 : 140,
//     height: isSmallScreen ? 110 : isMediumScreen ? 125 : 140,
//     borderRadius: isSmallScreen ? 55 : isMediumScreen ? 62.5 : 70,
//     marginBottom: height * 0.025,
//     backgroundColor: "#FF1B6D",
//     shadowColor: "#FF1B6D",
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.4,
//     shadowRadius: 20,
//     elevation: 15,
//     overflow: "hidden",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 10,
//   },
//   logoImage: {
//     width: "100%",
//     height: "100%",
//   },
//   title: {
//     fontSize: isSmallScreen ? 42 : isMediumScreen ? 48 : 54,
//     fontWeight: "900",
//     color: "#FF1B6D",
//     marginBottom: height * 0.012,
//     letterSpacing: 2,
//   },
//   subtitle: {
//     fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 17,
//     color: "#000000",
//     fontWeight: "600",
//     letterSpacing: 1.5,
//     opacity: 0.6,
//   },
//   animationContainer: {
//     width: "100%",
//     height: isSmallScreen ? 140 : isMediumScreen ? 160 : 180,
//     marginBottom: height * 0.02,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   lottieAnimation: {
//     width: width * 0.7,
//     height: isSmallScreen ? 140 : isMediumScreen ? 160 : 180,
//   },
//   mainContent: {
//     alignItems: "center",
//     paddingHorizontal: width * 0.027,
//     flex: 1,
//     justifyContent: "center",
//   },
//   tagline: {
//     fontSize: isSmallScreen ? 15 : isMediumScreen ? 16 : 18,
//     color: "#000000",
//     textAlign: "center",
//     lineHeight: isSmallScreen ? 22 : isMediumScreen ? 25 : 28,
//     marginBottom: height * 0.04,
//     fontWeight: "500",
//     paddingHorizontal: width * 0.04,
//     opacity: 0.7,
//   },
//   featureContainer: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     width: "100%",
//     paddingHorizontal: width * 0.013,
//     marginBottom: height * 0.02,
//   },
//   featureItem: {
//     alignItems: "center",
//     flex: 1,
//   },
//   featureIconContainer: {
//     width: isSmallScreen ? 56 : isMediumScreen ? 62 : 68,
//     height: isSmallScreen ? 56 : isMediumScreen ? 62 : 68,
//     borderRadius: isSmallScreen ? 28 : isMediumScreen ? 31 : 34,
//     backgroundColor: "#FFFFFF",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: height * 0.012,
//     shadowColor: "#000000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 8,
//     borderWidth: 2,
//     borderColor: "#FF1B6D",
//   },
//   featureIcon: {
//     fontSize: isSmallScreen ? 28 : isMediumScreen ? 30 : 32,
//   },
//   featureText: {
//     fontSize: isSmallScreen ? 11 : isMediumScreen ? 12 : 13,
//     color: "#000000",
//     fontWeight: "600",
//     textAlign: "center",
//     opacity: 0.8,
//   },
//   buttonContainer: {
//     width: "100%",
//     paddingTop: height * 0.02,
//   },
//   primaryButton: {
//     borderRadius: 30,
//     marginBottom: height * 0.017,
//     shadowColor: "#FF1B6D",
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 12,
//     elevation: 10,
//     overflow: "hidden",
//     backgroundColor: "#FF1B6D",
//   },
//   primaryButtonGradient: {
//     paddingVertical: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
//     paddingHorizontal: width * 0.053,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#FF1B6D",
//   },
//   primaryButtonText: {
//     color: "#FFFFFF",
//     fontSize: isSmallScreen ? 17 : isMediumScreen ? 18 : 19,
//     fontWeight: "800",
//     letterSpacing: 0.8,
//   },
//   secondaryButton: {
//     marginBottom: height * 0.022,
//     alignItems: "center",
//     borderRadius: 30,
//     overflow: "hidden",
//     borderWidth: 2,
//     borderColor: "#FF1B6D",
//     backgroundColor: "#FFFFFF",
//   },
//   secondaryButtonText: {
//     color: "#FF1B6D",
//     fontSize: isSmallScreen ? 15 : isMediumScreen ? 16 : 17,
//     fontWeight: "700",
//   },
//   termsText: {
//     color: "#000000",
//     fontSize: isSmallScreen ? 10 : isMediumScreen ? 11 : 12,
//     textAlign: "center",
//     paddingHorizontal: width * 0.053,
//     lineHeight: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
//     opacity: 0.5,
//   },
// });






import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  ScrollView,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";

const { width, height } = Dimensions.get("window");

export default function Index() {
  const router = useRouter();

  // 🎬 Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient
        colors={["#FFE5F0", "#FFF0F7", "#FFFFFF"]}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
            <Animated.View
              style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}
            >
              <Image
                source={require("../assets/images/icon.png")}
                style={{
                  width: 140,
                  height: 140,
                  alignSelf: "center",
                  marginBottom: 20,
                }}
              />

              <Text style={styles.title}>HeartHub</Text>
              <Text style={styles.subtitle}>Where Hearts Connect</Text>
            </Animated.View>

            <LottieView
              source={require("../assets/anim/love.json")}
              autoPlay
              loop
              style={{ height: 180, marginVertical: 20 }}
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push("/(auth)/signup")}
            >
              <Text style={styles.primaryText}>Get Started</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push("/(auth)/login")}
            >
              <Text style={styles.secondaryText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 48,
    fontWeight: "900",
    color: "#FF1B6D",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#FF1B6D",
    padding: 18,
    borderRadius: 30,
    marginBottom: 14,
  },
  primaryText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: "#FF1B6D",
    padding: 16,
    borderRadius: 30,
  },
  secondaryText: {
    color: "#FF1B6D",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
});
