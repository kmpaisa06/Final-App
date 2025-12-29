import { useEffect } from "react";
import { Stack } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import SocketProvider from "../contexts/SocketContext";
import { FilterProvider } from "../contexts/FilterContext";
import { InAppNotificationProvider } from "../contexts/InAppNotificationContext";
import { usePushNotifications } from "../src/hooks/hooks";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "https://hearthub-dating-app-1.onrender.com";

function PushTokenRegistrar() {
  const { expoPushToken, notification } = usePushNotifications();

  useEffect(() => {
    if (!expoPushToken) return;

    const sendPushToken = async () => {
      const authToken = await AsyncStorage.getItem("userToken");
      if (!authToken) {
        console.log("⚠️ No auth token, skipping push token save");
        return;
      }

      const lastSent = await AsyncStorage.getItem("lastPushTokenSent");
      if (lastSent === expoPushToken) return;

      console.log("📤 Sending push token:", expoPushToken);

      try {
        await axios.post(
          `${API_URL}/api/notifications/save-token`,
          { expoPushToken },
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );
        await AsyncStorage.setItem("lastPushTokenSent", expoPushToken);
        console.log("✅ Push token saved");
      } catch (err: any) {
        console.log("❌ Push token error:", err?.response?.data || err?.message);
      }
    };

    sendPushToken();
  }, [expoPushToken]);

  useEffect(() => {
    if (notification) {
      console.log("📩 Notification received:", notification);
    }
  }, [notification]);

  return null;
}

export default function RootLayout() {
  return (
    <SocketProvider>
      <PushTokenRegistrar />
      <InAppNotificationProvider>
        <FilterProvider>
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          />
        </FilterProvider>
      </InAppNotificationProvider>
    </SocketProvider>
  );
}
