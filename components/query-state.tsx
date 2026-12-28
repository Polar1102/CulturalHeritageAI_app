import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { HeritagePressable } from "@/components/heritage-recognition-ui";
import { mobileTheme as ui } from "@/constants/mobile-theme";

type QueryStateProps = {
  compact?: boolean;
  message: string;
  onRetry?: () => void;
  state: "empty" | "error" | "loading";
};

const ICONS = {
  empty: "file-tray-outline",
  error: "cloud-offline-outline",
} as const;

export function QueryState({ compact = false, message, onRetry, state }: QueryStateProps) {
  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {state === "loading" ? (
        <ActivityIndicator color="#EBCB8A" size="small" />
      ) : (
        <Ionicons color={state === "error" ? "#C98875" : "#716B62"} name={ICONS[state]} size={32} />
      )}
      <Text accessibilityLiveRegion="polite" style={[styles.message, state === "error" && styles.errorMessage]}>{message}</Text>
      {state === "error" && onRetry ? (
        <HeritagePressable onPress={onRetry} style={styles.retryButton}>
          <Ionicons color="#17130D" name="refresh" size={15} />
          <Text style={styles.retryText}>重新加载</Text>
        </HeritagePressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", minHeight: 260, paddingHorizontal: 28 },
  containerCompact: { minHeight: 120 },
  errorMessage: { color: "#B89588" },
  message: { color: ui.color.muted, fontSize: ui.size.caption, lineHeight: 21, marginTop: 12, textAlign: "center" },
  retryButton: { alignItems: "center", backgroundColor: ui.color.accent, borderRadius: ui.radius.control, flexDirection: "row", gap: 6, minHeight: ui.size.touch, justifyContent: "center", marginTop: 16, paddingHorizontal: 16 },
  retryText: { color: ui.color.ink, fontSize: ui.size.caption, fontWeight: "700" },
});
