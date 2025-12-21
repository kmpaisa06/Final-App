import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { useSocket } from './SocketContext';
import InAppNotificationBanner, { NotificationBannerData } from '../components/InAppNotification';

export interface NotificationInput {
  title: string;
  message: string;
  type?: 'like' | 'info' | 'warning';
  avatar?: string;
  duration?: number;
}

interface InAppNotificationContextValue {
  showNotification: (notification: NotificationInput) => void;
}

const InAppNotificationContext = createContext<InAppNotificationContextValue>({
  showNotification: () => {},
});

export const useInAppNotification = () => useContext(InAppNotificationContext);

export function InAppNotificationProvider({ children }: { children: React.ReactNode }) {
  const { socket } = useSocket();
  const [queue, setQueue] = useState<NotificationBannerData[]>([]);
  const [activeNotification, setActiveNotification] = useState<NotificationBannerData | null>(null);
  const seenLikeIdsRef = React.useRef<Set<string>>(new Set());
  const pollingRef = React.useRef<NodeJS.Timeout | null>(null);
  const appStateRef = React.useRef<string>(AppState.currentState);
  const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

  const showNotification = useCallback((notification: NotificationInput) => {
    setQueue(prev => [
      ...prev,
      {
        id: `${Date.now()}-${Math.round(Math.random() * 1000)}`,
        title: notification.title,
        message: notification.message,
        type: notification.type || 'info',
        avatar: notification.avatar,
        duration: notification.duration,
      },
    ]);
  }, []);

  useEffect(() => {
    if (!activeNotification && queue.length > 0) {
      setActiveNotification(queue[0]);
      setQueue(prev => prev.slice(1));
    }
  }, [activeNotification, queue]);

  const handleHide = useCallback(() => {
    setActiveNotification(null);
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleLikeNotification = (payload: any) => {
      const likerName =
        payload?.fromName ||
        payload?.from?.name ||
        payload?.likerName ||
        payload?.senderName ||
        'Someone';
      const avatar =
        payload?.from?.photos?.[0] ||
        payload?.fromPhoto ||
        payload?.photo ||
        null;

      showNotification({
        title: 'New Like',
        message: `${likerName} liked your profile 💖`,
        type: 'like',
        avatar: avatar || undefined,
      });
    };

    const handleGenericNotification = (payload: any) => {
      showNotification({
        title: payload?.title || 'Notification',
        message: payload?.message || 'You have a new update.',
        type: payload?.type || 'info',
        avatar: payload?.avatar,
      });
    };

    const handleTestNotification = () => {
      showNotification({
        title: 'Notification Test',
        message: 'Live notifications are working!',
        type: 'info',
      });
    };

    socket.on('notification:like', handleLikeNotification);
    socket.on('notification:new', handleGenericNotification);
    socket.on('test:notification', handleTestNotification);

    return () => {
      socket.off('notification:like', handleLikeNotification);
      socket.off('notification:new', handleGenericNotification);
      socket.off('test:notification', handleTestNotification);
    };
  }, [socket, showNotification]);

  useEffect(() => {
    const decodeTokenPayload = (token: string) => {
      try {
        const base64Segment = token.split('.')[1];
        if (!base64Segment) return null;
        const decoded = globalThis.atob ? globalThis.atob(base64Segment) : '';
        return decoded ? JSON.parse(decoded) : null;
      } catch (error) {
        console.warn('Failed to decode token for notifications:', error);
        return null;
      }
    };

    const getUserIdentifiers = async () => {
      let userId = await AsyncStorage.getItem('userId');
      const token = await AsyncStorage.getItem('userToken');
      if (!userId && token) {
        const payload = decodeTokenPayload(token);
        userId = payload?.id || payload?.userId;
      }
      return { userId, token };
    };

    const fetchLikesData = async (isInitial: boolean) => {
      try {
        const { userId, token } = await getUserIdentifiers();
        if (!userId || !token) {
          return;
        }

        const response = await axios.get(`${API_URL}/api/profile/${userId}/likes-data`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const likedProfiles: any[] = response.data?.whoLikedMe || [];
        if (isInitial) {
          seenLikeIdsRef.current = new Set(
            likedProfiles
              .map(profile => profile?._id || profile?.id)
              .filter(Boolean)
          );
          return;
        }

        likedProfiles.forEach(profile => {
          const profileId = profile?._id || profile?.id;
          if (profileId && !seenLikeIdsRef.current.has(profileId)) {
            seenLikeIdsRef.current.add(profileId);
            showNotification({
              title: 'New Like',
              message: `${profile?.name || 'Someone'} liked your profile 💖`,
              type: 'like',
              avatar: profile?.photos?.[0],
            });
          }
        });
      } catch (error: any) {
        // Keep silent to avoid alert spam
        console.warn('Unable to fetch likes data for notifications:', error?.message || error);
      }
    };

    const startPolling = async () => {
      await fetchLikesData(true);
      pollingRef.current = setInterval(() => {
        if (appStateRef.current === 'active') {
          fetchLikesData(false);
        }
      }, 7000);
    };

    const stopPolling = () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };

    startPolling();

    const handleAppStateChange = (nextState: string) => {
      appStateRef.current = nextState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      stopPolling();
      subscription.remove();
    };
  }, [showNotification]);

  const value = useMemo(
    () => ({
      showNotification,
    }),
    [showNotification]
  );

  return (
    <InAppNotificationContext.Provider value={value}>
      {children}
      <InAppNotificationBanner notification={activeNotification} onHide={handleHide} />
    </InAppNotificationContext.Provider>
  );
}
