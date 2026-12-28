import Ionicons from "@expo/vector-icons/Ionicons";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Tabs } from "expo-router";
import { BlurView } from "expo-blur";
import type { ComponentProps } from "react";
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = ComponentProps<typeof Ionicons>["name"];
type NavigationTab = "index" | "plaza" | "recognition";

const GOLD = "#D5A653";
const GOLD_LIGHT = "#F3D28F";
const INACTIVE = "#85878D";

const TAB_LABELS: Record<NavigationTab, string> = {
  index: "首页",
  recognition: "识读",
  plaza: "广场",
};

const TAB_ICONS: Record<NavigationTab, { active: IconName; inactive: IconName }> = {
  index: { active: "home", inactive: "home-outline" },
  recognition: { active: "scan", inactive: "scan-outline" },
  plaza: { active: "planet", inactive: "planet-outline" },
};

type TabBarButtonProps = BottomTabBarButtonProps & { primary?: boolean };

function TabBarButton({
  children,
  style,
  accessibilityState,
  onPress,
  onLongPress,
  primary = false,
  href: _href,
  ref: _ref,
  ...rest
}: TabBarButtonProps) {
  const isFocused = accessibilityState?.selected ?? false;
  const pressScale = useRef(new Animated.Value(1)).current;
  const focusProgress = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(focusProgress, {
      toValue: isFocused ? 1 : 0,
      speed: 17,
      bounciness: primary ? 11 : 7,
      useNativeDriver: true,
    }).start();
  }, [focusProgress, isFocused, primary]);

  const animatePress = (toValue: number) => {
    Animated.spring(pressScale, {
      toValue,
      speed: 30,
      bounciness: 9,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      {...rest}
      accessibilityState={accessibilityState}
      onLongPress={onLongPress}
      onPress={onPress as PressableProps["onPress"]}
      onPressIn={() => animatePress(primary ? 0.88 : 0.91)}
      onPressOut={() => animatePress(1)}
      style={[
        style,
        styles.tabButton,
        primary && styles.primaryTabButton,
      ]}
    >
      <Animated.View
        style={[
          styles.tabButtonContent,
          primary && styles.primaryTabContent,
          {
            opacity: primary ? 1 : focusProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.76, 1],
            }),
            transform: [
              { scale: pressScale },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => {
        const routeName = route.name as NavigationTab;
        const isPrimary = route.name === "recognition";
        const icon = TAB_ICONS[routeName] ?? TAB_ICONS.index;

        return {
          headerShown: false,
          tabBarActiveTintColor: GOLD_LIGHT,
          tabBarInactiveTintColor: INACTIVE,
          tabBarAccessibilityLabel: TAB_LABELS[routeName],
          tabBarButton: (props) => <TabBarButton {...props} primary={isPrimary} />,
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ color, focused }) => {
            if (isPrimary) {
              return (
                <View style={[styles.recognitionButton, focused && styles.recognitionButtonFocused]}>
                  <Ionicons color={focused ? GOLD_LIGHT : GOLD} name={icon.active} size={25} />
                  <Text style={[styles.recognitionLabel, focused && styles.recognitionLabelFocused]}>
                    识读
                  </Text>
                </View>
              );
            }

            return (
              <Ionicons
                color={color}
                name={focused ? icon.active : icon.inactive}
                size={focused ? 24 : 23}
              />
            );
          },
          tabBarItemStyle: styles.tabBarItem,
          tabBarLabel: isPrimary ? () => null : undefined,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarBackground: () => (
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.barGlass]}>
              <BlurView tint="dark" intensity={48} style={StyleSheet.absoluteFill} />
            </View>
          ),
          tabBarStyle: [styles.tabBar, { bottom: Math.max(10, bottom + 6) }],
          title: TAB_LABELS[routeName] ?? route.name,
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="recognition" />
      <Tabs.Screen name="plaza" />
      <Tabs.Screen name="ai" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barGlass: { backgroundColor: "rgba(17,16,14,0.76)", borderRadius: 38, overflow: "hidden" },
  primaryTabButton: {
    overflow: "visible",
  },
  primaryTabContent: {
    minHeight: 56,
    minWidth: 56,
  },
  recognitionButton: {
    alignItems: "center",
    backgroundColor: "#242017",
    borderColor: "rgba(213,166,83,0.68)",
    borderRadius: 28,
    borderWidth: 1.5,
    height: 56,
    justifyContent: "center",
    shadowColor: GOLD,
    shadowOffset: { height: 7, width: 0 },
    shadowOpacity: 0.23,
    shadowRadius: 13,
    width: 56,
  },
  recognitionButtonFocused: {
    backgroundColor: "#1A1711",
    borderColor: GOLD_LIGHT,
    borderWidth: 2,
    shadowOpacity: 0.44,
  },
  recognitionLabel: {
    color: GOLD,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    marginTop: 2,
  },
  recognitionLabelFocused: {
    color: GOLD_LIGHT,
  },
  tabBar: {
    backgroundColor: "transparent",
    borderColor: "rgba(235,203,138,0.27)",
    borderRadius: 38,
    borderWidth: 1,
    elevation: 28,
    left: 26,
    overflow: "visible",
    height: 66,
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 4,
    position: "absolute",
    right: 26,
    shadowColor: "#000000",
    shadowOffset: { height: -8, width: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 20,
  },
  tabBarItem: {
    borderRadius: 22,
    height: 56,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0,
    marginTop: 1,
  },
  tabButton: {
    alignItems: "center",
    borderRadius: 22,
    flex: 1,
    justifyContent: "center",
    overflow: "visible",
  },
  tabButtonContent: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 51,
    minWidth: 70,
  },
});
