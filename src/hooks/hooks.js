// import { useEffect, useRef, useState } from "react";
// import { Platform } from "react-native";
// import * as Device from "expo-device";
// import * as Notifications from "expo-notifications";
// import Constants from "expo-constants";

// /* =========================
//    Notification Handler
// ========================= */
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: false,
//     shouldSetBadge: false,
//   }),
// });

// /* =========================
//    Hook
// ========================= */
// export function usePushNotifications() {
//   const [expoPushToken, setExpoPushToken] =
//     useState<Notifications.ExpoPushToken | null>(null);

//   const [notification, setNotification] =
//     useState<Notifications.Notification | null>(null);

//   const notificationListener = useRef<Notifications.Subscription | null>(null);
//   const responseListener = useRef<Notifications.Subscription | null>(null);

//   useEffect(() => {
//     // Register + get token
//     registerForPushNotificationsAsync().then((token) => {
//       console.log("🔥 PUSH TOKEN RESULT:", token);
//       setExpoPushToken(token);
//     });

//     // Foreground notifications
//     notificationListener.current =
//       Notifications.addNotificationReceivedListener((notification) => {
//         console.log("📩 Notification received:", notification);
//         setNotification(notification);
//       });

//     // Notification tap
//     responseListener.current =
//       Notifications.addNotificationResponseReceivedListener((response) => {
//         console.log("👉 Notification tapped:", response);
//       });

//     // ✅ CORRECT CLEANUP (SDK 53+)
//     return () => {
//       notificationListener.current?.remove();
//       responseListener.current?.remove();
//     };
//   }, []);

//   return {
//     expoPushToken,
//     notification,
//   };
// }

// /* =========================
//    Register Function
// ========================= */
// async function registerForPushNotificationsAsync() {
//   // -----------------------
//   // DEV MODE (Simulator)
//   // -----------------------
//   if (!Device.isDevice) {
//     console.warn("⚠️ Simulator detected — using MOCK push token");

//     return {
//       type: "expo",
//       data: "ExponentPushToken[SIMULATOR_MOCK_TOKEN]",
//     } as Notifications.ExpoPushToken;
//   }

//   // -----------------------
//   // Permissions
//   // -----------------------
//   const { status: existingStatus } =
//     await Notifications.getPermissionsAsync();

//   let finalStatus = existingStatus;

//   if (existingStatus !== "granted") {
//     const { status } =
//       await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== "granted") {
//     alert("❌ Notification permission not granted");
//     return null;
//   }

//   // -----------------------
//   // Get Expo Push Token
//   // -----------------------
//   const token = await Notifications.getExpoPushTokenAsync({
//     projectId:
//       Constants.expoConfig?.extra?.eas?.projectId ??
//       Constants.easConfig?.projectId,
//   });

//   console.log("✅ REAL TOKEN GENERATED:", token);

//   // -----------------------
//   // Android Channel
//   // -----------------------
//   if (Platform.OS === "android") {
//     await Notifications.setNotificationChannelAsync("default", {
//       name: "default",
//       importance: Notifications.AndroidImportance.MAX,
//       vibrationPattern: [0, 250, 250, 250],
//       lightColor: "#FF231F7C",
//     });
//   }

//   return token;
// }





import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";

/* =========================
   Notification Handler
========================= */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/* =========================
   Hook
========================= */
export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState(null);
  const [notification, setNotification] = useState(null);

  const notificationListener = useRef(null);
  const responseListener = useRef(null);

  useEffect(() => {
    // Register + get token
    registerForPushNotificationsAsync().then((token) => {
      console.log("🔥 PUSH TOKEN RESULT:", token);
      setExpoPushToken(token);
    });

    // Foreground notification listener
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("📩 Notification received:", notification);
        setNotification(notification);
      });

    // Notification tap listener
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("👉 Notification tapped:", response);
      });

    // Cleanup
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
}

/* =========================
   Register Function
========================= */
async function registerForPushNotificationsAsync() {
  // -----------------------
  // Simulator / Emulator
  // -----------------------
  if (!Device.isDevice) {
    console.warn("⚠️ Simulator detected — using MOCK push token");

    return {
      type: "expo",
      data: "ExponentPushToken[SIMULATOR_MOCK_TOKEN]",
    };
  }

  // -----------------------
  // Permissions
  // -----------------------
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } =
      await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    alert("❌ Notification permission not granted");
    return null;
  }

  // -----------------------
  // Get Expo Push Token
  // -----------------------
  const token = await Notifications.getExpoPushTokenAsync({
    projectId:
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId,
  });

  console.log("✅ REAL TOKEN GENERATED:", token);

  // -----------------------
  // Android Notification Channel
  // -----------------------
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}

