import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { FavoriteButton } from "@/components/favorite-button";
import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import {
  PLAZA_CATEGORIES,
  PLAZA_WORKS,
  type PlazaCategory,
  type PlazaWork,
} from "@/constants/plaza";

export default function PlazaScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * (9 / 19.5), 430);
  const [category, setCategory] = useState<PlazaCategory>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchProgress = useRef(new Animated.Value(0)).current;
  const searchInput = useRef<TextInput>(null);

  const toggleSearch = () => {
    if (searchOpen) {
      Animated.timing(searchProgress, {
        duration: 220,
        toValue: 0,
        useNativeDriver: false,
      }).start(() => {
        setSearchOpen(false);
        setQuery("");
      });
      return;
    }
    setSearchOpen(true);
    Animated.timing(searchProgress, {
      duration: 260,
      toValue: 1,
      useNativeDriver: false,
    }).start(() => searchInput.current?.focus());
  };

  const visibleWorks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const matching = PLAZA_WORKS.filter((work) => {
      const categoryMatches =
        category === "all" ||
        category === "popular" ||
        work.category === category;
      const queryMatches =
        !normalized ||
        work.title.toLowerCase().includes(normalized) ||
        work.author.toLowerCase().includes(normalized) ||
        work.tags.some((tag) => tag.toLowerCase().includes(normalized));
      return categoryMatches && queryMatches;
    });
    return category === "popular" ? [...matching].sort((a, b) => b.saves - a.saves) : matching;
  }, [category, query]);

  const searchWidth = searchProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [46, frameWidth - 38],
  });

  return (
    <HeritageScreen includeBottomInset={false}>
      <View style={styles.header}>
        <Animated.Text style={[styles.title, { opacity: searchProgress.interpolate({ inputRange: [0, 0.7], outputRange: [1, 0] }) }]}>
          作品广场
        </Animated.Text>
        <Animated.View style={[styles.searchWrap, { width: searchWidth }]}>
          {searchOpen ? (
            <TextInput
              onChangeText={setQuery}
              placeholder="搜索作品或作者"
              placeholderTextColor="#77736B"
              ref={searchInput}
              style={styles.searchInput}
              value={query}
            />
          ) : null}
          <HeritagePressable onPress={toggleSearch} style={styles.searchButton}>
            <Ionicons
              color={searchOpen ? heritageColors.goldLight : heritageColors.text}
              name={searchOpen ? "close" : "search-outline"}
              size={25}
            />
          </HeritagePressable>
        </Animated.View>
      </View>

      <View style={styles.categoryRow}>
        {PLAZA_CATEGORIES.map((item) => {
          const active = category === item.id;
          return (
            <HeritagePressable
              key={item.id}
              onPress={() => setCategory(item.id)}
              style={styles.categoryButton}
            >
              <Text style={[styles.categoryText, active && styles.categoryTextActive]}>
                {item.label}
              </Text>
              <View style={[styles.categoryIndicator, active && styles.categoryIndicatorActive]} />
            </HeritagePressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.feed} showsVerticalScrollIndicator={false}>
        {visibleWorks.length ? (
          visibleWorks.map((work) => (
            <WorkCard
              key={work.id}
              onPress={() =>
                router.push({ pathname: "/work-detail", params: { id: work.id } })
              }
              work={work}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons color="#514D46" name="search-outline" size={34} />
            <Text style={styles.emptyTitle}>没有找到相关作品</Text>
          </View>
        )}
      </ScrollView>
    </HeritageScreen>
  );
}

function WorkCard({ onPress, work }: { onPress: () => void; work: PlazaWork }) {
  return (
    <HeritagePressable onPress={onPress} style={styles.workCard}>
      <Image
        resizeMode="cover"
        source={work.image}
        style={[styles.workImage, work.id === "guan-yu-mask" && styles.maskImage]}
      />
      <View style={styles.workShade} />
      <View style={styles.workCopy}>
        <Text numberOfLines={1} style={styles.workTitle}>
          {work.title}
        </Text>
        <Text style={[styles.workTag, categoryTagStyle[work.category]]}>{work.categoryLabel}</Text>
        <View style={styles.authorRow}>
          <Image source={work.avatar} style={styles.avatar} />
          <Text numberOfLines={1} style={styles.authorName}>
            {work.author}
          </Text>
        </View>
      </View>
      <View style={styles.favoritePosition}>
        <FavoriteButton count={work.saves} id={work.id} />
      </View>
    </HeritagePressable>
  );
}

const categoryTagStyle = StyleSheet.create({
  ceramic: { backgroundColor: "rgba(51,111,83,0.36)", color: "#8FC7A7" },
  embroidery: { backgroundColor: "rgba(54,82,132,0.38)", color: "#9AB2DE" },
  face: { backgroundColor: "rgba(130,47,39,0.4)", color: "#D5897D" },
});

const styles = StyleSheet.create({
  authorName: { color: "#B7B1A7", flex: 1, fontSize: 12 },
  authorRow: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 13 },
  avatar: { borderRadius: 13, height: 26, width: 26 },
  categoryButton: { alignItems: "center", flex: 1, height: 46, justifyContent: "center" },
  categoryIndicator: { backgroundColor: "transparent", borderRadius: 2, height: 2, marginTop: 8, width: 16 },
  categoryIndicatorActive: { backgroundColor: heritageColors.goldLight },
  categoryRow: { flexDirection: "row", paddingHorizontal: 17 },
  categoryText: { color: "#88837A", fontSize: 13 },
  categoryTextActive: { color: heritageColors.goldLight, fontWeight: "700" },
  emptyState: { alignItems: "center", gap: 12, justifyContent: "center", minHeight: 300 },
  emptyTitle: { color: "#716C64", fontSize: 14 },
  favoritePosition: { bottom: 18, position: "absolute", right: 15 },
  feed: { gap: 13, paddingBottom: 118, paddingHorizontal: 17, paddingTop: 8 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 80,
    justifyContent: "space-between",
    paddingHorizontal: 19,
    position: "relative",
  },
  maskImage: { transform: [{ scaleX: -1 }] },
  searchButton: { alignItems: "center", height: 44, justifyContent: "center", width: 44 },
  searchInput: { color: heritageColors.text, flex: 1, fontSize: 14, paddingLeft: 15 },
  searchWrap: {
    alignItems: "center",
    backgroundColor: "rgba(13,13,13,0.96)",
    borderColor: "#3A3731",
    borderRadius: 23,
    borderWidth: 1,
    flexDirection: "row",
    height: 46,
    justifyContent: "flex-end",
    overflow: "hidden",
    position: "absolute",
    right: 18,
  },
  title: { color: heritageColors.text, fontFamily: "serif", fontSize: 32, letterSpacing: 3 },
  workCard: {
    backgroundColor: "#0B0B0B",
    borderColor: "#3B3731",
    borderRadius: 17,
    borderWidth: 1,
    height: 238,
    overflow: "hidden",
  },
  workCopy: { bottom: 17, left: 15, position: "absolute", width: "64%" },
  workImage: { height: "100%", width: "100%" },
  workShade: {
    backgroundColor: "rgba(0,0,0,0.24)",
    bottom: 0,
    height: 122,
    left: 0,
    position: "absolute",
    right: 0,
  },
  workTag: {
    alignSelf: "flex-start",
    borderRadius: 4,
    fontSize: 11,
    marginTop: 8,
    overflow: "hidden",
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  workTitle: { color: "#F0EBE1", fontFamily: "serif", fontSize: 18, letterSpacing: 1 },
});
