import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { recognitionApi } from "@/api";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { RecognitionFlowSteps, RecognitionPhoto } from "@/components/recognition-flow";
import { QueryState } from "@/components/query-state";
import { mobileTheme as ui } from "@/constants/mobile-theme";

import {
  type FeedbackValue,
  useFeedbackHistory,
} from "@/components/feedback-context";
import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { ANALYSIS_STEPS, normalizeRecognitionCategory, RECOGNITION_CATEGORIES } from "@/constants/recognition";
import { useDataQuery } from "@/hooks/use-data-query";
import { dataSourceMode, heritageData, type RecognitionResultView } from "@/services/data";

export default function RecognitionResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; sessionId?: string; uri?: string }>();
  const { submitFeedback } = useFeedbackHistory();
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackValue | null>(null);
  const [feedbackError, setFeedbackError] = useState("");
  const savingFeedback = useRef(false);
  const sessionId = useRef(params.sessionId ?? `feedback-${Date.now()}`);
  const normalizedCategory = normalizeRecognitionCategory(params.category);
  const loadResult = useCallback(
    async () => {
      const result = await heritageData.getRecognitionResult(params.sessionId, normalizedCategory);
      return params.uri && params.uri !== "demo"
        ? { ...result, image: { uri: params.uri } }
        : result;
    },
    [normalizedCategory, params.sessionId, params.uri],
  );
  const { data: result, error, reload } = useDataQuery<RecognitionResultView | null>(loadResult, null);

  if (!result) {
    return (
      <HeritageScreen usePhoneWidth>
        <HeritageHeader onBack={() => router.replace("/recognition")} title="识读结果" />
        <RecognitionFlowSteps current={3} />
        <QueryState message={error ?? "正在加载识读结果"} state={error ? "error" : "loading"}
          onRetry={() => void reload()} />
      </HeritageScreen>
    );
  }

  const categoryLabel = RECOGNITION_CATEGORIES.find((item) => item.id === result.category)?.label;
  const attributeLabels = ANALYSIS_STEPS[result.category];
  const knowledgeQuery = [...result.primary].reverse().find((value) => value !== "未知") ?? categoryLabel;

  const handleFeedback = async (value: FeedbackValue) => {
    if (savingFeedback.current) return;
    savingFeedback.current = true;
    setFeedbackError("");
    try {
      if (dataSourceMode === "api") await recognitionApi.submitFeedback(result.id, value);
    } catch (reason) {
      setFeedbackError(reason instanceof Error ? reason.message : "反馈提交失败，请重试");
      return;
    } finally {
      savingFeedback.current = false;
    }
    const now = new Date();
    const pad = (part: number) => String(part).padStart(2, "0");
    setFeedback(value);
    submitFeedback({
      category: result.category,
      confidence: result.confidence,
      feedback: value,
      id: dataSourceMode === "api" ? result.id : sessionId.current,
      result: result.primary.join(" / "),
      submittedAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      submittedTimestamp: now.getTime(),
    });
  };

  return (
    <HeritageScreen usePhoneWidth>
      <HeritageHeader
        onBack={() => router.replace("/recognition")}
        title="识读结果"
      />
      <RecognitionFlowSteps current={3} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <RecognitionPhoto source={result.image} />

        <View style={styles.resultCard}>
          <Text style={styles.cardEyebrow}>{dataSourceMode === "mock" ? "示例结果" : "最可能结果"}</Text>
          <View style={styles.primaryResultRow}>
            <Text style={styles.primaryResult}>{categoryLabel}</Text>
            <View style={styles.confidenceWrap}>
              <Text style={styles.confidence}>{result.confidence}</Text>
              <Text style={styles.confidenceLabel}>参考分／100</Text>
            </View>
          </View>
          {result.primary.map((value, index) => (
            <View key={index} style={styles.alternativeRow}>
              <Text style={styles.attributeLabel}>{attributeLabels[index]?.title}</Text>
              <Text style={styles.alternativeLabel}>{value}</Text>
            </View>
          ))}
          {result.alternatives.length ? (
            <HeritagePressable accessibilityState={{ expanded: showAlternatives }}
              onPress={() => setShowAlternatives((open) => !open)} style={styles.alternativeRow}>
              <Text style={styles.secondaryActionText}>{showAlternatives ? "收起其他可能" : "查看其他可能"}</Text>
              <Ionicons color={heritageColors.gold} name={showAlternatives ? "chevron-up" : "chevron-down"} size={16} />
            </HeritagePressable>
          ) : null}
          {showAlternatives && result.alternatives.map((alternative, index) => (
            <View key={alternative.label} style={styles.alternativeRow}>
              <View style={styles.rankCircle}>
                <Text style={styles.rankText}>{index + 2}</Text>
              </View>
              <Text style={styles.alternativeLabel}>
                {alternative.label}
              </Text>
              <Text style={styles.alternativeConfidence}>{alternative.confidence} 分</Text>
            </View>
          ))}
        </View>

        {result.summaries[0] ? (
          <View style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>{result.summaries[0].title}</Text>
            <Text style={styles.summaryDetail}>{result.summaries[0].detail}</Text>
          </View>
        ) : null}
        <View style={styles.bottomActions}>
          <HeritagePressable
            onPress={() => router.push({
              pathname: "/knowledge-explore",
              params: { q: knowledgeQuery },
            })}
            style={styles.primaryAction}
          >
            <Ionicons color="#17130C" name="reader-outline" size={20} />
            <Text style={styles.primaryActionText}>探索相关知识</Text>
          </HeritagePressable>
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
          {feedbackError || feedback ? (
            <Text style={styles.feedbackSaved}>{feedbackError || "反馈已记录，可在个人中心查看"}</Text>
          ) : null}
        </View>
        <HeritagePressable onPress={() => router.replace("/recognition")} style={styles.retryButton}>
          <Ionicons color={ui.color.accent} name="refresh" size={18} />
          <Text style={styles.retryText}>识读另一张照片</Text>
        </HeritagePressable>

      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  alternativeConfidence: { color: "#AAA49A", fontFamily: "serif", fontSize: 13 },
  alternativeLabel: { color: ui.color.muted, flex: 1, fontSize: ui.size.caption },
  attributeLabel: { color: ui.color.text, minWidth: 58, fontSize: ui.size.caption },
  alternativeRow: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 14 },
  bottomActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  cardEyebrow: { color: "#C7BCA9", fontSize: 12, letterSpacing: 1 },
  confidence: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 25 },
  confidenceLabel: { color: "#736E66", fontSize: 10, marginTop: 2 },
  confidenceWrap: { alignItems: "center", width: 72 },
  content: { gap: ui.space.gap, paddingBottom: 24, paddingHorizontal: ui.space.gutter },
  favoriteButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  feedbackButton: {
    alignItems: "center",
    borderColor: "#3B3833",
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 4,
    minHeight: ui.size.touch,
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
  feedbackText: { color: ui.color.muted, fontSize: 12 },
  feedbackTextSelected: { color: heritageColors.goldLight },
  loadingState: { alignItems: "center", flex: 1, justifyContent: "center" },
  loadingText: { color: "#77736C", fontSize: 12, marginTop: 12 },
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
    fontSize: 19,
    lineHeight: 27,
  },
  primaryResultRow: { alignItems: "flex-start", flexDirection: "row", gap: 8, marginTop: 8 },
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
    backgroundColor: ui.color.surface,
    borderColor: ui.color.border,
    borderRadius: ui.radius.card,
    borderWidth: 1,
    padding: ui.space.card,
  },
  resultDivider: { backgroundColor: "#34312C", height: 1, marginTop: 15 },
  retryButton: {
    alignItems: "center",
    backgroundColor: "rgba(17,17,17,0.9)",
    borderColor: "#454039",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 7,
    minHeight: ui.size.touch,
    justifyContent: "center",
    paddingHorizontal: 13,
  },
  retryText: { color: ui.color.text, fontSize: ui.size.caption },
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
