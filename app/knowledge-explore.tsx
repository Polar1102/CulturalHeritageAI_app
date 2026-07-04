import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Animated,
  Image,
  ImageSourcePropType,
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

const DESIGN_RATIO = 9 / 19.5;
const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EAC985";
const FACE_IMAGE = require("@/assets/images/heritage-home-mask.png");
const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const EMBROIDERY_IMAGE = require("@/assets/images/plaza-suzhou-embroidery.png");

type ThemeKey = "face" | "ceramic" | "embroidery";

type ResultCard = {
  description: string;
  image?: ImageSourcePropType;
  label: string;
  title: string;
  tone: "gold" | "green" | "red";
  conceptText?: string;
};

type KnowledgeTheme = {
  background: ImageSourcePropType;
  cards: ResultCard[];
  graph: [string, string, string, string, string];
  summary: string;
};

const RELATED_SEARCHES = ["清代青花龙纹瓷器", "刺绣云纹寓意", "关羽脸谱与忠勇"];

// The API can replace this map directly once search and knowledge-graph endpoints are ready.
const KNOWLEDGE_THEMES: Record<ThemeKey, KnowledgeTheme> = {
  face: {
    background: FACE_IMAGE,
    summary:
      "红色在传统文化中象征正气与力量，代表赤胆忠心与无畏勇武。在京剧脸谱艺术中，红色用于塑造关羽等忠勇人物形象，凸显其刚烈正直、重义守信的性格特征，深受观众认同与敬仰。",
    cards: [
      {
        description: "解析关羽脸谱的色彩、图案与象征意义，理解红色脸谱背后的文化逻辑。",
        image: FACE_IMAGE,
        label: "知识卡片",
        title: "关羽脸谱解析",
        tone: "gold",
      },
      {
        description: "清代官窑青花云龙纹典型器，纹饰寓意祥瑞威仪，体现皇家审美与工艺高度。",
        image: VASE_IMAGE,
        label: "相关作品",
        title: "清代青花云龙盘",
        tone: "green",
      },
      {
        conceptText: "忠\n勇",
        description: "中国传统文化中推崇的重要价值取向，体现忠诚、勇敢与担当的精神内核。",
        label: "文化概念",
        title: "忠勇意象",
        tone: "red",
      },
    ],
    graph: ["关羽脸谱", "青花瓷", "云纹", "忠勇精神", "三国文化"],
  },
  ceramic: {
    background: VASE_IMAGE,
    summary:
      "青花瓷以钴料在瓷胎上绘制纹样，经透明釉覆盖后高温烧成。清代青花器在胎釉、发色与构图上趋于成熟，龙纹常与云气、海水等组合，既体现秩序与威仪，也承载祈福纳祥的文化愿望。",
    cards: [
      {
        description: "从胎釉、青花发色与器型入手，理解清代青花瓷的典型鉴识特征。",
        image: VASE_IMAGE,
        label: "知识卡片",
        title: "清代青花瓷鉴识",
        tone: "gold",
      },
      {
        description: "云龙纹以流动云气衬托龙形，构成传统器物中极具代表性的祥瑞图式。",
        image: VASE_IMAGE,
        label: "相关作品",
        title: "青花云龙纹梅瓶",
        tone: "green",
      },
      {
        conceptText: "祥\n瑞",
        description: "器物纹样借自然形象表达平安、昌盛与秩序，是传统造物中的核心寓意。",
        label: "文化概念",
        title: "祥瑞意象",
        tone: "red",
      },
    ],
    graph: ["青花瓷", "清代", "景德镇", "云龙纹", "钴料"],
  },
  embroidery: {
    background: EMBROIDERY_IMAGE,
    summary:
      "传统刺绣以针线塑造纹样与层次，云纹因形态流动、寓意吉祥而被广泛使用。不同绣种通过套针、抢针、平针等技法表现细腻过渡，使花鸟、云气与祥瑞主题在织物上形成独特的地域风格。",
    cards: [
      {
        description: "识别传统刺绣中的针法、构图和丝线光泽，理解不同绣种的表现方式。",
        image: EMBROIDERY_IMAGE,
        label: "知识卡片",
        title: "传统刺绣针法解析",
        tone: "gold",
      },
      {
        description: "花鸟题材通过细密丝线与层次晕染，呈现苏绣清雅、细腻的艺术特征。",
        image: EMBROIDERY_IMAGE,
        label: "相关作品",
        title: "苏绣花鸟图屏风",
        tone: "green",
      },
      {
        conceptText: "如\n意",
        description: "云纹以舒展连续的形态象征祥瑞绵延，常与花鸟、瑞兽共同构成吉祥图案。",
        label: "文化概念",
        title: "云纹寓意",
        tone: "red",
      },
    ],
    graph: ["刺绣云纹", "苏绣", "花鸟", "吉祥寓意", "丝线技法"],
  },
};

function resolveTheme(query: string): ThemeKey {
  if (/瓷|青花|龙纹|器物/.test(query)) return "ceramic";
  if (/绣|刺绣|云纹|丝线/.test(query)) return "embroidery";
  return "face";
}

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

function KnowledgeGraph({ labels }: { labels: KnowledgeTheme["graph"] }) {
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
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);
  const [query, setQuery] = useState("");
  const [themeKey, setThemeKey] = useState<ThemeKey>("face");
  const transition = useRef(new Animated.Value(1)).current;
  const theme = KNOWLEDGE_THEMES[themeKey];

  const runSearch = useCallback(
    (nextQuery: string) => {
      Keyboard.dismiss();
      const nextTheme = resolveTheme(nextQuery);
      Animated.timing(transition, {
        duration: 110,
        toValue: 0,
        useNativeDriver: true,
      }).start(() => {
        setThemeKey(nextTheme);
        transition.setValue(0);
        Animated.spring(transition, {
          bounciness: 4,
          speed: 18,
          toValue: 1,
          useNativeDriver: true,
        }).start();
      });
    },
    [transition],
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
          <Image resizeMode="cover" source={theme.background} style={styles.headerImage} />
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

          <Animated.View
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
            <View style={styles.summaryCard}>
              <View style={styles.summaryTitleRow}>
                <Ionicons color={GOLD_LIGHT} name="sparkles-outline" size={23} />
                <Text style={styles.summaryTitle}>智能摘要</Text>
              </View>
              <Text style={styles.summaryText}>{theme.summary}</Text>
              <Ionicons color={GOLD_LIGHT} name="sparkles" size={18} style={styles.summarySparkle} />
            </View>

            <View style={styles.resultList}>
              {theme.cards.map((card) => (
                <FluidPressable key={card.title} onPress={() => undefined} style={styles.resultCard}>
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
                      <Ionicons color={GOLD_LIGHT} name="chevron-forward" size={19} />
                    </View>
                    <View style={[styles.resultTag, styles[`resultTag_${card.tone}`]]}>
                      <Text style={[styles.resultTagText, styles[`resultTagText_${card.tone}`]]}>
                        {card.label}
                      </Text>
                    </View>
                    <Text numberOfLines={2} style={styles.resultDescription}>
                      {card.description}
                    </Text>
                  </View>
                </FluidPressable>
              ))}
            </View>

            <FluidPressable onPress={() => router.push("/knowledge-graph")} style={styles.graphCard}>
              <View style={styles.graphHeader}>
                <View style={styles.graphTitleRow}>
                  <Ionicons color={GOLD_LIGHT} name="git-network-outline" size={20} />
                  <Text style={styles.graphTitle}>关联图谱</Text>
                </View>
                <Ionicons color={GOLD_LIGHT} name="chevron-forward" size={19} />
              </View>
              <KnowledgeGraph labels={theme.graph} />
            </FluidPressable>
          </Animated.View>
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
