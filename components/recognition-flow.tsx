import { Image, type ImageSourcePropType, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { mobileTheme as ui } from "@/constants/mobile-theme";

const steps = ["选图", "确认", "识读", "结果"] as const;

export function RecognitionFlowSteps({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <View accessibilityLabel={`识读流程，第 ${current + 1} 步，共 4 步，${steps[current]}`} style={styles.steps}>
      {steps.map((label, index) => (
        <View key={label} style={styles.step}>
          <View style={[styles.track, index <= current && styles.trackActive]} />
          <Text style={[styles.label, index === current && styles.labelCurrent]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

export function RecognitionPhoto({ source }: { source: ImageSourcePropType }) {
  const { height } = useWindowDimensions();
  return (
    <View style={[styles.photo, { height: Math.max(132, Math.min(264, Math.round(height * 0.29))) }]}>
      <Image accessibilityLabel="本次识读的照片" resizeMode="contain" source={source} style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: "row", gap: 8, paddingBottom: 12, paddingHorizontal: ui.space.gutter },
  step: { flex: 1, minWidth: 0 },
  track: { height: 2, borderRadius: 1, backgroundColor: ui.color.border },
  trackActive: { backgroundColor: ui.color.accent },
  label: { color: ui.color.muted, fontSize: ui.size.caption, marginTop: 6, textAlign: "center" },
  labelCurrent: { color: ui.color.accent, fontWeight: "700" },
  photo: { backgroundColor: ui.color.surface, borderColor: ui.color.border, borderRadius: ui.radius.card, borderWidth: 1, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
});
