import { Stack } from "expo-router";
import { Text, TextInput } from "react-native";

import { AuthProvider, useAuth } from "@/components/auth-context";
import { FavoritesProvider } from "@/components/favorites-context";
import { FeedbackProvider } from "@/components/feedback-context";

type ScalableTextComponent = {
  defaultProps?: {
    allowFontScaling?: boolean;
    maxFontSizeMultiplier?: number;
  };
};

const textDefaults = Text as unknown as ScalableTextComponent;
const textInputDefaults = TextInput as unknown as ScalableTextComponent;

textDefaults.defaultProps = {
  ...textDefaults.defaultProps,
  allowFontScaling: false,
  maxFontSizeMultiplier: 1,
};

textInputDefaults.defaultProps = {
  ...textInputDefaults.defaultProps,
  allowFontScaling: false,
  maxFontSizeMultiplier: 1,
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthenticatedStack />
    </AuthProvider>
  );
}

function AuthenticatedStack() {
  const { isAuthenticated, isExpert, isReady } = useAuth();

  if (!isReady) return null;

  return (
      <FavoritesProvider>
        <FeedbackProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="create" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="knowledge-explore" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="recognition-camera" options={{ animation: "fade" }} />
            <Stack.Screen name="recognition-confirm" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="recognition-analysis" options={{ animation: "fade" }} />
            <Stack.Screen name="recognition-result" options={{ animation: "fade" }} />
            <Stack.Screen name="work-detail" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="knowledge-graph" options={{ animation: "slide_from_right" }} />

            <Stack.Protected guard={!isAuthenticated}>
              <Stack.Screen name="login" options={{ animation: "fade" }} />
              <Stack.Screen name="register" options={{ animation: "slide_from_right" }} />
            </Stack.Protected>

            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="recognition-history" options={{ animation: "slide_from_bottom" }} />
              <Stack.Screen name="favorites" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="profile" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="profile-settings" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="my-works" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="publish-work" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="feedback-history" options={{ animation: "slide_from_right" }} />

              <Stack.Protected guard={isExpert}>
                <Stack.Screen name="knowledge-entry-editor" options={{ animation: "slide_from_right" }} />
              </Stack.Protected>
            </Stack.Protected>
          </Stack>
        </FeedbackProvider>
      </FavoritesProvider>
  );
}
