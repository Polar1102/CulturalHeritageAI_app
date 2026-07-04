import Ionicons from "@expo/vector-icons/Ionicons";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  View,
} from "react-native";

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
      android_ripple={{ borderless: true, color: "rgba(213,166,83,0.14)" }}
      onLongPress={onLongPress}
      onPress={onPress as PressableProps["onPress"]}
      onPressIn={() => animatePress(primary ? 0.88 : 0.91)}
      onPressOut={() => animatePress(1)}
      style={({ pressed }) => [
        style,
        styles.tabButton,
        primary && styles.primaryTabButton,
        pressed && !primary && styles.tabButtonPressed,
      ]}
    >
      <Animated.View
        style={[
          styles.tabButtonContent,
          primary && styles.primaryTabContent,
          {
            opacity: focusProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.76, 1],
            }),
            transform: [
              {
                translateY: focusProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, primary ? -3 : -2],
                }),
              },
              { scale: pressScale },
            ],
          },
        ]}
      >
        {primary ? (
          <Animated.View
            style={[
              styles.primaryHalo,
              {
                opacity: focusProgress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.72],
                }),
                transform: [
                  {
                    scale: focusProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.86, 1.08],
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}
        {children}
        {!primary ? (
          <Animated.View
            style={[
              styles.activeIndicator,
              {
                opacity: focusProgress,
                transform: [
                  {
                    scaleX: focusProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.2, 1],
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export default function TabLayout() {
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
          tabBarItemStyle: [styles.tabBarItem, isPrimary && styles.primaryTabItem],
          tabBarLabel: isPrimary ? () => null : undefined,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarStyle: styles.tabBar,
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
  activeIndicator: {
    backgroundColor: GOLD,
    borderRadius: 999,
    bottom: 1,
    height: 2,
    position: "absolute",
    shadowColor: GOLD,
    shadowOpacity: 0.8,
    shadowRadius: 5,
    width: 18,
  },
  primaryHalo: {
    backgroundColor: "rgba(213,166,83,0.18)",
    borderColor: "rgba(213,166,83,0.36)",
    borderRadius: 39,
    borderWidth: 1,
    height: 78,
    position: "absolute",
    width: 78,
  },
  primaryTabButton: {
    overflow: "visible",
  },
  primaryTabContent: {
    minHeight: 76,
    minWidth: 82,
  },
  primaryTabItem: {
    marginTop: -27,
  },
  recognitionButton: {
    alignItems: "center",
    backgroundColor: "#111215",
    borderColor: "rgba(213,166,83,0.68)",
    borderRadius: 34,
    borderWidth: 1.5,
    height: 68,
    justifyContent: "center",
    shadowColor: GOLD,
    shadowOffset: { height: 7, width: 0 },
    shadowOpacity: 0.23,
    shadowRadius: 13,
    width: 68,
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
    backgroundColor: "#08090B",
    borderTopColor: "rgba(255,255,255,0.08)",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    bottom: 0,
    elevation: 28,
    height: Platform.OS === "ios" ? 94 : 82,
    left: 0,
    overflow: "visible",
    paddingBottom: Platform.OS === "ios" ? 18 : 10,
    paddingHorizontal: 27,
    paddingTop: 10,
    position: "absolute",
    right: 0,
    shadowColor: "#000000",
    shadowOffset: { height: -8, width: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 20,
  },
  tabBarItem: {
    borderRadius: 22,
    height: 60,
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
    minHeight: 56,
    minWidth: 56,
  },
  tabButtonPressed: {
    backgroundColor: "rgba(213,166,83,0.08)",
  },
});
