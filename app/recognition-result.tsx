import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  type FeedbackCategory,
  type FeedbackValue,
  useFeedbackHistory,
} from "@/components/feedback-context";
import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { normalizeRecognitionCategory, RECOGNITION_DEMO_RESULT } from "@/constants/recognition";

const RESULT_IMAGE = require("@/assets/images/recognition-demo-vase.png");

const FEEDBACK_RESULTS: Record<FeedbackCategory, { confidence: number; path: string }> = {
  ceramic: { confidence: 86, path: "清代 / 景德镇窑 / 青花 / 梅瓶 / 缠枝莲纹" },
  embroidery: { confidence: 88, path: "苏绣 / 平针绣 / 花鸟 / 团扇构图" },
  face: { confidence: 90, path: "整脸 / 红色 / 关羽" },
};

export default function RecognitionResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; sessionId?: string }>();
  const { submitFeedback } = useFeedbackHistory();
  const [favorite, setFavorite] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackValue | null>(null);
  const sessionId = useRef(params.sessionId ?? `feedback-${Date.now()}`);
  const result = RECOGNITION_DEMO_RESULT;
  const normalizedCategory = normalizeRecognitionCategory(params.category);
  const feedbackCategory: FeedbackCategory =
    normalizedCategory === "auto" ? "ceramic" : normalizedCategory;

  const handleFeedback = (value: FeedbackValue) => {
    const now = new Date();
    const pad = (part: number) => String(part).padStart(2, "0");
    setFeedback(value);
    submitFeedback({
      category: feedbackCategory,
      confidence: FEEDBACK_RESULTS[feedbackCategory].confidence,
      feedback: value,
      id: sessionId.current,
      result: FEEDBACK_RESULTS[feedbackCategory].path,
      submittedAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      submittedTimestamp: now.getTime(),
    });
  };

  return (
    <HeritageScreen>
      <HeritageHeader
        onBack={() => router.replace("/recognition")}
        right={
          <HeritagePressable onPress={() => setFavorite((value) => !value)} style={styles.favoriteButton}>
            <Ionicons
              color={heritageColors.goldLight}
              name={favorite ? "star" : "star-outline"}
              size={27}
            />
          </HeritagePressable>
        }
        title="识读结果"
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.resultStage}>
          <Image resizeMode="contain" source={RESULT_IMAGE} style={styles.resultImage} />
          <HeritagePressable
            onPress={() => router.replace("/recognition")}
            style={styles.retryButton}
          >
            <Ionicons color={heritageColors.gold} name="refresh" size={19} />
            <Text style={styles.retryText}>重新识读</Text>
          </HeritagePressable>
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.cardEyebrow}>最可能结果 ✦</Text>
          <View style={styles.primaryResultRow}>
            <Text style={styles.primaryResult}>{result.primary.join(" / ")}</Text>
            <View style={styles.confidenceWrap}>
              <Text style={styles.confidence}>{result.confidence}%</Text>
              <Text style={styles.confidenceLabel}>置信度</Text>
            </View>
          </View>
          <View style={styles.resultDivider} />
          {result.alternatives.map((alternative, index) => (
            <View key={alternative.label} style={styles.alternativeRow}>
              <View style={styles.rankCircle}>
                <Text style={styles.rankText}>{index + 2}</Text>
              </View>
              <Text numberOfLines={1} style={styles.alternativeLabel}>
                {alternative.label}
              </Text>
              <Text style={styles.alternativeConfidence}>{alternative.confidence}%</Text>
              <Ionicons color="#777169" name="chevron-forward" size={17} />
            </View>
          ))}
        </View>

        <View style={styles.feedbackCard}>
          <Text style={styles.sectionTitle}>结果反馈</Text>
          <View style={styles.feedbackRow}>
            {([
              ["correct", "checkmark", "正确"],
              ["partial", "remove", "部分正确"],
              ["wrong", "close", "错误"],
            ] as const).map(([id, icon, label]) => {
              const selected = feedback === id;
              return (
                <HeritagePressable
                  key={id}
                  onPress={() => handleFeedback(id)}
                  style={[styles.feedbackButton, selected && styles.feedbackButtonSelected]}
                >
                  <Ionicons
                    color={selected ? heritageColors.goldLight : "#77736D"}
                    name={icon}
                    size={18}
                  />
                  <Text style={[styles.feedbackText, selected && styles.feedbackTextSelected]}>
                    {label}
                  </Text>
                </HeritagePressable>
              );
            })}
          </View>
          {feedback ? <Text style={styles.feedbackSaved}>反馈已记录，可在个人中心查看</Text> : null}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons color={heritageColors.gold} name="reader-outline" size={20} />
            <Text style={styles.sectionTitle}>知识摘要</Text>
          </View>
          {result.summaries.map((summary, index) => (
            <View key={summary.title} style={styles.summaryRow}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  color={heritageColors.gold}
                  name={index === 0 ? "flower-outline" : index === 1 ? "flask-outline" : "git-network-outline"}
                  size={20}
                />
              </View>
              <View style={styles.summaryCopy}>
                <Text style={styles.summaryTitle}>{summary.title}</Text>
                <Text style={styles.summaryDetail}>{summary.detail}</Text>
              </View>
              <Ionicons color="#777169" name="chevron-forward" size={17} />
            </View>
          ))}
        </View>

        <View style={styles.bottomActions}>
          <HeritagePressable
            onPress={() => router.push("/knowledge-explore")}
            style={styles.secondaryAction}
          >
            <Ionicons color={heritageColors.gold} name="document-text-outline" size={20} />
            <Text style={styles.secondaryActionText}>查看知识卡片</Text>
          </HeritagePressable>
          <HeritagePressable
            onPress={() => router.push("/knowledge-explore")}
            style={styles.primaryAction}
          >
            <Ionicons color="#17130C" name="git-network-outline" size={20} />
            <Text style={styles.primaryActionText}>展开图谱</Text>
          </HeritagePressable>
        </View>
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  alternativeConfidence: { color: "#AAA49A", fontFamily: "serif", fontSize: 13 },
  alternativeLabel: { color: "#AAA49A", flex: 1, fontSize: 11 },
  alternativeRow: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 14 },
  bottomActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  cardEyebrow: { color: "#C7BCA9", fontSize: 12, letterSpacing: 1 },
  confidence: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 25 },
  confidenceLabel: { color: "#736E66", fontSize: 10, marginTop: 2 },
  confidenceWrap: { alignItems: "center", width: 72 },
  content: { paddingBottom: 28, paddingHorizontal: 18 },
  favoriteButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  feedbackButton: {
    alignItems: "center",
    borderColor: "#3B3833",
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    height: 42,
    justifyContent: "center",
  },
  feedbackButtonSelected: { borderColor: heritageColors.gold },
  feedbackCard: {
    backgroundColor: heritageColors.card,
    borderColor: heritageColors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  feedbackRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  feedbackSaved: { color: "#817A70", fontSize: 10, marginTop: 10, textAlign: "center" },
  feedbackText: { color: "#77736D", fontSize: 12 },
  feedbackTextSelected: { color: heritageColors.goldLight },
  primaryAction: {
    alignItems: "center",
    backgroundColor: heritageColors.goldLight,
    borderRadius: 14,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    height: 54,
    justifyContent: "center",
  },
  primaryActionText: { color: "#17130C", fontSize: 14, fontWeight: "800" },
  primaryResult: {
    color: heritageColors.goldLight,
    flex: 1,
    fontFamily: "serif",
    fontSize: 21,
    lineHeight: 31,
  },
  primaryResultRow: { alignItems: "center", flexDirection: "row", marginTop: 12 },
  rankCircle: {
    alignItems: "center",
    borderColor: "#665A45",
    borderRadius: 13,
    borderWidth: 1,
    height: 25,
    justifyContent: "center",
    width: 25,
  },
  rankText: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 12 },
  resultCard: {
    backgroundColor: "rgba(20,20,20,0.96)",
    borderColor: "#454038",
    borderRadius: 18,
    borderWidth: 1,
    padding: 17,
  },
  resultDivider: { backgroundColor: "#34312C", height: 1, marginTop: 15 },
  resultImage: { height: "100%", width: "100%" },
  resultStage: { height: 360, position: "relative" },
  retryButton: {
    alignItems: "center",
    backgroundColor: "rgba(17,17,17,0.9)",
    borderColor: "#454039",
    borderRadius: 12,
    borderWidth: 1,
    bottom: 16,
    flexDirection: "row",
    gap: 7,
    height: 40,
    paddingHorizontal: 13,
    position: "absolute",
    right: 0,
  },
  retryText: { color: "#A29C92", fontSize: 12 },
  secondaryAction: {
    alignItems: "center",
    borderColor: heritageColors.gold,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 8,
    height: 54,
    justifyContent: "center",
  },
  secondaryActionText: { color: heritageColors.goldLight, fontSize: 13, fontWeight: "700" },
  sectionTitle: { color: "#DAD1C3", fontFamily: "serif", fontSize: 16, letterSpacing: 1 },
  summaryCard: {
    backgroundColor: heritageColors.card,
    borderColor: heritageColors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  summaryCopy: { flex: 1 },
  summaryDetail: { color: "#77736C", fontSize: 11, lineHeight: 17, marginTop: 5 },
  summaryHeader: { alignItems: "center", flexDirection: "row", gap: 8, marginBottom: 12 },
  summaryIcon: {
    alignItems: "center",
    borderColor: "#514A3E",
    borderRadius: 19,
    borderWidth: 1,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  summaryRow: { alignItems: "center", flexDirection: "row", gap: 10, marginTop: 12 },
  summaryTitle: { color: heritageColors.goldLight, fontSize: 13, fontWeight: "700" },
});
