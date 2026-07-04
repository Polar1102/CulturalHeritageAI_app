import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  type ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FluidPressable } from "@/components/tiedye-ui";

const DESIGN_RATIO = 9 / 19.5;
const GOLD_LIGHT = "#EBCB8A";

type Category = "all" | "ceramic" | "embroidery" | "face";
type Visibility = "all" | "public" | "private";

type PersonalWork = {
  category: Exclude<Category, "all">;
  categoryLabel: string;
  id: string;
  image: ImageSourcePropType;
  likes: number;
  saves: number;
  title: string;
  views: number;
  visibility: Exclude<Visibility, "all">;
};

const INITIAL_WORKS: PersonalWork[] = [
  {
    category: "ceramic",
    categoryLabel: "瓷器",
    id: "dragon-vase",
    image: require("@/assets/images/recognition-demo-vase.png"),
    likes: 328,
    saves: 156,
    title: "青花龙纹梅瓶",
    views: 1268,
    visibility: "public",
  },
  {
    category: "embroidery",
    categoryLabel: "刺绣",
    id: "embroidered-bird",
    image: require("@/assets/images/plaza-suzhou-embroidery.png"),
    likes: 214,
    saves: 98,
    title: "苏绣喜鹊登梅",
    views: 842,
    visibility: "private",
  },
  {
    category: "face",
    categoryLabel: "脸谱",
    id: "loyal-mask",
    image: require("@/assets/images/heritage-home-mask.png"),
    likes: 512,
    saves: 267,
    title: "关羽脸谱 · 忠勇",
    views: 2153,
    visibility: "public",
  },
];

const CATEGORY_FILTERS: { id: Category; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "ceramic", label: "瓷器" },
  { id: "embroidery", label: "刺绣" },
  { id: "face", label: "脸谱" },
];

const VISIBILITY_FILTERS: { id: Visibility; label: string }[] = [
  { id: "public", label: "公开" },
  { id: "private", label: "私密" },
];

export default function MyWorksScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);
  const imageHeight = Math.max(154, Math.min(188, (frameWidth - 36) * 0.47));
  const [works, setWorks] = useState(INITIAL_WORKS);
  const [category, setCategory] = useState<Category>("all");
  const [visibility, setVisibility] = useState<Visibility>("all");
  const [openMenu, setOpenMenu] = useState<string | null>(INITIAL_WORKS[0].id);

  const filteredWorks = useMemo(
    () =>
      works.filter(
        (work) =>
          (category === "all" || work.category === category) &&
          (visibility === "all" || work.visibility === visibility),
      ),
    [category, visibility, works],
  );

  const togglePrivate = (id: string) => {
    setWorks((current) =>
      current.map((work) =>
        work.id === id
          ? { ...work, visibility: work.visibility === "public" ? "private" : "public" }
          : work,
      ),
    );
    setOpenMenu(null);
  };

  const deleteWork = (work: PersonalWork) => {
    Alert.alert("删除作品", `确认删除“${work.title}”吗？删除后无法恢复。`, [
      { style: "cancel", text: "取消" },
      {
        onPress: () => {
          setWorks((current) => current.filter((item) => item.id !== work.id));
          setOpenMenu(null);
        },
        style: "destructive",
        text: "删除",
      },
    ]);
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <Image
          resizeMode="cover"
          source={require("@/assets/images/recognition-demo-vase.png")}
          style={styles.headerArtwork}
        />
        <View pointerEvents="none" style={styles.headerShade} />

        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name="chevron-back" size={25} />
          </FluidPressable>
          <Text style={styles.headerTitle}>我的作品</Text>
          <FluidPressable onPress={() => router.push("/publish-work")} style={styles.publishButton}>
            <Ionicons color={GOLD_LIGHT} name="add-circle-outline" size={20} />
            <Text style={styles.publishText}>发布</Text>
          </FluidPressable>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.categoryFilters}>
            {CATEGORY_FILTERS.map((item) => (
              <FluidPressable
                key={item.id}
                onPress={() => setCategory(item.id)}
                style={[styles.filterButton, category === item.id && styles.filterButtonActive]}
              >
                <Text style={[styles.filterText, category === item.id && styles.filterTextActive]}>
                  {item.label}
                </Text>
              </FluidPressable>
            ))}
          </View>
          <View style={styles.visibilityFilters}>
            {VISIBILITY_FILTERS.map((item) => (
              <FluidPressable
                key={item.id}
                onPress={() => setVisibility(visibility === item.id ? "all" : item.id)}
                style={[styles.visibilityButton, visibility === item.id && styles.visibilityButtonActive]}
              >
                <Text
                  style={[
                    styles.visibilityText,
                    visibility === item.id && styles.visibilityTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </FluidPressable>
            ))}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          onScrollBeginDrag={() => setOpenMenu(null)}
          showsVerticalScrollIndicator={false}
        >
          {filteredWorks.map((work) => {
            const menuVisible = openMenu === work.id;
            return (
              <View key={work.id} style={[styles.workCard, menuVisible && styles.workCardRaised]}>
                <Image
                  resizeMode="cover"
                  source={work.image}
                  style={[styles.workImage, { height: imageHeight }]}
                />
                <View style={styles.imageShade} />
                <FluidPressable
                  onPress={() => setOpenMenu(menuVisible ? null : work.id)}
                  style={styles.menuTrigger}
                >
                  <Ionicons color="#F1ECE3" name="ellipsis-horizontal" size={20} />
                </FluidPressable>

                {menuVisible ? (
                  <View style={styles.foldMenu}>
                    <FluidPressable
                      onPress={() =>
                        router.push({ pathname: "/publish-work", params: { id: work.id } })
                      }
                      style={styles.foldAction}
                    >
                      <Ionicons color="#D9C8A8" name="create-outline" size={18} />
                      <Text style={styles.foldActionText}>编辑作品</Text>
                    </FluidPressable>
                    <FluidPressable onPress={() => togglePrivate(work.id)} style={styles.foldAction}>
                      <Ionicons
                        color="#D9C8A8"
                        name={work.visibility === "public" ? "lock-closed-outline" : "globe-outline"}
                        size={18}
                      />
                      <Text style={styles.foldActionText}>
                        {work.visibility === "public" ? "设为私密" : "设为公开"}
                      </Text>
                    </FluidPressable>
                    <View style={styles.foldDivider} />
                    <FluidPressable onPress={() => deleteWork(work)} style={styles.foldAction}>
                      <Ionicons color="#CF5544" name="trash-outline" size={18} />
                      <Text style={styles.deleteText}>删除作品</Text>
                    </FluidPressable>
                  </View>
                ) : null}

                <View style={styles.workBody}>
                  <View style={styles.workHeading}>
                    <Text numberOfLines={1} style={styles.workTitle}>
                      {work.title}
                    </Text>
                    <View style={styles.categoryTag}>
                      <Text style={styles.categoryTagText}>{work.categoryLabel}</Text>
                    </View>
                    <View style={styles.visibilityStatus}>
                      <Ionicons
                        color={work.visibility === "public" ? "#75B88B" : "#CE584A"}
                        name={work.visibility === "public" ? "globe-outline" : "lock-closed-outline"}
                        size={15}
                      />
                      <Text
                        style={[
                          styles.visibilityStatusText,
                          work.visibility === "private" && styles.visibilityPrivateText,
                        ]}
                      >
                        {work.visibility === "public" ? "公开" : "私密"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.workDivider} />
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Ionicons color="#A29C93" name="eye-outline" size={18} />
                      <Text style={styles.statText}>{work.views.toLocaleString()}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons color="#A29C93" name="thumbs-up-outline" size={17} />
                      <Text style={styles.statText}>{work.likes}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons color="#A29C93" name="star-outline" size={18} />
                      <Text style={styles.statText}>{work.saves}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}

          {filteredWorks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons color="#655F55" name="images-outline" size={38} />
              <Text style={styles.emptyTitle}>暂无符合条件的作品</Text>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  categoryFilters: {
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    height: 42,
    overflow: "hidden",
  },
  categoryTag: {
    borderColor: "rgba(100,151,113,0.4)",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  categoryTagText: { color: "#79A989", fontSize: 9.5 },
  content: { gap: 10, paddingBottom: 28, paddingHorizontal: 18, paddingTop: 14 },
  deleteText: { color: "#CF5544", fontSize: 11.5 },
  emptyState: { alignItems: "center", paddingTop: 90 },
  emptyTitle: { color: "#756F66", fontSize: 13, marginTop: 14 },
  filterButton: { alignItems: "center", flex: 1, justifyContent: "center" },
  filterButtonActive: { backgroundColor: "#A88758", borderRadius: 20 },
  filterRow: { flexDirection: "row", gap: 7, paddingHorizontal: 18 },
  filterText: { color: "#AAA39A", fontSize: 11 },
  filterTextActive: { color: "#FFF8EC" },
  foldAction: { alignItems: "center", flexDirection: "row", gap: 10, height: 42, paddingHorizontal: 14 },
  foldActionText: { color: "#D9D2C6", fontSize: 11.5 },
  foldDivider: { backgroundColor: "rgba(255,255,255,0.1)", height: 1 },
  foldMenu: {
    backgroundColor: "rgba(22,22,21,0.98)",
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    position: "absolute",
    right: 12,
    top: 42,
    width: 126,
    zIndex: 8,
  },
  frame: { flex: 1, overflow: "hidden" },
  header: { alignItems: "center", flexDirection: "row", height: 68, paddingHorizontal: 15 },
  headerArtwork: { height: 180, opacity: 0.18, position: "absolute", right: 0, top: 0, width: "60%" },
  headerButton: { alignItems: "center", height: 42, justifyContent: "center", width: 42 },
  headerShade: { backgroundColor: "rgba(0,0,0,0.35)", height: 180, position: "absolute", right: 0, top: 0, width: "100%" },
  headerTitle: { color: "#F3ECE0", flex: 1, fontFamily: "serif", fontSize: 22, textAlign: "center" },
  imageShade: { backgroundColor: "rgba(0,0,0,0.12)", left: 0, position: "absolute", right: 0, top: 0 },
  menuTrigger: {
    alignItems: "center",
    backgroundColor: "rgba(8,8,8,0.72)",
    borderRadius: 17,
    height: 34,
    justifyContent: "center",
    position: "absolute",
    right: 10,
    top: 10,
    width: 34,
    zIndex: 9,
  },
  publishButton: { alignItems: "center", flexDirection: "row", gap: 4, height: 40, justifyContent: "center", width: 62 },
  publishText: { color: GOLD_LIGHT, fontSize: 12 },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  statItem: { alignItems: "center", flexDirection: "row", gap: 6 },
  statText: { color: "#9A958D", fontSize: 11 },
  statsRow: { flexDirection: "row", gap: 46, paddingTop: 10 },
  visibilityButton: { alignItems: "center", flex: 1, justifyContent: "center" },
  visibilityButtonActive: { backgroundColor: "rgba(214,170,91,0.14)" },
  visibilityFilters: { borderColor: "rgba(255,255,255,0.12)", borderRadius: 22, borderWidth: 1, flexDirection: "row", height: 42, overflow: "hidden", width: 114 },
  visibilityPrivateText: { color: "#CE584A" },
  visibilityStatus: { alignItems: "center", flexDirection: "row", gap: 4, marginLeft: "auto" },
  visibilityStatusText: { color: "#75B88B", fontSize: 10 },
  visibilityText: { color: "#AAA39A", fontSize: 10.5 },
  visibilityTextActive: { color: GOLD_LIGHT },
  workBody: { paddingBottom: 12, paddingHorizontal: 16, paddingTop: 11 },
  workCard: { backgroundColor: "#10100F", borderColor: "rgba(255,255,255,0.14)", borderRadius: 13, borderWidth: 1, overflow: "visible" },
  workCardRaised: { zIndex: 6 },
  workDivider: { backgroundColor: "rgba(255,255,255,0.09)", height: 1, marginTop: 9 },
  workHeading: { alignItems: "center", flexDirection: "row", gap: 8 },
  workImage: { borderTopLeftRadius: 12, borderTopRightRadius: 12, width: "100%" },
  workTitle: { color: "#F0E8DC", flexShrink: 1, fontFamily: "serif", fontSize: 16 },
});
