import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Animated,
  Image,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Line,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

import { FluidPressable } from "@/components/tiedye-ui";
import { QueryState } from "@/components/query-state";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type KnowledgeTheme } from "@/services/data";
import { getAppFrameWidth } from "@/utils/layout";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EAC985";
const RELATED_SEARCHES = ["清代青花龙纹瓷器", "刺绣云纹寓意", "关羽脸谱与忠勇"];

function HeaderShade() {
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="knowledge-header-shade" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.12" />
          <Stop offset="0.72" stopColor="#000000" stopOpacity="0.48" />
          <Stop offset="1" stopColor="#000000" stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="knowledge-left-shade" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.78" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#knowledge-header-shade)" height="100%" width="100%" />
      <Rect fill="url(#knowledge-left-shade)" height="100%" width="100%" />
    </Svg>
  );
}

function ConceptThumb({ text }: { text: string }) {
  return (
    <View style={styles.conceptThumb}>
      <View style={styles.conceptRing} />
      <Text style={styles.conceptText}>{text}</Text>
    </View>
  );
}

function KnowledgeGraph({ labels }: { labels: NonNullable<KnowledgeTheme["graph"]> }) {
  const [center, topLeft, bottomLeft, topRight, bottomRight] = labels;

  return (
    <Svg style={styles.graphCanvas} viewBox="0 0 360 205">
      <Line stroke="rgba(214,170,91,0.42)" strokeWidth="1" x1="180" x2="64" y1="105" y2="48" />
      <Line stroke="rgba(101,135,169,0.45)" strokeWidth="1" x1="180" x2="58" y1="105" y2="164" />
      <Line stroke="rgba(214,170,91,0.45)" strokeWidth="1" x1="180" x2="298" y1="105" y2="48" />
      <Line stroke="rgba(164,79,54,0.52)" strokeWidth="1" x1="180" x2="302" y1="105" y2="164" />
      <Circle cx="122" cy="76" fill="#C6A660" r="3" />
      <Circle cx="120" cy="134" fill="#6383A4" r="3" />
      <Circle cx="240" cy="76" fill="#C6A660" r="3" />
      <Circle cx="242" cy="134" fill="#9E4D36" r="3" />

      <Circle cx="180" cy="105" fill="#3B1D16" r="48" stroke="#9F5136" strokeWidth="1.5" />
      <Circle cx="64" cy="48" fill="#18251D" r="35" stroke="#63836D" strokeWidth="1.3" />
      <Circle cx="58" cy="164" fill="#151F2D" r="35" stroke="#58779A" strokeWidth="1.3" />
      <Circle cx="298" cy="48" fill="#2E2516" r="38" stroke="#A5803F" strokeWidth="1.3" />
      <Circle cx="302" cy="164" fill="#321B16" r="38" stroke="#9E4D36" strokeWidth="1.3" />

      <SvgText fill="#E7B071" fontSize="13" textAnchor="middle" x="180" y="110">
        {center}
      </SvgText>
      <SvgText fill="#C4D5C8" fontSize="11" textAnchor="middle" x="64" y="52">
        {topLeft}
      </SvgText>
      <SvgText fill="#B7C9DF" fontSize="11" textAnchor="middle" x="58" y="168">
        {bottomLeft}
      </SvgText>
      <SvgText fill="#E0C281" fontSize="11" textAnchor="middle" x="298" y="52">
        {topRight}
      </SvgText>
      <SvgText fill="#D49A83" fontSize="11" textAnchor="middle" x="302" y="168">
        {bottomRight}
      </SvgText>
    </Svg>
  );
}

export default function KnowledgeExploreScreen() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const [query, setQuery] = useState(q ?? "");
  const [submittedQuery, setSubmittedQuery] = useState(q?.trim() || "关羽脸谱与忠勇");
  const transition = useRef(new Animated.Value(1)).current;
  const loadTheme = useCallback(() => heritageData.getKnowledgeTheme(submittedQuery), [submittedQuery]);
  const { data: theme, error, loading, reload } = useDataQuery<KnowledgeTheme | null>(loadTheme, null);

  const runSearch = useCallback(
    (nextQuery: string) => {
      Keyboard.dismiss();
      const term = nextQuery.trim() || q?.trim() || "关羽脸谱与忠勇";
      if (term === submittedQuery) {
        void reload();
        return;
      }
      Animated.timing(transition, {
        duration: 110,
        toValue: 0,
        useNativeDriver: true,
      }).start(() => {
        setSubmittedQuery(term);
        transition.setValue(0);
        Animated.spring(transition, {
          bounciness: 4,
          speed: 18,
          toValue: 1,
          useNativeDriver: true,
        }).start();
      });
    },
    [q, reload, submittedQuery, transition],
  );

  const selectRelated = (item: string) => {
    setQuery(item);
    runSearch(item);
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <Animated.View
          pointerEvents="none"
          style={[
            styles.headerArtwork,
            {
              opacity: transition,
              transform: [
                {
                  scale: transition.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1.04, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {theme ? <Image resizeMode="cover" source={theme.background} style={styles.headerImage} /> : null}
          <HeaderShade />
        </Animated.View>

        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons color={GOLD_LIGHT} name="arrow-back" size={24} />
          </FluidPressable>
          <Text style={styles.headerTitle}>知识探索</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.searchBox}>
            <Ionicons color={GOLD_LIGHT} name="search-outline" size={22} />
            <TextInput
              onChangeText={setQuery}
              onSubmitEditing={() => runSearch(query)}
              placeholder="试试：红色脸谱为什么代表忠勇？"
              placeholderTextColor="#8A847A"
              returnKeyType="search"
              style={styles.searchInput}
              value={query}
            />
            <FluidPressable onPress={() => runSearch(query)} style={styles.searchAction}>
              <Ionicons color={GOLD_LIGHT} name="scan-outline" size={23} />
            </FluidPressable>
          </View>

          <View style={styles.relatedRow}>
            {RELATED_SEARCHES.map((item, index) => (
              <View key={item} style={styles.relatedSlot}>
                <FluidPressable onPress={() => selectRelated(item)} style={styles.relatedButton}>
                  <Text numberOfLines={1} style={styles.relatedText}>
                    {item}
                  </Text>
                </FluidPressable>
                {index < RELATED_SEARCHES.length - 1 ? <View style={styles.relatedDivider} /> : null}
              </View>
            ))}
          </View>

          {error ? <QueryState message={error} onRetry={() => void reload()} state="error" /> : null}
          {!error && loading ? <QueryState message="正在查询知识内容" state="loading" /> : null}
          {!error && !loading && theme && !theme.cards.length ? (
            <QueryState message="没有找到相关条目，试试更短的关键词。" state="empty" />
          ) : null}

          {!loading && !error && theme && theme.cards.length > 0 ? <Animated.View
            style={{
              opacity: transition,
              transform: [
                {
                  translateY: transition.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            }}
          >
            {theme.summary ? <View style={styles.summaryCard}>
              <View style={styles.summaryTitleRow}>
                <Ionicons color={GOLD_LIGHT} name="sparkles-outline" size={23} />
                <Text style={styles.summaryTitle}>智能摘要</Text>
              </View>
              <Text style={styles.summaryText}>{theme.summary}</Text>
              <Ionicons color={GOLD_LIGHT} name="sparkles" size={18} style={styles.summarySparkle} />
            </View> : null}

            <View style={styles.resultList}>
              {theme.cards.map((card) => (
                <View key={card.id ?? card.title} style={styles.resultCard}>
                  {card.conceptText ? (
                    <ConceptThumb text={card.conceptText} />
                  ) : (
                    <Image resizeMode="cover" source={card.image} style={styles.resultImage} />
                  )}
                  <View style={styles.resultCopy}>
                    <View style={styles.resultHeadingRow}>
                      <Text numberOfLines={1} style={styles.resultTitle}>
                        {card.title}
                      </Text>
                    </View>
                    <View style={[styles.resultTag, styles[`resultTag_${card.tone}`]]}>
                      <Text style={[styles.resultTagText, styles[`resultTagText_${card.tone}`]]}>
                        {card.label}
                      </Text>
                    </View>
                    <Text style={styles.resultDescription}>
                      {card.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {theme.graph ? <View style={styles.graphCard}>
              <View style={styles.graphHeader}>
                <View style={styles.graphTitleRow}>
                  <Ionicons color={GOLD_LIGHT} name="git-network-outline" size={20} />
                  <Text style={styles.graphTitle}>关联图谱</Text>
                </View>
              </View>
              <KnowledgeGraph labels={theme.graph} />
            </View> : null}
          </Animated.View> : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: "center",
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  conceptRing: {
    borderColor: "rgba(187,99,63,0.32)",
    borderRadius: 999,
    borderWidth: 1,
    height: 78,
    position: "absolute",
    width: 78,
  },
  conceptText: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 25,
    lineHeight: 28,
    textAlign: "center",
  },
  conceptThumb: {
    alignItems: "center",
    backgroundColor: "#24140F",
    borderColor: "rgba(164,80,51,0.5)",
    borderRadius: 12,
    borderWidth: 1,
    height: 82,
    justifyContent: "center",
    overflow: "hidden",
    width: 82,
  },
  content: {
    paddingBottom: 28,
    paddingHorizontal: 18,
    paddingTop: 68,
  },
  frame: {
    flex: 1,
    overflow: "hidden",
  },
  graphCanvas: {
    height: 205,
    width: "100%",
  },
  graphCard: {
    backgroundColor: "rgba(16,16,16,0.95)",
    borderColor: "rgba(214,170,91,0.18)",
    borderRadius: 15,
    borderWidth: 1,
    marginTop: 9,
    overflow: "hidden",
    paddingHorizontal: 13,
    paddingTop: 13,
  },
  graphHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  graphTitle: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 16,
    letterSpacing: 1,
  },
  graphTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 58,
    justifyContent: "space-between",
    paddingHorizontal: 17,
    position: "absolute",
    top: 0,
    width: "100%",
    zIndex: 2,
  },
  headerArtwork: {
    height: 184,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  headerImage: {
    height: "100%",
    transform: [{ scaleX: -1 }],
    width: "100%",
  },
  headerSpacer: {
    width: 38,
  },
  headerTitle: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 22,
    letterSpacing: 2,
  },
  loadingState: { alignItems: "center", justifyContent: "center" },
  relatedButton: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minHeight: 38,
    paddingHorizontal: 5,
  },
  relatedDivider: {
    backgroundColor: "rgba(214,170,91,0.2)",
    height: 17,
    width: 1,
  },
  relatedRow: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 16,
    marginTop: 9,
  },
  relatedSlot: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
  },
  relatedText: {
    color: "#A8A198",
    fontSize: 10.5,
    textAlign: "center",
  },
  resultCard: {
    alignItems: "center",
    backgroundColor: "rgba(17,17,17,0.97)",
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 14,
    minHeight: 108,
    padding: 11,
  },
  resultCopy: {
    flex: 1,
    minWidth: 0,
  },
  resultDescription: {
    color: "#A8A198",
    fontSize: 11.5,
    lineHeight: 18,
    marginTop: 7,
  },
  resultHeadingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "space-between",
  },
  resultImage: {
    backgroundColor: "#0B0B0B",
    borderRadius: 12,
    height: 82,
    width: 82,
  },
  resultList: {
    gap: 8,
    marginTop: 8,
  },
  resultTag: {
    alignSelf: "flex-start",
    borderRadius: 4,
    borderWidth: 1,
    marginTop: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  resultTag_gold: {
    borderColor: "rgba(214,170,91,0.55)",
  },
  resultTag_green: {
    borderColor: "rgba(105,144,114,0.55)",
  },
  resultTag_red: {
    borderColor: "rgba(172,83,57,0.58)",
  },
  resultTagText: {
    fontSize: 9.5,
  },
  resultTagText_gold: {
    color: GOLD_LIGHT,
  },
  resultTagText_green: {
    color: "#93B69B",
  },
  resultTagText_red: {
    color: "#C67C62",
  },
  resultTitle: {
    color: "#F0E9DD",
    flex: 1,
    fontFamily: "serif",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  safe: {
    alignItems: "center",
    backgroundColor: "#000000",
    flex: 1,
  },
  serviceNotice: { color: "#8A847A", fontSize: 11, marginBottom: 8, textAlign: "center" },
  searchAction: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  searchBox: {
    alignItems: "center",
    backgroundColor: "rgba(17,17,17,0.96)",
    borderColor: "rgba(214,170,91,0.7)",
    borderRadius: 11,
    borderWidth: 1.2,
    flexDirection: "row",
    height: 57,
    paddingLeft: 14,
    paddingRight: 5,
    shadowColor: GOLD,
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  searchInput: {
    color: "#EEE7DB",
    flex: 1,
    fontSize: 13,
    marginLeft: 10,
    minWidth: 0,
  },
  summaryCard: {
    backgroundColor: "rgba(17,17,17,0.97)",
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 15,
    borderWidth: 1,
    minHeight: 130,
    overflow: "hidden",
    padding: 17,
  },
  summarySparkle: {
    bottom: 11,
    position: "absolute",
    right: 11,
  },
  summaryText: {
    color: "#B8B0A5",
    fontSize: 12,
    lineHeight: 21,
    marginTop: 12,
    paddingRight: 8,
  },
  summaryTitle: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 17,
    letterSpacing: 1,
  },
  summaryTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
});
