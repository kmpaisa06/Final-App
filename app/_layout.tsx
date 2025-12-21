import { Stack } from "expo-router";
import SocketProvider from "../contexts/SocketContext";
import { FilterProvider } from "../contexts/FilterContext";
import { InAppNotificationProvider } from "../contexts/InAppNotificationContext";

export default function RootLayout() {
  return (
    <SocketProvider>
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
