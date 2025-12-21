import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

interface MatchModalProps {
  visible: boolean;
  matchData: any;
  onClose: () => void;
  onSendMessage: () => void;
}

export default function MatchModal({
  visible,
  matchData,
  onClose,
  onSendMessage,
}: MatchModalProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  if (!matchData) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Background Animation */}
        <View style={styles.animationContainer}>
          <LottieView
            source={require('../assets/anim/love2.json')}
            autoPlay
            loop
            style={styles.lottieAnimation}
          />
        </View>

        {/* Match Content */}
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={['#FF6B9D', '#C06C84']}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={30} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.title}>It's a Match! 🎉</Text>
            <Text style={styles.subtitle}>
              You and {matchData.matchedWith?.name || matchData.name || 'this person'} liked each other!
            </Text>

            {/* Profile Photos */}
            <View style={styles.photosContainer}>
              <View style={styles.photoWrapper}>
                <Image
                  source={{
                    uri: matchData.myPhoto || matchData.matchedWith?.myPhoto || 'https://via.placeholder.com/120',
                  }}
                  style={styles.photo}
                />
              </View>

              <View style={styles.heartIcon}>
                <LinearGradient
                  colors={['#FF6B9D', '#C06C84']}
                  style={styles.heartGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="heart" size={40} color="#fff" />
                </LinearGradient>
              </View>

              <View style={styles.photoWrapper}>
                <Image
                  source={{
                    uri: matchData.matchedWith?.photos?.[0] || matchData.matchPhoto || 'https://via.placeholder.com/120',
                  }}
                  style={styles.photo}
                />
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonsContainer}>
              <TouchableOpacity
                style={styles.sendMessageButton}
                onPress={onSendMessage}
              >
                <LinearGradient
                  colors={['#4FACFE', '#00F2FE']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="chatbubbles" size={24} color="#fff" />
                  <Text style={styles.buttonText}>Send Message</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.keepSwipingButton} onPress={onClose}>
                <Text style={styles.keepSwipingText}>Keep Swiping</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  animationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieAnimation: {
    width: width,
    height: height,
  },
  container: {
    width: width - 40,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  gradient: {
    padding: 30,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  photosContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 20,
  },
  photoWrapper: {
    borderRadius: 75,
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  photo: {
    width: 120,
    height: 120,
  },
  heartIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  heartGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonsContainer: {
    width: '100%',
    gap: 15,
  },
  sendMessageButton: {
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  keepSwipingButton: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  keepSwipingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
