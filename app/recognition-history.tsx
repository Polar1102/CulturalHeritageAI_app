import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FluidPressable } from "@/components/tiedye-ui";
import { QueryState } from "@/components/query-state";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type RecognitionHistoryItem } from "@/services/data";
import { getAppFrameWidth } from "@/utils/layout";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

type RecordCategory = "ceramic" | "embroidery" | "face";
type CategoryFilter = "all" | RecordCategory | "feedback";
type Feedback = "correct" | "partial" | "wrong" | "none";

const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "ceramic", label: "瓷器" },
  { id: "embroidery", label: "刺绣" },
  { id: "face", label: "脸谱" },
  { id: "feedback", label: "已反馈" },
];

const FEEDBACK_CONFIG: Record<Feedback, { color: string; label: string }> = {
  correct: { color: "#71B287", label: "正确" },
  partial: { color: "#D2A44F", label: "部分正确" },
  wrong: { color: "#C85140", label: "错误" },
  none: { color: "#8A847B", label: "未反馈" },
};

const CATEGORY_COLORS: Record<RecordCategory, string> = {
  ceramic: "#70B28A",
  embroidery: "#5B9FC3",
  face: "#C2503E",
};

export default function RecognitionHistoryScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const imageWidth = Math.max(104, Math.min(126, frameWidth * 0.29));
  const loadHistory = useCallback(() => heritageData.getRecognitionHistory(), []);
  const { data: records, error, loading, reload } = useDataQuery(loadHistory, [] as RecognitionHistoryItem[]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [feedback, setFeedback] = useState<Feedback | "all">("all");
  const [descending, setDescending] = useState(true);
  const [showTools, setShowTools] = useState(false);

  const filteredRecords = useMemo(
    () =>
      records.filter(
        (record) =>
          (category === "all" ||
            (category === "feedback" ? record.feedback !== "none" : record.category === category)) &&
          (feedback === "all" || record.feedback === feedback),
      ).sort((a, b) => (descending ? b.timestamp - a.timestamp : a.timestamp - b.timestamp)),
    [category, descending, feedback, records],
  );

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
          <Text style={styles.headerTitle}>识读历史</Text>
          <FluidPressable onPress={() => setShowTools((value) => !value)} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name="filter-outline" size={23} />
          </FluidPressable>
        </View>

        <View style={styles.categoryRow}>
          {CATEGORY_FILTERS.map((item) => (
            <FluidPressable
              key={item.id}
              onPress={() => setCategory(item.id)}
              style={[styles.categoryButton, category === item.id && styles.categoryButtonActive]}
            >
              <Text style={[styles.categoryText, category === item.id && styles.categoryTextActive]}>
                {item.label}
              </Text>
            </FluidPressable>
          ))}
        </View>

        {showTools ? (
          <View style={styles.toolPanel}>
            <Text style={styles.toolLabel}>反馈状态</Text>
            {(["all", "correct", "partial", "wrong"] as const).map((item) => (
              <FluidPressable
                key={item}
                onPress={() => setFeedback(item)}
                style={[styles.toolChip, feedback === item && styles.toolChipActive]}
              >
                <Text style={[styles.toolChipText, feedback === item && styles.toolChipTextActive]}>
                  {item === "all" ? "全部" : FEEDBACK_CONFIG[item].label}
                </Text>
              </FluidPressable>
            ))}
          </View>
        ) : null}

        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            共 <Text style={styles.summaryCount}>{filteredRecords.length}</Text> 条识读记录
          </Text>
          <FluidPressable onPress={() => setDescending((value) => !value)} style={styles.sortButton}>
            <Text style={styles.sortText}>{descending ? "最新识读" : "最早识读"}</Text>
            <Ionicons color="#A09A91" name={descending ? "chevron-down" : "chevron-up"} size={15} />
          </FluidPressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {loading && records.length === 0 ? (
            <QueryState compact message="正在加载识读记录" state="loading" />
          ) : null}
          {error && records.length === 0 ? (
            <QueryState compact message={error} onRetry={() => void reload()} state="error" />
          ) : null}
          {filteredRecords.map((record) => {
            const feedbackInfo = FEEDBACK_CONFIG[record.feedback];
            const categoryColor = CATEGORY_COLORS[record.category];
            return (
              <View key={record.id} style={styles.recordCard}>
                <Image
                  resizeMode={record.category === "ceramic" ? "contain" : "cover"}
                  source={record.image}
                  style={[styles.recordImage, { width: imageWidth }]}
                />
                <View style={styles.recordBody}>
                  <View style={styles.recordCategoryRow}>
                    <Ionicons color={categoryColor} name="scan-circle-outline" size={17} />
                    <Text style={[styles.recordCategory, { color: categoryColor }]}>
                      {record.categoryLabel}
                    </Text>
                  </View>
                  <Text numberOfLines={2} style={styles.recordResult}>
                    Top1 {record.result}
                  </Text>
                  <View style={styles.infoRow}>
                    <Ionicons color={categoryColor} name="stats-chart-outline" size={15} />
                    <Text style={styles.infoLabel}>参考分</Text>
                    <Text style={[styles.confidence, { color: categoryColor }]}>{record.confidence} / 100</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons color="#928C83" name="time-outline" size={16} />
                    <Text style={styles.infoLabel}>{record.date}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons color={GOLD} name="clipboard-outline" size={15} />
                    <Text style={styles.infoLabel}>反馈状态</Text>
                    <View style={[styles.feedbackTag, { borderColor: feedbackInfo.color }]}> 
                      <Text style={[styles.feedbackTagText, { color: feedbackInfo.color }]}>
                        {feedbackInfo.label}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cardDivider} />
                  <View style={styles.cardActions}>
                    <FluidPressable
                      onPress={() =>
                        router.push({
                          pathname: "/recognition-confirm",
                          params: {
                            category: record.category,
                            uri: typeof record.image === "object" && "uri" in record.image
                              ? record.image.uri ?? "demo"
                              : "demo",
                          },
                        })
                      }
                      style={styles.retryButton}
                    >
                      <Text style={styles.retryText}>重新识读</Text>
                      <Ionicons color="#9C968D" name="refresh" size={16} />
                    </FluidPressable>
                    <FluidPressable onPress={() => router.push({
                      pathname: "/recognition-result",
                      params: { category: record.category, sessionId: record.id },
                    })} style={styles.resultButton}>
                      <Text style={styles.resultText}>查看结果</Text>
                      <Ionicons color={GOLD_LIGHT} name="chevron-forward" size={16} />
                    </FluidPressable>
                  </View>
                </View>
              </View>
            );
          })}

          {!loading && !error && filteredRecords.length === 0 ? (
            <QueryState compact state="empty" message="暂无符合条件的识读记录" />
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  cardActions: { alignItems: "center", flexDirection: "row", justifyContent: "flex-end", paddingTop: 5 },
  cardDivider: { backgroundColor: "rgba(255,255,255,0.08)", height: 1, marginTop: 5 },
  categoryButton: { alignItems: "center", flex: 1, justifyContent: "center" },
  categoryButtonActive: { backgroundColor: "#A78657", borderRadius: 20 },
  categoryRow: { borderBottomColor: "rgba(255,255,255,0.1)", borderBottomWidth: 1, flexDirection: "row", height: 44, marginHorizontal: 18 },
  categoryText: { color: "#A49E95", fontSize: 11 },
  categoryTextActive: { color: "#FFF8ED" },
  confidence: { fontSize: 12, marginLeft: 3 },
  content: { gap: 9, paddingBottom: 28, paddingHorizontal: 18 },
  emptyState: { alignItems: "center", paddingTop: 90 },
  emptyText: { color: "#716C64", fontSize: 12, marginTop: 13 },
  feedbackTag: { borderRadius: 10, borderWidth: 1, marginLeft: 4, paddingHorizontal: 7, paddingVertical: 2 },
  feedbackTagText: { fontSize: 9.5 },
  frame: { flex: 1, overflow: "hidden" },
  header: { alignItems: "center", flexDirection: "row", height: 68, paddingHorizontal: 14 },
  headerArtwork: { height: 170, opacity: 0.16, position: "absolute", right: 0, top: 0, width: "55%" },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerShade: { backgroundColor: "rgba(0,0,0,0.3)", height: 170, left: 0, position: "absolute", right: 0, top: 0 },
  headerTitle: { color: "#F2EADF", flex: 1, fontFamily: "serif", fontSize: 22, textAlign: "center" },
  infoLabel: { color: "#8A847C", fontSize: 10 },
  infoRow: { alignItems: "center", flexDirection: "row", gap: 5, marginTop: 3 },
  loadNotice: { color: "#8A847C", fontSize: 10, paddingVertical: 5, textAlign: "center" },
  recordBody: { flex: 1, paddingBottom: 6, paddingHorizontal: 11, paddingTop: 8 },
  recordCard: { backgroundColor: "#10100F", borderColor: "rgba(255,255,255,0.14)", borderRadius: 14, borderWidth: 1, flexDirection: "row", height: 158, overflow: "hidden" },
  recordCategory: { fontSize: 10.5 },
  recordCategoryRow: { alignItems: "center", flexDirection: "row", gap: 5 },
  recordImage: { backgroundColor: "#080808", height: "100%" },
  recordResult: { color: "#D9D2C7", fontFamily: "serif", fontSize: 10.8, lineHeight: 16, marginTop: 4 },
  resultButton: { alignItems: "center", flexDirection: "row", gap: 4, marginLeft: 24 },
  resultText: { color: GOLD_LIGHT, fontSize: 11.5 },
  retryButton: { alignItems: "center", flexDirection: "row", gap: 5 },
  retryText: { color: "#9C968D", fontSize: 10.5 },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  sortButton: { alignItems: "center", flexDirection: "row", gap: 5 },
  sortText: { color: "#9D978E", fontSize: 10.5 },
  summaryCount: { color: GOLD_LIGHT },
  summaryRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 15 },
  summaryText: { color: "#B5AEA4", fontSize: 11.5 },
  toolChip: { borderColor: "rgba(255,255,255,0.12)", borderRadius: 12, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 5 },
  toolChipActive: { backgroundColor: "rgba(214,170,91,0.13)", borderColor: GOLD },
  toolChipText: { color: "#858078", fontSize: 9 },
  toolChipTextActive: { color: GOLD_LIGHT },
  toolLabel: { color: "#9A948B", fontSize: 9.5, marginRight: 2 },
  toolPanel: { alignItems: "center", backgroundColor: "#0D0D0C", borderBottomColor: "rgba(255,255,255,0.08)", borderBottomWidth: 1, flexDirection: "row", gap: 6, paddingHorizontal: 18, paddingVertical: 9 },
});
