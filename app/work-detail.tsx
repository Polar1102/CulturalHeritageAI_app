import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Share, Image, ScrollView, StyleSheet, Text, View } from "react-native";

import { FavoriteButton } from "@/components/favorite-button";
import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { getPlazaWork } from "@/constants/plaza";

export default function WorkDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const work = getPlazaWork(params.id);

  const shareWork = () => {
    Share.share({ message: `${work.title} · ${work.author}` });
  };

  return (
    <HeritageScreen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageStage}>
          <Image
            resizeMode="cover"
            source={work.image}
            style={[styles.heroImage, work.id === "guan-yu-mask" && styles.maskImage]}
          />
          <View style={styles.heroShade} />
          <View style={styles.heroHeader}>
            <HeritagePressable onPress={() => router.back()} style={styles.roundButton}>
              <Ionicons color="#FFFFFF" name="chevron-back" size={27} />
            </HeritagePressable>
            <View style={styles.heroActions}>
              <FavoriteButton id={work.id} large />
              <HeritagePressable onPress={shareWork} style={styles.roundButton}>
                <Ionicons color="#FFFFFF" name="share-outline" size={25} />
              </HeritagePressable>
            </View>
          </View>
        </View>

        <View style={styles.detailBody}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{work.title}</Text>
            <FavoriteButton id={work.id} large />
          </View>

          <View style={styles.creatorRow}>
            <Image source={work.avatar} style={styles.avatar} />
            <Text style={styles.author}>{work.author}</Text>
            <Text style={styles.level}>{work.level}</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{work.categoryLabel}</Text>
            </View>
            <Text style={styles.categoryContext}>中国传统文化</Text>
          </View>

          <HeritagePressable style={styles.pathCard}>
            <View style={styles.pathTitleRow}>
              <Ionicons color={heritageColors.gold} name="trail-sign-outline" size={18} />
              <Text style={styles.pathTitle}>识别路径</Text>
            </View>
            <View style={styles.pathBody}>
              <Text numberOfLines={2} style={styles.pathText}>
                {work.path.join(" / ")}
              </Text>
              <Ionicons color="#B8B1A7" name="chevron-forward" size={19} />
            </View>
          </HeritagePressable>

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{work.date}</Text>
            <Ionicons color="#777169" name="earth-outline" size={15} />
            <Text style={styles.metaText}>公开</Text>
          </View>
          <Text style={styles.description}>{work.description}</Text>

          <View style={styles.tagRow}>
            {work.tags.map((tag, index) => (
              <View key={tag} style={[styles.tag, tagStyles[index % tagStyles.length]]}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionCards}>
            <HeritagePressable
              onPress={() => router.push("/knowledge-explore")}
              style={styles.actionCard}
            >
              <Ionicons color={heritageColors.gold} name="book-outline" size={30} />
              <View style={styles.actionCopy}>
                <Text style={styles.actionTitle}>知识解读</Text>
                <Text numberOfLines={1} style={styles.actionSubtitle}>深入了解作品背后的文化</Text>
              </View>
              <Ionicons color="#BDB6AC" name="chevron-forward" size={19} />
            </HeritagePressable>
            <HeritagePressable
              onPress={() => router.push({ pathname: "/knowledge-graph", params: { id: work.id } })}
              style={styles.actionCard}
            >
              <Ionicons color={heritageColors.gold} name="git-network-outline" size={30} />
              <View style={styles.actionCopy}>
                <Text style={styles.actionTitle}>关联图谱</Text>
                <Text numberOfLines={1} style={styles.actionSubtitle}>探索更多关联与线索</Text>
              </View>
              <Ionicons color="#BDB6AC" name="chevron-forward" size={19} />
            </HeritagePressable>
          </View>

          <HeritagePressable style={styles.commentCard}>
            <Ionicons color={heritageColors.gold} name="chatbubble-ellipses-outline" size={23} />
            <Text style={styles.commentTitle}>查看评论</Text>
            <Text style={styles.commentCount}>128</Text>
            <Ionicons color="#BDB6AC" name="chevron-forward" size={19} />
          </HeritagePressable>
        </View>
      </ScrollView>
    </HeritageScreen>
  );
}

const tagStyles = [
  { backgroundColor: "rgba(123,45,39,0.42)" },
  { backgroundColor: "rgba(80,82,45,0.34)" },
  { backgroundColor: "rgba(48,67,100,0.4)" },
];

const styles = StyleSheet.create({
  actionCard: {
    alignItems: "center",
    backgroundColor: "#11110F",
    borderColor: "#4A443A",
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 11,
    minHeight: 96,
    paddingHorizontal: 14,
  },
  actionCards: { flexDirection: "row", gap: 10, marginTop: 24 },
  actionCopy: { flex: 1 },
  actionSubtitle: { color: "#78736C", fontSize: 10, marginTop: 6 },
  actionTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 17 },
  author: { color: "#D5CEC2", fontSize: 14, fontWeight: "700" },
  avatar: { borderRadius: 21, height: 42, width: 42 },
  categoryBadge: { backgroundColor: "rgba(120,43,38,0.44)", borderRadius: 5, marginLeft: "auto", paddingHorizontal: 9, paddingVertical: 5 },
  categoryBadgeText: { color: "#D88B80", fontSize: 11 },
  categoryContext: { color: "#918B82", fontSize: 11 },
  commentCard: {
    alignItems: "center",
    backgroundColor: "#11110F",
    borderColor: "#3B3832",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    height: 62,
    marginTop: 14,
    paddingHorizontal: 16,
  },
  commentCount: { color: "#8A857D", flex: 1, fontSize: 13 },
  commentTitle: { color: "#D8D0C4", fontSize: 15 },
  content: { paddingBottom: 28 },
  creatorRow: { alignItems: "center", flexDirection: "row", gap: 9, marginTop: 18 },
  description: { color: "#9B958C", fontSize: 13, lineHeight: 24, marginTop: 13 },
  detailBody: { borderTopColor: "#423C33", borderTopWidth: 1, paddingHorizontal: 20, paddingTop: 20 },
  heroActions: { alignItems: "center", flexDirection: "row", gap: 9 },
  heroHeader: { flexDirection: "row", justifyContent: "space-between", left: 16, position: "absolute", right: 16, top: 16 },
  heroImage: { height: "100%", width: "100%" },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.08)", pointerEvents: "none" },
  imageStage: { height: 440, position: "relative" },
  level: { borderColor: "#876A3C", borderRadius: 11, borderWidth: 1, color: heritageColors.goldLight, fontSize: 10, paddingHorizontal: 8, paddingVertical: 3 },
  maskImage: {
    height: 440,
    left: -332,
    position: "absolute",
    transform: [{ scaleX: -1 }],
    width: 780,
  },
  metaRow: { alignItems: "center", flexDirection: "row", gap: 6, marginTop: 15 },
  metaText: { color: "#77736C", fontSize: 12 },
  pathBody: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 10 },
  pathCard: { backgroundColor: "#11110F", borderColor: "#484239", borderRadius: 14, borderWidth: 1, marginTop: 18, padding: 14 },
  pathText: { color: "#C2BBB0", flex: 1, fontSize: 13, lineHeight: 21 },
  pathTitle: { color: heritageColors.goldLight, fontSize: 13, fontWeight: "700" },
  pathTitleRow: { alignItems: "center", flexDirection: "row", gap: 8 },
  roundButton: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.42)", borderRadius: 22, height: 44, justifyContent: "center", width: 44 },
  tag: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 7 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 15 },
  tagText: { color: "#C8B59A", fontSize: 11 },
  title: { color: heritageColors.text, flex: 1, fontFamily: "serif", fontSize: 28, letterSpacing: 2 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 12 },
});
