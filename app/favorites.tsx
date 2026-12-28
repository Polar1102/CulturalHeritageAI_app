import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as WorkImage } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FavoriteButton } from "@/components/favorite-button";
import { useFavorites } from "@/components/favorites-context";
import { QueryState } from "@/components/query-state";
import { FluidPressable } from "@/components/tiedye-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type DisplayWork } from "@/services/data";
import { getAppFrameWidth } from "@/utils/layout";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

type FavoriteTab = "works" | "knowledge" | "concepts";

const TABS: { id: FavoriteTab; label: string }[] = [
  { id: "works", label: "作品" },
  { id: "knowledge", label: "知识卡片" },
  { id: "concepts", label: "文化概念" },
];

export default function FavoritesScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const imageWidth = Math.max(128, Math.min(155, frameWidth * 0.39));
  const { favoriteIds } = useFavorites();
  const [tab, setTab] = useState<FavoriteTab>("works");
  const [searchVisible, setSearchVisible] = useState(false);
  const [query, setQuery] = useState("");
  const loadFavorites = useCallback(
    () => heritageData.listWorks({ favoriteIds, query }),
    [favoriteIds, query],
  );
  const { data: favoriteWorks, error, loading, reload } = useDataQuery(loadFavorites, [] as DisplayWork[]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <Image
          resizeMode="cover"
          source={require("@/assets/images/heritage-home-mask.png")}
          style={styles.headerArtwork}
        />
        <View pointerEvents="none" style={styles.headerShade} />

        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name="chevron-back" size={25} />
          </FluidPressable>
          <Text style={styles.headerTitle}>我的收藏</Text>
          <FluidPressable onPress={() => setSearchVisible((value) => !value)} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name={searchVisible ? "close" : "search-outline"} size={24} />
          </FluidPressable>
        </View>

        {searchVisible ? (
          <View style={styles.searchBox}>
            <Ionicons color="#8A847B" name="search-outline" size={18} />
            <TextInput
              autoFocus
              onChangeText={setQuery}
              placeholder="搜索我的收藏"
              placeholderTextColor="#706B64"
              selectionColor={GOLD}
              style={styles.searchInput}
              value={query}
            />
          </View>
        ) : null}

        <View style={styles.tabRow}>
          {TABS.map((item) => (
            <FluidPressable key={item.id} onPress={() => setTab(item.id)} style={styles.tabButton}>
              <Text style={[styles.tabText, tab === item.id && styles.tabTextActive]}>{item.label}</Text>
              <View style={[styles.tabLine, tab === item.id && styles.tabLineActive]} />
            </FluidPressable>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {tab === "works" && loading ? (
            <QueryState message="正在加载收藏" state="loading" />
          ) : null}
          {tab === "works" && error ? (
            <QueryState message={error} onRetry={() => void reload()} state="error" />
          ) : null}
          {tab === "works" && !loading && !error && favoriteWorks.length ? (
            favoriteWorks.map((work) => (
              <FluidPressable
                key={work.id}
                onPress={() => router.push({ pathname: "/work-detail", params: { id: work.id } })}
                style={styles.card}
              >
                <WorkImage cachePolicy="none"
                  contentFit={work.category === "ceramic" ? "contain" : "cover"}
                  source={work.image}
                  style={[
                    styles.cardImage,
                    { width: imageWidth },
                    work.id === "guan-yu-mask" && styles.maskImage,
                  ]}
                />
                <View style={styles.cardBody}>
                  <Text style={[styles.category, work.category === "face" && styles.categoryFace]}>
                    {work.categoryLabel}
                  </Text>
                  <Text numberOfLines={2} style={styles.title}>
                    {work.title}
                  </Text>
                  <View style={styles.dateRow}>
                    <Ionicons color="#8D877E" name="time-outline" size={15} />
                    <Text style={styles.dateText}>收藏于 {work.date}</Text>
                  </View>
                  <Text numberOfLines={2} style={styles.pathText}>
                    {work.path.join(" / ")}
                  </Text>
                </View>
                <View style={styles.favoriteWrap}>
                  <FavoriteButton id={work.id} />
                </View>
              </FluidPressable>
            ))
          ) : tab !== "works" || (!loading && !error) ? (
            <View style={styles.emptyState}>
              <Ionicons color="#655F56" name="star-outline" size={44} />
              <Text style={styles.emptyTitle}>
                {tab === "works" ? "还没有收藏作品" : `还没有收藏${tab === "knowledge" ? "知识卡片" : "文化概念"}`}
              </Text>
              <Text style={styles.emptyText}>
                {tab === "works" ? "在作品广场点亮五角星后，会立即出现在这里" : "相关收藏功能接入后会显示在这个分类中"}
              </Text>
              {tab === "works" ? (
                <FluidPressable onPress={() => router.push("/plaza")} style={styles.exploreButton}>
                  <Text style={styles.exploreText}>前往作品广场</Text>
                </FluidPressable>
              ) : null}
            </View>
          ) : null}
          {tab === "works" && !loading && !error && favoriteWorks.length ? (
            <Text style={styles.endText}>没有更多了</Text>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#10100F", borderColor: "rgba(255,255,255,0.14)", borderRadius: 14, borderWidth: 1, flexDirection: "row", height: 156, overflow: "hidden", position: "relative" },
  cardBody: { flex: 1, paddingBottom: 9, paddingLeft: 13, paddingRight: 11, paddingTop: 13 },
  cardImage: { backgroundColor: "#080808", height: "100%" },
  category: { color: "#78A98A", fontSize: 10.5 },
  categoryFace: { color: "#C45A48" },
  content: { gap: 9, paddingBottom: 26, paddingHorizontal: 18, paddingTop: 18 },
  dateRow: { alignItems: "center", flexDirection: "row", gap: 5, marginTop: 7 },
  dateText: { color: "#8D877E", fontSize: 9.5 },
  emptyState: { alignItems: "center", minHeight: 520, justifyContent: "center", paddingHorizontal: 38 },
  emptyText: { color: "#6F6A62", fontSize: 11, lineHeight: 18, marginTop: 9, textAlign: "center" },
  emptyTitle: { color: "#CEC5B7", fontFamily: "serif", fontSize: 18, marginTop: 17 },
  endText: { color: "#5E5A54", fontSize: 10.5, marginTop: 13, textAlign: "center" },
  exploreButton: { alignItems: "center", borderColor: GOLD, borderRadius: 19, borderWidth: 1, height: 38, justifyContent: "center", marginTop: 21, paddingHorizontal: 20 },
  exploreText: { color: GOLD_LIGHT, fontSize: 11.5 },
  favoriteWrap: { position: "absolute", right: 8, top: 8 },
  frame: { flex: 1, overflow: "hidden" },
  header: { alignItems: "center", flexDirection: "row", height: 68, paddingHorizontal: 14 },
  headerArtwork: { height: 180, opacity: 0.22, position: "absolute", right: 0, top: 0, width: "48%" },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerShade: { backgroundColor: "rgba(0,0,0,0.24)", height: 180, left: 0, position: "absolute", right: 0, top: 0 },
  headerTitle: { color: "#F3ECE0", flex: 1, fontFamily: "serif", fontSize: 22, textAlign: "center" },
  maskImage: { transform: [{ scaleX: -1 }] },
  loadNotice: { color: "#8A847C", fontSize: 11, paddingVertical: 12, textAlign: "center" },
  pathText: { color: "#AAA39A", fontSize: 10, lineHeight: 15, marginTop: 8, paddingRight: 8 },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  searchBox: { alignItems: "center", backgroundColor: "#10100F", borderColor: "rgba(214,170,91,0.32)", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 8, height: 38, marginBottom: 8, marginHorizontal: 18, paddingHorizontal: 12 },
  searchInput: { color: "#EAE3D8", flex: 1, fontSize: 11.5, height: "100%", padding: 0 },
  tabButton: { alignItems: "center", flex: 1, justifyContent: "center" },
  tabLine: { backgroundColor: "transparent", borderRadius: 2, bottom: 0, height: 2, position: "absolute", width: 46 },
  tabLineActive: { backgroundColor: GOLD_LIGHT },
  tabRow: { borderColor: "rgba(255,255,255,0.1)", borderRadius: 22, borderWidth: 1, flexDirection: "row", height: 44, marginHorizontal: 18 },
  tabText: { color: "#A39D94", fontSize: 11.5 },
  tabTextActive: { color: GOLD_LIGHT },
  title: { color: "#F0E8DC", fontFamily: "serif", fontSize: 15, lineHeight: 20, marginTop: 8, paddingRight: 28 },
});
