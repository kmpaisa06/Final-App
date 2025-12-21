import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hearthub-dating-app-1.onrender.com';

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: Set<string>;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  onlineUsers: new Set(),
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

interface SocketProviderProps {
  children: ReactNode;
}

export default function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const initSocket = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        
        if (!token) {
          console.log('⚠️ No token found, skipping socket connection');
          return;
        }

        console.log('🔌 Connecting to socket server:', API_URL);
        console.log('🎫 Using token:', token.substring(0, 20) + '...');

        const socketInstance = io(API_URL, {
          auth: { token },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        socketInstance.on('connect', () => {
          console.log('✅ Socket connected successfully!', socketInstance.id);
          setIsConnected(true);
          
          // Test: Listen for any message events at global level for debugging
          console.log('🎯 Setting up global message listeners for debugging...');
        });

        socketInstance.on('connect_error', (error: any) => {
          console.error('❌ Socket connection error:', error.message);
          setIsConnected(false);
        });

        socketInstance.on('disconnect', (reason: any) => {
          console.log('🔌 Socket disconnected:', reason);
          setIsConnected(false);
        });

        // Get initial list of online users when connecting
        socketInstance.on('users:online:list', ({ users }: { users: string[] }) => {
          console.log('📋 Received online users list:', users);
          setOnlineUsers(new Set(users));
        });

        // Listen for online/offline events
        socketInstance.on('user:online', ({ userId }: { userId: string }) => {
          console.log('🟢 User came online:', userId);
          setOnlineUsers((prev) => new Set([...prev, userId]));
        });

        socketInstance.on('user:offline', ({ userId }: { userId: string }) => {
          console.log('🔴 User went offline:', userId);
          setOnlineUsers((prev) => {
            const next = new Set(prev);
            next.delete(userId);
            return next;
          });
        });

        // Global message listeners for debugging - log all message events
        socketInstance.onAny((eventName, ...args) => {
          if (eventName.toLowerCase().includes('message')) {
            console.log('📬 Global message event received:', eventName, JSON.stringify(args, null, 2));
          }
        });

        setSocket(socketInstance);

        return () => {
          console.log('🔌 Disconnecting socket...');
          socketInstance.disconnect();
        };
      } catch (error) {
        console.error('❌ Error initializing socket:', error);
      }
    };

    initSocket();
  }, []);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}
