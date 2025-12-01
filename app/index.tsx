import { Text, View, StyleSheet, TouchableOpacity, Image, StatusBar, Dimensions, ScrollView, Animated } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

// Check if small screen
const isSmallScreen = width < 375;
const isMediumScreen = width >= 375 && width < 414;

export default function Index() {
  const router = useRouter();
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade in and scale up animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={['#FFE5F0', '#FFF0F7', '#FFFFFF']}
        style={styles.gradientBackground}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        {/* Decorative elements */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Logo/Title Section */}
            <View style={styles.headerSection}>
              <View style={styles.logoContainer}>
                <Image 
                  source={require('../assets/images/icon.png')} 
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }]
                }}
              >
                <Animated.Text 
                  style={[
                    styles.title,
                    {
                      transform: [{ scale: pulseAnim }]
                    }
                  ]}
                >
                  HeartHub
                </Animated.Text>
              </Animated.View>
              <Animated.Text 
                style={[
                  styles.subtitle,
                  {
                    opacity: fadeAnim,
                  }
                ]}
              >
                Where Hearts Connect
              </Animated.Text>
            </View>

            {/* Lottie Animation */}
            <View style={styles.animationContainer}>
              <LottieView
                source={require('../assets/anim/love.json')}
                autoPlay
                loop
                style={styles.lottieAnimation}
              />
            </View>

            {/* Main Content */}
            <View style={styles.mainContent}>
              <Text style={styles.tagline}>
                Find your soulmate and create beautiful memories together
              </Text>
              
              <View style={styles.featureContainer}>
                <View style={styles.featureItem}>
                  <View style={styles.featureIconContainer}>
                    <Text style={styles.featureIcon}>💝</Text>
                  </View>
                  <Text style={styles.featureText}>Real Connections</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.featureIconContainer}>
                    <Text style={styles.featureIcon}>✨</Text>
                  </View>
                  <Text style={styles.featureText}>Perfect Matches</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.featureIconContainer}>
                    <Text style={styles.featureIcon}>🔒</Text>
                  </View>
                  <Text style={styles.featureText}>Safe & Secure</Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.primaryButton}
                activeOpacity={0.85}
                onPress={() => router.push('/(auth)/create-account')}
              >
                <LinearGradient
                  colors={['#FF0066', '#FF1A75']}
                  style={styles.primaryButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.primaryButtonText}>Get Started</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.secondaryButton}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryButtonText}>Sign In</Text>
              </TouchableOpacity>

              <Text style={styles.termsText}>
                By signing up, you agree to our Terms & Privacy Policy
              </Text>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE5F0',
  },
  gradientBackground: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  decorativeCircle1: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#FF006620',
    top: -width * 0.27,
    right: -width * 0.27,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: width * 0.53,
    height: width * 0.53,
    borderRadius: width * 0.265,
    backgroundColor: '#FF1A7520',
    bottom: height * 0.18,
    left: -width * 0.21,
  },
  content: {
    flex: 1,
    paddingHorizontal: width * 0.064,
    paddingTop: height * 0.074,
    paddingBottom: height * 0.049,
    minHeight: height,
  },
  headerSection: {
    alignItems: 'center',
    paddingTop: height * 0.025,
    marginBottom: height * 0.018,
  },
  logoContainer: {
    width: isSmallScreen ? 100 : isMediumScreen ? 115 : 130,
    height: isSmallScreen ? 100 : isMediumScreen ? 115 : 130,
    borderRadius: isSmallScreen ? 50 : isMediumScreen ? 57.5 : 65,
    backgroundColor: '#FF0066',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.025,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: isSmallScreen ? 32 : isMediumScreen ? 38 : 44,
    fontWeight: '900',
    color: '#FF0066',
    marginBottom: height * 0.007,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: isSmallScreen ? 13 : isMediumScreen ? 14 : 16,
    color: '#FF1A75',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  animationContainer: {
    width: '100%',
    height: isSmallScreen ? 120 : isMediumScreen ? 140 : 160,
    marginBottom: height * 0.012,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottieAnimation: {
    width: width * 0.65,
    height: isSmallScreen ? 120 : isMediumScreen ? 140 : 160,
  },
  mainContent: {
    alignItems: 'center',
    paddingHorizontal: width * 0.027,
    flex: 1,
    justifyContent: 'center',
  },
  tagline: {
    fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 17,
    color: '#555555',
    textAlign: 'center',
    lineHeight: isSmallScreen ? 20 : isMediumScreen ? 23 : 26,
    marginBottom: height * 0.031,
    fontWeight: '500',
    paddingHorizontal: width * 0.04,
  },
  featureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: width * 0.013,
  },
  featureItem: {
    alignItems: 'center',
    flex: 1,
  },
  featureIconContainer: {
    width: isSmallScreen ? 48 : isMediumScreen ? 52 : 56,
    height: isSmallScreen ? 48 : isMediumScreen ? 52 : 56,
    borderRadius: isSmallScreen ? 24 : isMediumScreen ? 26 : 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.012,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  featureIcon: {
    fontSize: isSmallScreen ? 24 : isMediumScreen ? 26 : 28,
  },
  featureText: {
    fontSize: isSmallScreen ? 10 : isMediumScreen ? 11 : 12,
    color: '#333333',
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    paddingTop: height * 0.012,
  },
  primaryButton: {
    borderRadius: 28,
    marginBottom: height * 0.017,
    shadowColor: '#FF0066',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: isSmallScreen ? 14 : isMediumScreen ? 16 : 18,
    paddingHorizontal: width * 0.053,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 16 : isMediumScreen ? 17 : 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: isSmallScreen ? 13 : isMediumScreen ? 14 : 16,
    paddingHorizontal: width * 0.053,
    marginBottom: height * 0.022,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButtonText: {
    color: '#FF0066',
    fontSize: isSmallScreen ? 14 : isMediumScreen ? 15 : 16,
    fontWeight: '700',
  },
  termsText: {
    color: '#888888',
    fontSize: isSmallScreen ? 9 : isMediumScreen ? 10 : 11,
    textAlign: 'center',
    paddingHorizontal: width * 0.053,
    lineHeight: isSmallScreen ? 13 : isMediumScreen ? 14 : 16,
  },
});
