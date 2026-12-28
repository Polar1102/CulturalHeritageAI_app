import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useRef } from "react";
import { Alert, Animated, Platform, Pressable, StyleSheet, Text } from "react-native";
import { dataSourceMode } from "@/services/data";

import { useFavorites } from "@/components/favorites-context";
import { heritageColors } from "@/components/heritage-recognition-ui";

export function FavoriteButton({
  count,
  id,
  large = false,
}: {
  count?: number;
  id: string;
  large?: boolean;
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const selected = isFavorite(id);
  const scale = useRef(new Animated.Value(1)).current;

  const pending = useRef(false);
  const handlePress = async () => {
    if (pending.current) return;
    pending.current = true;
    try {
      await toggleFavorite(id);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "收藏操作失败";
      if (Platform.OS === "web") globalThis.alert(message);
      else Alert.alert("收藏", message);
      return;
    } finally {
      pending.current = false;
    }
    Haptics.selectionAsync().catch(() => undefined);
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.28, speed: 32, bounciness: 12, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, speed: 22, bounciness: 8, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Pressable
      hitSlop={8}
      onPress={(event) => {
        event.stopPropagation();
        handlePress();
      }}
      style={[styles.button, large && styles.buttonLarge, selected && styles.buttonSelected]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          color={selected ? heritageColors.goldLight : "#B9B7B1"}
          name={selected ? "star" : "star-outline"}
          size={large ? 27 : 22}
        />
      </Animated.View>
      {typeof count === "number" ? (
        <Text style={[styles.count, selected && styles.countSelected]}>
          {formatCount(count + (selected && dataSourceMode === "mock" ? 1 : 0))}
        </Text>
      ) : null}
    </Pressable>
  );
}

function formatCount(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "rgba(8,8,8,0.7)",
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 19,
    borderWidth: 1,
    flexDirection: "row",
    gap: 7,
    height: 38,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  buttonLarge: { borderRadius: 22, height: 44, minWidth: 44 },
  buttonSelected: { borderColor: "rgba(214,170,91,0.7)" },
  count: { color: "#B9B7B1", fontSize: 12 },
  countSelected: { color: heritageColors.goldLight },
});
