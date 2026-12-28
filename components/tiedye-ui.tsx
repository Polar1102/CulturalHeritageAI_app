import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { useRef } from "react";
import {
  Animated,
  Image,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  type StyleProp,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getAppFrameWidth } from "@/utils/layout";

type IconName = ComponentProps<typeof Ionicons>["name"];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const colors = {
  bg: "#F5F8FD",
  card: "#FFFFFF",
  ink: "#071238",
  muted: "#7E879D",
  soft: "#EEF4FB",
  line: "#E5EAF3",
  blue: "#143F99",
  cyan: "#0EA9C0",
};

export const images = {
  avatarArtist: require("@/assets/images/avatar-artist.png") as ImageSourcePropType,
  avatarDesigner: require("@/assets/images/avatar-designer.png") as ImageSourcePropType,
  avatarMaker: require("@/assets/images/avatar-maker.png") as ImageSourcePropType,
  burst: require("@/assets/images/tiedye-burst.png") as ImageSourcePropType,
  cloth: require("@/assets/images/tiedye-cloth.png") as ImageSourcePropType,
  cloud: require("@/assets/images/tiedye-cloud.png") as ImageSourcePropType,
  grid: require("@/assets/images/tiedye-grid.png") as ImageSourcePropType,
  heroFade: require("@/assets/images/tiedye-hero-orbit-fade.png") as ImageSourcePropType,
  profileFade: require("@/assets/images/profile-hero-fade.png") as ImageSourcePropType,
  rings: require("@/assets/images/tiedye-rings.png") as ImageSourcePropType,
  scales: require("@/assets/images/tiedye-scales.png") as ImageSourcePropType,
  softBg: require("@/assets/images/tiedye-soft-bg.png") as ImageSourcePropType,
  spiral: require("@/assets/images/tiedye-spiral.png") as ImageSourcePropType,
  vat: require("@/assets/images/tiedye-vat.png") as ImageSourcePropType,
};

export const works = [
  {
    title: "靛蓝螺旋",
    author: "染野山川",
    likes: 128,
    stars: 86,
    image: images.spiral,
    avatar: images.avatarDesigner,
  },
  {
    title: "雪花绽放",
    author: "布染时光",
    likes: 96,
    stars: 64,
    image: images.burst,
    avatar: images.avatarArtist,
  },
  {
    title: "云染方格",
    author: "蓝白之间",
    likes: 78,
    stars: 45,
    image: images.grid,
    avatar: images.avatarMaker,
  },
  {
    title: "鱼鳞之韵",
    author: "染织记",
    likes: 112,
    stars: 72,
    image: images.scales,
    avatar: images.avatarArtist,
  },
  {
    title: "静谧同心",
    author: "织蓝",
    likes: 89,
    stars: 53,
    image: images.rings,
    avatar: images.avatarDesigner,
  },
  {
    title: "涟漪",
    author: "青衿染舍",
    likes: 67,
    stars: 39,
    image: images.cloud,
    avatar: images.avatarMaker,
  },
];

export function FluidPressable({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      speed: 24,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => animate(0.97)}
      onPressOut={() => animate(1)}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function AppScreen({
  children,
  scroll = true,
}: {
  children: ReactNode;
  scroll?: boolean;
}) {
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const content = (
    <View style={[styles.content, { width: frameWidth }]}>{children}</View>
  );

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export function SearchPill({
  placeholder,
  rightIcon,
}: {
  placeholder: string;
  rightIcon?: IconName;
}) {
  return (
    <View style={styles.searchRow}>
      <View style={styles.searchPill}>
        <Ionicons color="#8E96AA" name="search-outline" size={24} />
        <Text numberOfLines={1} style={styles.searchText}>
          {placeholder}
        </Text>
      </View>
      {rightIcon ? (
        <FluidPressable style={styles.roundButton}>
          <Ionicons color={colors.ink} name={rightIcon} size={26} />
        </FluidPressable>
      ) : null}
    </View>
  );
}

export function IconCircle({
  icon,
  tone = "blue",
}: {
  icon: IconName;
  tone?: "blue" | "cyan" | "violet" | "light";
}) {
  const palette = {
    blue: ["#1B46B5", "#1B6DF0"],
    cyan: ["#23B8C6", "#2ED2D8"],
    violet: ["#5067D8", "#6D83EA"],
    light: ["#F1F5FF", "#EEF4FF"],
  }[tone];

  return (
    <View style={[styles.iconCircle, { backgroundColor: palette[0] }]}>
      <Ionicons color={tone === "light" ? colors.blue : "#FFFFFF"} name={icon} size={30} />
    </View>
  );
}

export function Chip({
  label,
  active,
  icon,
  wide,
}: {
  label: string;
  active?: boolean;
  icon?: IconName;
  wide?: boolean;
}) {
  return (
    <FluidPressable style={[styles.chip, active && styles.chipActive, wide && styles.chipWide]}>
      {icon ? <Ionicons color={active ? "#FFFFFF" : colors.ink} name={icon} size={17} /> : null}
      <Text numberOfLines={1} style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </FluidPressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text numberOfLines={1} style={styles.sectionTitle}>
        {title}
      </Text>
      {action ? (
        <View style={styles.actionLabel}>
          <Text numberOfLines={1} style={styles.actionText}>
            {action}
          </Text>
          <Ionicons color={colors.muted} name="chevron-forward" size={18} />
        </View>
      ) : null}
    </View>
  );
}

export function WorkTile({
  item,
  compact,
}: {
  item: (typeof works)[number];
  compact?: boolean;
}) {
  return (
    <FluidPressable style={[styles.workTile, compact && styles.workTileCompact]}>
      <Image source={item.image} style={styles.workImage} />
      <View style={styles.workBody}>
        <Text numberOfLines={1} style={styles.workTitle}>
          {item.title}
        </Text>
        <View style={styles.workMeta}>
          <Image source={item.avatar} style={styles.avatarMini} />
          <Text numberOfLines={1} style={styles.workAuthor}>
            {item.author}
          </Text>
          <Ionicons color="#8A93AA" name="heart-outline" size={18} />
          <Text style={styles.workStat}>{item.likes}</Text>
        </View>
      </View>
    </FluidPressable>
  );
}

export function HeroImageCard() {
  return (
    <View style={styles.heroCard}>
      <Image source={images.heroFade} style={styles.heroPattern} />
      <View style={styles.heroContent}>
        <Text numberOfLines={2} style={styles.heroTitle}>
          AI 扎染图案生成
        </Text>
        <Text numberOfLines={1} style={styles.heroSub}>
          智能生成 · 自由编辑 · 协同设计
        </Text>
        <FluidPressable style={styles.primaryPill}>
          <Text numberOfLines={1} style={styles.primaryPillText}>
            开始生成
          </Text>
          <Ionicons color="#FFFFFF" name="arrow-forward" size={24} />
        </FluidPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionLabel: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 0,
  },
  actionText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "600",
  },
  avatarMini: {
    borderRadius: 10,
    height: 22,
    width: 22,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    elevation: 5,
    shadowColor: "#15376A",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
  },
  chip: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    elevation: 2,
    flexDirection: "row",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 18,
    shadowColor: "#16305C",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
  },
  chipActive: {
    backgroundColor: colors.blue,
  },
  chipText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "700",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  chipWide: {
    justifyContent: "center",
    minWidth: 102,
  },
  content: {
    maxWidth: 430,
    paddingHorizontal: 14,
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 5,
    height: 198,
    justifyContent: "center",
    overflow: "hidden",
  },
  heroContent: {
    paddingHorizontal: 16,
    width: "68%",
    zIndex: 1,
  },
  heroPattern: {
    bottom: 0,
    height: "100%",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    width: "100%",
  },
  heroSub: {
    color: "#596174",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 20,
  },
  heroTitle: {
    color: colors.blue,
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: 0,
    lineHeight: 30,
    marginBottom: 8,
  },
  iconCircle: {
    alignItems: "center",
    borderRadius: 18,
    height: 58,
    justifyContent: "center",
    shadowColor: "#113E95",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    width: 58,
  },
  primaryPill: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: colors.blue,
    borderRadius: 20,
    flexDirection: "row",
    gap: 10,
    minHeight: 46,
    paddingHorizontal: 20,
  },
  primaryPillText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  roundButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    elevation: 4,
    height: 52,
    justifyContent: "center",
    shadowColor: "#15376A",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    width: 52,
  },
  safe: {
    alignItems: "center",
    backgroundColor: colors.bg,
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 122,
    paddingHorizontal: 0,
    paddingTop: 10,
  },
  searchPill: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    elevation: 4,
    flex: 1,
    flexDirection: "row",
    gap: 14,
    height: 58,
    paddingHorizontal: 18,
    shadowColor: "#15376A",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
  },
  searchRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    marginBottom: 18,
    width: "100%",
  },
  searchText: {
    color: "#8A93AA",
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 20,
    fontWeight: "900",
  },
  workAuthor: {
    color: colors.muted,
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  workBody: {
    padding: 12,
  },
  workImage: {
    height: 126,
    width: "100%",
  },
  workMeta: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
  },
  workStat: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
  },
  workTile: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    elevation: 3,
    overflow: "hidden",
    shadowColor: "#15376A",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    width: 160,
  },
  workTileCompact: {
    width: "48%",
  },
  workTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "900",
  },
});
