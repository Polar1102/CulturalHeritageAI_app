import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FavoriteButton } from "@/components/favorite-button";
import { QueryState } from "@/components/query-state";
import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import {
  PLAZA_CATEGORIES,
  type PlazaCategory,
} from "@/constants/plaza";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type DisplayWork } from "@/services/data";
import { getAppFrameWidth } from "@/utils/layout";
import { mobileTheme as ui } from "@/constants/mobile-theme";

export default function PlazaScreen() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { published, visit } = useLocalSearchParams<{ published?: string; visit?: string }>();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height, true);
  const [category, setCategory] = useState<PlazaCategory>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchProgress = useRef(new Animated.Value(0)).current;
  const searchInput = useRef<TextInput>(null);
  const feedRef = useRef<ScrollView>(null);
  const [highlight, setHighlight] = useState<string>();
  useEffect(() => {
    if (!published || !visit) return;
    setCategory("all");
    setQuery("");
    setSearchOpen(false);
    searchProgress.stopAnimation();
    searchProgress.setValue(0);
    setHighlight(published);
    feedRef.current?.scrollTo({ y: 0, animated: false });
    router.setParams({ published: "", visit: "" });
  }, [published, router, searchProgress, visit]);
  const loadWorks = useCallback(
    () => heritageData.listWorks({ category, query }),
    [category, query],
  );
  const { data: visibleWorks, error, loading, reload } = useDataQuery(loadWorks, [] as DisplayWork[]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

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

  const searchWidth = searchProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [46, frameWidth - 38],
  });

  return (
    <HeritageScreen includeBottomInset={false} usePhoneWidth>
      <View style={styles.header}>
        <Animated.Text style={[styles.title, { opacity: searchProgress.interpolate({ inputRange: [0, 0.7], outputRange: [1, 0] }) }]}>
          作品广场
        </Animated.Text>
        <Animated.View style={[styles.searchWrap, { width: searchWidth }]}>
          {searchOpen ? (
            <TextInput
              onChangeText={setQuery}
              placeholder="搜索作品"
              placeholderTextColor="#77736B"
              ref={searchInput}
              style={styles.searchInput}
              value={query}
            />
          ) : null}
          <HeritagePressable accessibilityLabel={searchOpen ? "关闭搜索" : "搜索作品"} onPress={toggleSearch} style={styles.searchButton}>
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
              accessibilityState={{ selected: active }}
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

      <ScrollView ref={feedRef} contentContainerStyle={[styles.feed, { paddingBottom: 118 + bottom }]}
        automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>
        {error ? (
          <QueryState message={error} state="error" onRetry={() => void reload()} />
        ) : visibleWorks.length ? (
          visibleWorks.map((work) => (
            <WorkCard
              key={work.id}
              highlighted={work.id === highlight}
              onPress={() =>
                router.push({ pathname: "/work-detail", params: { id: work.id } })
              }
              work={work}
            />
          ))
        ) : (
          <QueryState message={loading ? "正在加载作品" : "没有找到相关作品"}
            state={loading ? "loading" : "empty"} />
        )}
      </ScrollView>
    </HeritageScreen>
  );
}

function WorkCard({ highlighted, onPress, work }: { highlighted: boolean; onPress: () => void; work: DisplayWork }) {
  return (
    <View style={[styles.workCard, highlighted && styles.highlightedCard]}>
      <HeritagePressable accessibilityLabel={work.title} onPress={onPress}>
      <Image
        resizeMode="cover"
        source={work.image}
        style={[styles.workImage, work.id === "guan-yu-mask" && styles.maskImage]}
      />
      <View style={styles.workCopy}>
        <Text numberOfLines={2} style={styles.workTitle}>
          {work.title}
        </Text>
        <View style={styles.tagRow}>
          <Text style={[styles.workTag, categoryTagStyle[work.category]]}>{work.categoryLabel}</Text>
          {highlighted ? <Text style={styles.highlightLabel}>刚刚保存</Text> : null}
        </View>
        <View style={styles.authorRow}>
          <Image source={work.avatar} style={styles.avatar} />
          <Text numberOfLines={1} style={styles.authorName}>
            {work.author}
          </Text>
        </View>
      </View>
      </HeritagePressable>
      <View style={styles.favoritePosition}>
        <FavoriteButton count={work.saves} id={work.id} />
      </View>
    </View>
  );
}

const categoryTagStyle = StyleSheet.create({
  ceramic: { backgroundColor: "rgba(51,111,83,0.36)", color: "#8FC7A7" },
  embroidery: { backgroundColor: "rgba(54,82,132,0.38)", color: "#9AB2DE" },
  face: { backgroundColor: "rgba(130,47,39,0.4)", color: "#D5897D" },
});

const styles = StyleSheet.create({
  authorName: { color: ui.color.muted, flex: 1, fontSize: ui.size.caption },
  authorRow: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 13 },
  avatar: { borderRadius: 13, height: 26, width: 26 },
  categoryButton: { alignItems: "center", flex: 1, height: 46, justifyContent: "center" },
  categoryIndicator: { backgroundColor: "transparent", borderRadius: 2, height: 2, marginTop: 8, width: 16 },
  categoryIndicatorActive: { backgroundColor: heritageColors.goldLight },
  categoryRow: { flexDirection: "row", paddingHorizontal: ui.space.gutter },
  categoryText: { color: ui.color.muted, fontSize: ui.size.caption },
  categoryTextActive: { color: heritageColors.goldLight, fontWeight: "700" },
  favoritePosition: { top: ui.space.gap, position: "absolute", right: ui.space.gap },
  feed: { gap: ui.space.gap, paddingHorizontal: ui.space.gutter, paddingTop: 8 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 64,
    justifyContent: "space-between",
    paddingHorizontal: ui.space.gutter,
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
  title: { color: ui.color.text, fontFamily: "serif", fontSize: ui.size.title, letterSpacing: 1 },
  workCard: {
    backgroundColor: ui.color.surface,
    borderColor: ui.color.border,
    borderRadius: ui.radius.card,
    borderWidth: 1,
    overflow: "hidden",
  },
  workCopy: { padding: ui.space.card },
  highlightedCard: { borderColor: ui.color.accent },
  tagRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  highlightLabel: { color: ui.color.accent, fontSize: ui.size.caption },
  workImage: { aspectRatio: 16 / 9, width: "100%" },
  workTag: {
    alignSelf: "flex-start",
    borderRadius: 4,
    fontSize: 11,
    marginTop: 8,
    overflow: "hidden",
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  workTitle: { color: ui.color.text, fontFamily: "serif", fontSize: ui.size.heading, lineHeight: 24 },
});
