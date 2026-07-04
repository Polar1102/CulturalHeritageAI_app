import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import type { ComponentProps, ReactNode } from "react";
import { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  RECOGNITION_CATEGORIES,
  type RecognitionCategory,
} from "@/constants/recognition";

type IconName = ComponentProps<typeof Ionicons>["name"];

export const heritageColors = {
  background: "#030303",
  border: "#34312B",
  card: "#111111",
  gold: "#D6AA5B",
  goldLight: "#F0D18E",
  muted: "#817C73",
  text: "#F2ECE1",
};

const DESIGN_RATIO = 9 / 19.5;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function HeritagePressable({
  children,
  disabled = false,
  onPress,
  style,
}: {
  children: ReactNode;
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue,
      speed: 28,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => animate(0.95)}
      onPressOut={() => animate(1)}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function HeritageScreen({
  children,
  includeBottomInset = true,
}: {
  children: ReactNode;
  includeBottomInset?: boolean;
}) {
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);

  return (
    <SafeAreaView
      edges={includeBottomInset ? ["top", "bottom"] : ["top"]}
      style={styles.safe}
    >
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}>{children}</View>
    </SafeAreaView>
  );
}

export function HeritageHeader({
  onBack,
  right,
  title,
}: {
  onBack?: () => void;
  right?: ReactNode;
  title: string;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <HeritagePressable onPress={onBack} style={styles.headerButton}>
          <Ionicons color={heritageColors.text} name="chevron-back" size={25} />
        </HeritagePressable>
      ) : (
        <View style={styles.headerButton} />
      )}
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function RecognitionCategorySelector({
  compact = false,
  onChange,
  value,
}: {
  compact?: boolean;
  onChange: (value: RecognitionCategory) => void;
  value: RecognitionCategory;
}) {
  return (
    <View style={styles.categoryRow}>
      {RECOGNITION_CATEGORIES.map((category) => {
        const selected = category.id === value;
        return (
          <HeritagePressable
            key={category.id}
            onPress={() => onChange(category.id)}
            style={[
              styles.categoryButton,
              compact && styles.categoryButtonCompact,
              selected && styles.categoryButtonSelected,
            ]}
          >
            <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
              {category.id === "auto" && compact ? "自动判断" : category.label}
            </Text>
            {category.id === "auto" && selected ? (
              <Ionicons color={heritageColors.goldLight} name="sparkles" size={13} />
            ) : null}
          </HeritagePressable>
        );
      })}
    </View>
  );
}

export function RecognitionPrimaryButton({
  disabled = false,
  icon = "sparkles",
  label,
  onPress,
}: {
  disabled?: boolean;
  icon?: IconName;
  label: string;
  onPress?: () => void;
}) {
  return (
    <HeritagePressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.primaryButton, disabled && styles.primaryButtonDisabled]}
    >
      <Text style={[styles.primaryButtonText, disabled && styles.primaryButtonTextDisabled]}>
        {label}
      </Text>
      <Ionicons
        color={disabled ? "#716D65" : "#17130C"}
        name={icon}
        size={18}
      />
    </HeritagePressable>
  );
}

const styles = StyleSheet.create({
  categoryButton: {
    alignItems: "center",
    borderColor: heritageColors.border,
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 5,
    height: 45,
    justifyContent: "center",
  },
  categoryButtonCompact: { height: 43 },
  categoryButtonSelected: {
    borderColor: heritageColors.gold,
    borderWidth: 1.5,
  },
  categoryRow: { flexDirection: "row", gap: 9 },
  categoryText: { color: "#B3AEA5", fontSize: 13, fontWeight: "600" },
  categoryTextSelected: { color: heritageColors.goldLight },
  frame: { flex: 1 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 58,
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerRight: { alignItems: "center", minWidth: 40 },
  headerTitle: {
    color: heritageColors.text,
    fontFamily: "serif",
    fontSize: 21,
    letterSpacing: 3,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: heritageColors.goldLight,
    borderRadius: 28,
    flexDirection: "row",
    gap: 10,
    height: 56,
    justifyContent: "center",
  },
  primaryButtonDisabled: { backgroundColor: "#292720" },
  primaryButtonText: {
    color: "#17130C",
    fontFamily: "serif",
    fontSize: 19,
    letterSpacing: 3,
  },
  primaryButtonTextDisabled: { color: "#716D65" },
  safe: { alignItems: "center", backgroundColor: heritageColors.background, flex: 1 },
});
