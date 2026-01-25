import { useAuth } from "@clerk/clerk-expo";
import { Stack } from "expo-router";
import React from "react";
import { ActivityIndicator } from "react-native";

export default function AppLayout() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return <ActivityIndicator size={"large"} color={"#2563eb"} className="flex-1 items-center justify-center" />;
  }
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn!}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="modals/exercise-detail"
          options={{
            presentation:  'modal',
            gestureEnabled: true,
            animation: "slide_from_bottom",
            animationTypeForReplace: "push",
            headerShown: false,
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}
