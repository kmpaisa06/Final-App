import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    PanResponder,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width, height } = Dimensions.get('window');
const SWIPE_THRESHOLD = 60; // Even easier swipe threshold
const SWIPE_VELOCITY_THRESHOLD = 0.3; // Velocity threshold for quick swipes

interface ProfileCardProps {
  profile: any;
  isTop: boolean;
  onLike: () => void;
  onDislike: () => void;
  onSuperLike: () => void;
}

export default function ProfileCard({
  profile,
  isTop,
  onLike,
  onDislike,
  onSuperLike,
}: ProfileCardProps) {
  const position = new Animated.ValueXY();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const photos = profile.photos || [];
  const totalPhotos = photos.length;

  const nextPhoto = () => {
    if (currentPhotoIndex < totalPhotos - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
    }
  };

  const prevPhoto = () => {
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
    }
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => {
      console.log('👆 Pan gesture started on', profile?.name || 'Unknown profile');
      return isTop; // Only respond to gestures on top card
    },
    onPanResponderMove: (_, gesture) => {
      if (isTop) {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      }
    },
    onPanResponderRelease: (_, gesture) => {
      console.log('📱 Pan gesture released:', { 
        dx: gesture.dx, 
        dy: gesture.dy, 
        vx: gesture.vx, 
        vy: gesture.vy,
        threshold: SWIPE_THRESHOLD,
        isTop 
      });
      
      if (!isTop) return; // Only process gestures on top card
      
      // Check velocity for quick swipes OR distance for slower swipes
      const isQuickRightSwipe = gesture.vx > SWIPE_VELOCITY_THRESHOLD;
      const isQuickLeftSwipe = gesture.vx < -SWIPE_VELOCITY_THRESHOLD;
      const isQuickUpSwipe = gesture.vy < -SWIPE_VELOCITY_THRESHOLD;
      
      if (gesture.dx > SWIPE_THRESHOLD || isQuickRightSwipe) {
        forceSwipe('right');
      } else if (gesture.dx < -SWIPE_THRESHOLD || isQuickLeftSwipe) {
        forceSwipe('left');
      } else if (gesture.dy < -SWIPE_THRESHOLD || isQuickUpSwipe) {
        forceSwipe('up');
      } else {
        // Only reset if gesture was too small
        resetPosition();
      }
    },
  });

  const forceSwipe = (direction: 'left' | 'right' | 'up') => {
    console.log('💥 SWIPE DETECTED!', { 
      direction, 
      profileName: profile?.name || 'Unknown',
      isTopCard: isTop 
    });
    
    const x = direction === 'right' ? width * 2 : direction === 'left' ? -width * 2 : 0;
    const y = direction === 'up' ? -height * 2 : 0;

    // Execute callback immediately and animate out decisively
    console.log('🎯 Calling callback for direction:', direction);
    if (direction === 'right') {
      onLike();
    } else if (direction === 'left') {
      onDislike();
    } else if (direction === 'up') {
      onSuperLike();
    }
    
    // No bounce back - direct exit
    Animated.timing(position, {
      toValue: { x, y },
      duration: 100, // Super fast exit
      useNativeDriver: false,
    }).start();
  };

  const resetPosition = () => {
    Animated.timing(position, {
      toValue: { x: 0, y: 0 },
      duration: 100, // Quick snap back instead of spring
      useNativeDriver: false,
    }).start();
  };

  const getCardStyle = () => {
    const rotate = position.x.interpolate({
      inputRange: [-width * 1.5, 0, width * 1.5],
      outputRange: ['-30deg', '0deg', '30deg'],
    });

    return {
      ...position.getLayout(),
      transform: [{ rotate }],
    };
  };

  const getLikeOpacityStyle = () => {
    return {
      opacity: position.x.interpolate({
        inputRange: [0, width / 4],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    };
  };

  const getNopeOpacityStyle = () => {
    return {
      opacity: position.x.interpolate({
        inputRange: [-width / 4, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
    };
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const calculateDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    }
    return `${Math.round(distance)}km away`;
  };

  if (!profile) return null;

  const age = profile.age || (profile.dob ? calculateAge(profile.dob) : 'N/A');
  const matchPercentage = profile.match || profile.matchPercentage || Math.floor(Math.random() * 30) + 70;

  return (
    <>
      <Animated.View
        {...(isTop ? panResponder.panHandlers : {})}
        style={[styles.card, getCardStyle(), { zIndex: isTop ? 10 : 1, opacity: isTop ? 1 : 0.9 }]}
      >
        <View style={styles.cardTouchable}>
          <Image
            source={{
              uri: photos[currentPhotoIndex] || 'https://via.placeholder.com/400',
            }}
            style={styles.cardImage}
          />

          {/* Photo Progress Bars - Instagram Story Style */}
          {totalPhotos > 1 && (
            <View style={styles.photoProgressContainer}>
              {photos.map((_: any, index: number) => (
                <View key={index} style={styles.progressBarWrapper}>
                  <View
                    style={[
                      styles.progressBar,
                      index === currentPhotoIndex && styles.progressBarActive,
                    ]}
                  />
                </View>
              ))}
            </View>
          )}

          {/* Photo Navigation - Invisible tap zones */}
          {totalPhotos > 1 && (
            <>
              {currentPhotoIndex > 0 && (
                <TouchableOpacity style={styles.leftTapZone} onPress={prevPhoto} activeOpacity={1} />
              )}
              {currentPhotoIndex < totalPhotos - 1 && (
                <TouchableOpacity style={styles.rightTapZone} onPress={nextPhoto} activeOpacity={1} />
              )}
            </>
          )}

          {/* Like/Nope Labels */}
          <Animated.View style={[styles.likeLabel, getLikeOpacityStyle()]}>
            <Text style={styles.likeLabelText}>LIKE</Text>
          </Animated.View>

          <Animated.View style={[styles.nopeLabel, getNopeOpacityStyle()]}>
            <Text style={styles.nopeLabelText}>NOPE</Text>
          </Animated.View>

          {/* Gradient Overlay */}
          <LinearGradient
            colors={['transparent', 'transparent', 'rgba(0,0,0,0.9)']}
            style={styles.gradient}
            locations={[0, 0.5, 1]}
          />

          {/* Profile Info Card - Modern Design with Education */}
          <View style={styles.cardInfo}>
            <View style={styles.profileHeader}>
              <View style={styles.nameSection}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {profile.name}
                </Text>
                <View style={styles.ageLocationRow}>
                  <Text style={styles.cardAge}>{age}</Text>
                  {profile.location && (
                    <>
                      <View style={styles.dot} />
                      <Ionicons name="location" size={14} color="rgba(255,255,255,0.9)" />
                      <Text style={styles.cardLocation} numberOfLines={1}>
                        {calculateDistance(profile.distance || 5)}
                      </Text>
                    </>
                  )}
                </View>
              </View>
              
              {matchPercentage && (
                <View style={styles.matchPill}>
                  <Text style={styles.matchText}>{matchPercentage}%</Text>
                </View>
              )}
            </View>

            {/* Education Row - NEW */}
            {profile.education && (
              <View style={styles.educationRow}>
                <Ionicons name="school-outline" size={15} color="rgba(255,255,255,0.85)" />
                <Text style={styles.cardEducation} numberOfLines={1}>
                  {profile.education}
                </Text>
              </View>
            )}

            {profile.occupation && (
              <View style={styles.occupationRow}>
                <Ionicons name="briefcase-outline" size={15} color="rgba(255,255,255,0.85)" />
                <Text style={styles.cardOccupation} numberOfLines={1}>
                  {profile.occupation}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: width - 24,
    height: height * 0.70,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  cardTouchable: {
    flex: 1,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  cardInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nameSection: {
    flex: 1,
    marginRight: 12,
  },
  cardName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  ageLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardAge: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  cardLocation: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  matchPill: {
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    elevation: 4,
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  matchText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  educationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  cardEducation: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  occupationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  cardOccupation: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  // Photo Progress Bars (Instagram Story Style)
  photoProgressContainer: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: 4,
    zIndex: 50,
  },
  progressBarWrapper: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 2,
  },
  progressBarActive: {
    backgroundColor: '#fff',
  },
  // Next Photo Button
  nextPhotoButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  infoButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  likeLabel: {
    position: 'absolute',
    top: 60,
    left: 40,
    borderWidth: 4,
    borderColor: '#00D97E',
    borderRadius: 8,
    padding: 12,
    transform: [{ rotate: '-20deg' }],
    zIndex: 100,
  },
  likeLabelText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#00D97E',
    letterSpacing: 2,
  },
  nopeLabel: {
    position: 'absolute',
    top: 60,
    right: 40,
    borderWidth: 4,
    borderColor: '#FF6B9D',
    borderRadius: 8,
    padding: 12,
    transform: [{ rotate: '20deg' }],
    zIndex: 100,
  },
  nopeLabelText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FF6B9D',
    letterSpacing: 2,
  },
  leftTapZone: {
    position: 'absolute',
    left: 0,
    top: 100,
    bottom: 100,
    width: '30%',
    zIndex: 2,
  },
  rightTapZone: {
    position: 'absolute',
    right: 0,
    top: 100,
    bottom: 100,
    width: '30%',
    zIndex: 2,
  },
});
