import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface NotificationBannerData {
  id: string;
  title: string;
  message: string;
  type?: 'like' | 'info' | 'warning' | 'visit' | 'match' | 'premium';
  avatar?: string;
  duration?: number;
}

interface NotificationBannerProps {
  notification: NotificationBannerData | null;
  onHide: () => void;
}

const TYPE_COLORS: Record<string, { from: string; to: string }> = {
  like: { from: '#FF6B9D', to: '#C06C84' },
  info: { from: '#6366F1', to: '#8B5CF6' },
  warning: { from: '#F97316', to: '#FB923C' },
  visit: { from: '#22C55E', to: '#4ADE80' },
  match: { from: '#F43F5E', to: '#FB7185' },
  premium: { from: '#F59E0B', to: '#FBBF24' },
};

export default function InAppNotificationBanner({ notification, onHide }: NotificationBannerProps) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-150)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [isVisible, setIsVisible] = useState(false);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!notification) {
      return;
    }

    setIsVisible(true);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();

    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }

    hideTimerRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -150,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsVisible(false);
        onHide();
      });
    }, notification.duration ?? 4000);

    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [notification, onHide, opacity, translateY]);

  if (!notification || !isVisible) {
    return null;
  }

  const palette = TYPE_COLORS[notification.type || 'info'] ?? TYPE_COLORS.info;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 12,
          transform: [{ translateY }],
          opacity,
        },
      ]}
      pointerEvents="box-none"
    >
      <LinearGradient colors={[palette.from, palette.to]} style={styles.banner}>
        <View style={styles.bannerContent}>
          {notification.avatar ? (
            <Image source={{ uri: notification.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.placeholderIcon}>
              <Text style={styles.placeholderText}>💖</Text>
            </View>
          )}
          <View style={styles.textWrapper}>
            <Text style={styles.title} numberOfLines={1}>
              {notification.title}
            </Text>
            <Text style={styles.message} numberOfLines={2}>
              {notification.message}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => {
            if (hideTimerRef.current) {
              clearTimeout(hideTimerRef.current);
            }
            Animated.parallel([
              Animated.timing(translateY, {
                toValue: -150,
                duration: 200,
                useNativeDriver: true,
              }),
              Animated.timing(opacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
              }),
            ]).start(() => {
              setIsVisible(false);
              onHide();
            });
          }}
          style={styles.dismissButton}
          activeOpacity={0.7}
        >
          <Text style={styles.dismissText}>Dismiss</Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: 16,
  },
  banner: {
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  placeholderIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  textWrapper: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  message: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 2,
  },
  dismissButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dismissText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
