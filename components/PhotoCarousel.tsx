import React, { useState, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  PanResponder,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface PhotoCarouselProps {
  photos: string[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export default function PhotoCarousel({
  photos,
  currentIndex,
  onIndexChange,
}: PhotoCarouselProps) {
  const [translateX] = useState(new Animated.Value(0));
  const scrollViewRef = useRef<any>(null);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      if (Math.abs(gesture.dx) > Math.abs(gesture.dy)) {
        translateX.setValue(gesture.dx);
      }
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > 50 && currentIndex > 0) {
        // Swipe right - previous photo
        goToPrevious();
      } else if (gesture.dx < -50 && currentIndex < photos.length - 1) {
        // Swipe left - next photo
        goToNext();
      } else {
        // Reset position
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  const goToNext = () => {
    if (currentIndex < photos.length - 1) {
      const nextIndex = currentIndex + 1;
      onIndexChange(nextIndex);
      animateToIndex(nextIndex);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      onIndexChange(prevIndex);
      animateToIndex(prevIndex);
    }
  };

  const animateToIndex = (index: number) => {
    Animated.timing(translateX, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const handleTapLeft = () => {
    goToPrevious();
  };

  const handleTapRight = () => {
    goToNext();
  };

  if (!photos || photos.length === 0) {
    return (
      <View style={styles.container}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.photo}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Photo Indicators */}
      <View style={styles.indicators}>
        {photos.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              index === currentIndex && styles.indicatorActive,
            ]}
          />
        ))}
      </View>

      {/* Photos */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.photoContainer,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <Image
          source={{
            uri: photos[currentIndex] || 'https://via.placeholder.com/400',
          }}
          style={styles.photo}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Tap Areas for Navigation */}
      <View style={styles.tapAreas}>
        <TouchableOpacity
          style={styles.tapLeft}
          onPress={handleTapLeft}
          activeOpacity={1}
        />
        <TouchableOpacity
          style={styles.tapRight}
          onPress={handleTapRight}
          activeOpacity={1}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: height * 0.5,
    backgroundColor: '#000',
    position: 'relative',
  },
  photoContainer: {
    flex: 1,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  indicators: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    zIndex: 10,
    paddingHorizontal: 10,
  },
  indicator: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  indicatorActive: {
    backgroundColor: '#fff',
  },
  tapAreas: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    zIndex: 5,
  },
  tapLeft: {
    flex: 1,
  },
  tapRight: {
    flex: 1,
  },
});
