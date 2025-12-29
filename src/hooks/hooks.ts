// import { useEffect, useRef, useState } from "react";
// import Constants from "expo-constants";

// type NotificationsModule = typeof import("expo-notifications");
// type ExpoPushToken = NotificationsModule["ExpoPushToken"];
// type Notification = NotificationsModule["Notification"];
// type Subscription = NotificationsModule["Subscription"];

// export function usePushNotifications() {
//   const [expoPushToken, setExpoPushToken] =
//     useState<ExpoPushToken | null>(null);
//   const [notification, setNotification] = useState<Notification | null>(null);

//   const notificationListener = useRef<Subscription | null>(null);
//   const responseListener = useRef<Subscription | null>(null);
//   const notificationsModule = useRef<NotificationsModule | null>(null);

//   useEffect(() => {
//     let isActive = true;

//     async function registerForPushNotifications() {
//       if (Constants.appOwnership === "expo") {
//         console.log(
//           "⚠️ Push notifications are disabled in Expo Go (SDK 53+)."
//         );
//         return;
//       }

//       const Notifications = await import("expo-notifications");
//       const Device = await import("expo-device");
//       if (!isActive) return;

//       notificationsModule.current = Notifications;

//       // 🔐 Notification handler
//       Notifications.setNotificationHandler({
//         handleNotification: async () => ({
//           shouldShowAlert: true,
//           shouldPlaySound: false,
//           shouldSetBadge: false,
//         }),
//       });

//       if (!Device.isDevice) {
//         console.log("⚠️ Must use physical device for push notifications");
//         return;
//       }

//       const { status: existingStatus } =
//         await Notifications.getPermissionsAsync();
//       let finalStatus = existingStatus;

//       if (existingStatus !== "granted") {
//         const { status } = await Notifications.requestPermissionsAsync();
//         finalStatus = status;
//       }

//       if (finalStatus !== "granted") {
//         console.log("❌ Notification permission not granted");
//         return;
//       }

//       const token = await Notifications.getExpoPushTokenAsync();
//       if (isActive) setExpoPushToken(token);

//       notificationListener.current =
//         Notifications.addNotificationReceivedListener((notification) => {
//           if (isActive) setNotification(notification);
//         });

//       responseListener.current =
//         Notifications.addNotificationResponseReceivedListener((response) => {
//           console.log("🔔 Notification tapped:", response);
//         });
//     }

//     registerForPushNotifications();

//     return () => {
//       isActive = false;
//       const Notifications = notificationsModule.current;
//       if (Notifications && notificationListener.current) {
//         Notifications.removeNotificationSubscription(
//           notificationListener.current
//         );
//       }
//       if (Notifications && responseListener.current) {
//         Notifications.removeNotificationSubscription(responseListener.current);
//       }
//     };
//   }, []);

//   return {
//     expoPushToken,
//     notification,
//   };
// }






import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] =
    useState<Notifications.Notification | null>(null);

  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    // 🔔 Notification handler (foreground)
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    async function registerForPushNotifications() {
      // ❌ Expo Go me push kaam nahi karega (SDK 53+)
      if (Constants.appOwnership === "expo") {
        console.log("⚠️ Push notifications Expo Go me disabled hain");
        return;
      }

      if (!Device.isDevice) {
        console.log("⚠️ Physical device required for push notifications");
        return;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("❌ Notification permission denied");
        return;
      }

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }

      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId;
      if (!projectId) {
        console.log("❌ EAS projectId missing for push token");
        return;
      }
      const token = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      console.log("🔥 Expo Push Token:", token.data);
      setExpoPushToken(token.data);

      // 📩 Foreground notification listener
      notificationListener.current =
        Notifications.addNotificationReceivedListener((notification) => {
          setNotification(notification);
        });

      // 👉 Notification tap listener
      responseListener.current =
        Notifications.addNotificationResponseReceivedListener((response) => {
          console.log("👉 Notification clicked:", response);
        });
    }

    registerForPushNotifications();

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
}
