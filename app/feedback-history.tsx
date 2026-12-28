import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, type ImageSourcePropType, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  type FeedbackCategory,
  type FeedbackValue,
  useFeedbackHistory,
} from "@/components/feedback-context";
import { FluidPressable } from "@/components/tiedye-ui";
import { getAppFrameWidth } from "@/utils/layout";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

type FeedbackFilter = "all" | FeedbackValue;

const FILTERS: { id: FeedbackFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "correct", label: "正确" },
  { id: "partial", label: "部分正确" },
  { id: "wrong", label: "错误" },
];

const CATEGORY_CONFIG: Record<FeedbackCategory, { color: string; image: ImageSourcePropType; label: string }> = {
  ceramic: {
    color: "#72B58A",
    image: require("@/assets/images/recognition-demo-vase.png"),
    label: "瓷器",
  },
  embroidery: {
    color: "#5A9DC0",
    image: require("@/assets/images/plaza-suzhou-embroidery.png"),
    label: "刺绣",
  },
  face: {
    color: "#C65342",
    image: require("@/assets/images/heritage-home-mask.png"),
    label: "脸谱",
  },
};

const FEEDBACK_CONFIG: Record<FeedbackValue, { color: string; detail: string; label: string }> = {
  correct: { color: "#73B68A", detail: "与实际一致，识别准确。", label: "正确" },
  partial: { color: "#D0A14D", detail: "主体识别基本正确，但部分分类或年代存在偏差。", label: "部分正确" },
  wrong: { color: "#C75241", detail: "识读结果与实际不符，已提交模型优化。", label: "错误" },
};

export default function FeedbackHistoryScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const imageWidth = Math.max(105, Math.min(125, frameWidth * 0.29));
  const { records } = useFeedbackHistory();
  const [filter, setFilter] = useState<FeedbackFilter>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "processed">("all");
  const [descending, setDescending] = useState(true);
  const [toolsVisible, setToolsVisible] = useState(false);

  const visibleRecords = useMemo(
    () =>
      records
        .filter(
          (record) =>
            (filter === "all" || record.feedback === filter) &&
            (statusFilter === "all" || record.status === statusFilter),
        )
        .sort((a, b) =>
          descending
            ? b.submittedTimestamp - a.submittedTimestamp
            : a.submittedTimestamp - b.submittedTimestamp,
        ),
    [descending, filter, records, statusFilter],
  );

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <Image resizeMode="cover" source={CATEGORY_CONFIG.ceramic.image} style={styles.headerArtwork} />
        <View pointerEvents="none" style={styles.headerShade} />

        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name="chevron-back" size={25} />
          </FluidPressable>
          <Text style={styles.headerTitle}>反馈历史</Text>
          <FluidPressable onPress={() => setToolsVisible((value) => !value)} style={styles.headerButton}>
            <Ionicons color="#F3ECE0" name="filter-outline" size={23} />
          </FluidPressable>
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((item) => (
            <FluidPressable
              key={item.id}
              onPress={() => setFilter(item.id)}
              style={[styles.filterButton, filter === item.id && styles.filterButtonActive]}
            >
              <Text style={[styles.filterText, filter === item.id && styles.filterTextActive]}>
                {item.label}
              </Text>
            </FluidPressable>
          ))}
        </View>

        {toolsVisible ? (
          <View style={styles.toolPanel}>
            <Text style={styles.toolLabel}>处理状态</Text>
            {(["all", "pending", "processed"] as const).map((item) => (
              <FluidPressable
                key={item}
                onPress={() => setStatusFilter(item)}
                style={[styles.toolChip, statusFilter === item && styles.toolChipActive]}
              >
                <Text style={[styles.toolChipText, statusFilter === item && styles.toolChipTextActive]}>
                  {item === "all" ? "全部" : item === "pending" ? "处理中" : "已处理"}
                </Text>
              </FluidPressable>
            ))}
          </View>
        ) : null}

        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            共 <Text style={styles.summaryCount}>{visibleRecords.length}</Text> 条反馈记录
          </Text>
          <FluidPressable onPress={() => setDescending((value) => !value)} style={styles.sortButton}>
            <Text style={styles.sortText}>{descending ? "最新提交" : "最早提交"}</Text>
            <Ionicons color="#9A948B" name={descending ? "chevron-down" : "chevron-up"} size={15} />
          </FluidPressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {visibleRecords.map((record) => {
            const category = CATEGORY_CONFIG[record.category];
            const feedback = FEEDBACK_CONFIG[record.feedback];
            return (
              <View key={record.id} style={styles.card}>
                <Image
                  resizeMode={record.category === "ceramic" ? "contain" : "cover"}
                  source={category.image}
                  style={[
                    styles.cardImage,
                    { width: imageWidth },
                    record.category === "face" && styles.faceImage,
                  ]}
                />
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.categoryRow}>
                      <Ionicons color={category.color} name="scan-circle-outline" size={16} />
                      <Text style={[styles.categoryText, { color: category.color }]}>{category.label}</Text>
                    </View>
                    <View style={styles.statusTag}>
                      <Text style={styles.statusText}>{record.status === "pending" ? "处理中" : "已处理"}</Text>
                    </View>
                  </View>
                  <Text numberOfLines={2} style={styles.resultText}>{record.result}</Text>
                  <Text style={styles.pathLabel}>原识读路径</Text>
                  <View style={styles.feedbackRow}>
                    <View style={[styles.feedbackTag, { backgroundColor: `${feedback.color}24`, borderColor: feedback.color }]}> 
                      <Text style={[styles.feedbackText, { color: feedback.color }]}>{feedback.label}</Text>
                    </View>
                    <Text style={styles.feedbackLabel}>反馈类型</Text>
                  </View>
                  <Text numberOfLines={2} style={styles.feedbackDetail}>{feedback.detail}</Text>
                  <View style={styles.cardBottomRow}>
                    <Text style={styles.submitTime}>提交时间：{record.submittedAt}</Text>
                    <FluidPressable
                      onPress={() =>
                        router.push({ pathname: "/recognition-result", params: { category: record.category } })
                      }
                      style={styles.viewButton}
                    >
                      <Text style={styles.viewText}>查看识读结果</Text>
                      <Ionicons color={GOLD_LIGHT} name="chevron-forward" size={15} />
                    </FluidPressable>
                  </View>
                </View>
              </View>
            );
          })}

          {visibleRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons color="#625D55" name="chatbox-ellipses-outline" size={42} />
              <Text style={styles.emptyTitle}>暂无反馈记录</Text>
              <Text style={styles.emptyText}>在智能识读结果页提交反馈后，会立即同步到这里。</Text>
            </View>
          ) : (
            <View style={styles.footerCard}>
              <Ionicons color={GOLD_LIGHT} name="sparkles-outline" size={22} />
              <View style={styles.footerCopy}>
                <Text style={styles.footerTitle}>你的反馈将用于后续模型评估与优化</Text>
                <Text style={styles.footerText}>感谢你的参与，让文遗智识变得更智能、更准确</Text>
              </View>
              <Ionicons color={GOLD_LIGHT} name="chevron-forward" size={18} />
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#10100F", borderColor: "rgba(255,255,255,0.14)", borderRadius: 14, borderWidth: 1, flexDirection: "row", height: 168, overflow: "hidden" },
  cardBody: { flex: 1, paddingBottom: 8, paddingHorizontal: 10, paddingTop: 9 },
  cardBottomRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 7 },
  cardImage: { backgroundColor: "#080808", height: "100%" },
  cardTopRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  categoryRow: { alignItems: "center", flexDirection: "row", gap: 5 },
  categoryText: { fontSize: 10 },
  content: { gap: 9, paddingBottom: 26, paddingHorizontal: 18 },
  emptyState: { alignItems: "center", justifyContent: "center", minHeight: 510, paddingHorizontal: 42 },
  emptyText: { color: "#6D6860", fontSize: 11, lineHeight: 18, marginTop: 9, textAlign: "center" },
  emptyTitle: { color: "#CEC5B7", fontFamily: "serif", fontSize: 18, marginTop: 16 },
  faceImage: { transform: [{ scaleX: -1 }] },
  feedbackDetail: { color: "#A09A91", fontSize: 9.2, lineHeight: 14, marginTop: 5 },
  feedbackLabel: { color: "#807A72", fontSize: 9.5 },
  feedbackRow: { alignItems: "center", flexDirection: "row", gap: 7, marginTop: 5 },
  feedbackTag: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
  feedbackText: { fontSize: 9.5 },
  filterButton: { alignItems: "center", flex: 1, justifyContent: "center" },
  filterButtonActive: { backgroundColor: "#A78657", borderRadius: 21 },
  filterRow: { borderColor: "rgba(255,255,255,0.1)", borderRadius: 23, borderWidth: 1, flexDirection: "row", height: 44, marginHorizontal: 18 },
  filterText: { color: "#A39D94", fontSize: 11 },
  filterTextActive: { color: "#FFF8ED" },
  footerCard: { alignItems: "center", backgroundColor: "#12110F", borderColor: "rgba(214,170,91,0.25)", borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 11, marginTop: 2, padding: 14 },
  footerCopy: { flex: 1 },
  footerText: { color: "#777168", fontSize: 9.5, marginTop: 5 },
  footerTitle: { color: "#D9CEBD", fontFamily: "serif", fontSize: 12.5 },
  frame: { flex: 1, overflow: "hidden" },
  header: { alignItems: "center", flexDirection: "row", height: 68, paddingHorizontal: 14 },
  headerArtwork: { height: 180, opacity: 0.17, position: "absolute", right: 0, top: 0, width: "52%" },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerShade: { backgroundColor: "rgba(0,0,0,0.25)", height: 180, left: 0, position: "absolute", right: 0, top: 0 },
  headerTitle: { color: "#F3ECE0", flex: 1, fontFamily: "serif", fontSize: 22, textAlign: "center" },
  pathLabel: { color: "#716C64", fontSize: 9.2, marginTop: 3 },
  resultText: { color: "#E5DDD1", fontFamily: "serif", fontSize: 11, lineHeight: 16, marginTop: 5 },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  sortButton: { alignItems: "center", flexDirection: "row", gap: 5 },
  sortText: { color: "#9A948B", fontSize: 10.5 },
  statusTag: { backgroundColor: "rgba(121,145,126,0.12)", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { color: "#8AAA92", fontSize: 8.5 },
  submitTime: { color: "#817B73", fontSize: 8.8 },
  summaryCount: { color: GOLD_LIGHT },
  summaryRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 15 },
  summaryText: { color: "#B5AEA4", fontSize: 11.5 },
  toolChip: { borderColor: "rgba(255,255,255,0.12)", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 5 },
  toolChipActive: { backgroundColor: "rgba(214,170,91,0.13)", borderColor: GOLD },
  toolChipText: { color: "#858078", fontSize: 9 },
  toolChipTextActive: { color: GOLD_LIGHT },
  toolLabel: { color: "#9A948B", fontSize: 9.5, marginRight: 4 },
  toolPanel: { alignItems: "center", backgroundColor: "#0D0D0C", borderBottomColor: "rgba(255,255,255,0.08)", borderBottomWidth: 1, flexDirection: "row", gap: 7, paddingHorizontal: 18, paddingVertical: 9 },
  viewButton: { alignItems: "center", borderColor: GOLD, borderRadius: 9, borderWidth: 1, flexDirection: "row", gap: 3, height: 27, paddingHorizontal: 7 },
  viewText: { color: GOLD_LIGHT, fontSize: 9.5 },
});
