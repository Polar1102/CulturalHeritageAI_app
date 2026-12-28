import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as HeroImage } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useAuth } from "@/components/auth-context";
import { FluidPressable, images } from "@/components/tiedye-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type RecognitionHistoryItem } from "@/services/data";
import { getAppFrameWidth } from "@/utils/layout";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#F0D18E";
const HOME_MASK = require("@/assets/images/heritage-home-mask-portrait.png");
const HISTORY_EXPANDED_LIFT = -112;

function HistoryFade() {
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="history-bottom-fade" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#000000" stopOpacity="0" />
          <Stop offset="0.42" stopColor="#000000" stopOpacity="0.24" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.96" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#history-bottom-fade)" height="100%" width="100%" />
    </Svg>
  );
}


export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isExpert } = useAuth();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height, true);
  const shortScreen = height < 660;
  const heroTop = Math.min(210, Math.max(92, height * (shortScreen ? 0.17 : 0.22)));
  const compactHero = frameWidth < 370;
  const historyLift = useRef(new Animated.Value(0)).current;
  const dragOrigin = useRef(0);
  const expandedRef = useRef(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const loadHistory = useCallback(() => heritageData.getRecognitionHistory(), []);
  const { data: historyItems } = useDataQuery(loadHistory, [] as RecognitionHistoryItem[]);

  const openHistory = useCallback(() => {
    router.push("/recognition-history");
  }, [router]);

  const settleHistory = useCallback(
    (expanded: boolean) => {
      expandedRef.current = expanded;
      setHistoryExpanded(expanded);
      Animated.spring(historyLift, {
        toValue: expanded ? HISTORY_EXPANDED_LIFT : 0,
        speed: 18,
        bounciness: 6,
        useNativeDriver: true,
      }).start();
    },
    [historyLift],
  );

  const historyPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.25,
        onPanResponderGrant: () => {
          dragOrigin.current = expandedRef.current ? HISTORY_EXPANDED_LIFT : 0;
        },
        onPanResponderMove: (_, gesture) => {
          const next = dragOrigin.current + gesture.dy * 0.82;
          historyLift.setValue(Math.max(HISTORY_EXPANDED_LIFT, Math.min(0, next)));
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy < -34 || gesture.vy < -0.38) {
            settleHistory(true);
            return;
          }
          if (gesture.dy > 34 || gesture.vy > 0.38) {
            settleHistory(false);
            return;
          }
          settleHistory(expandedRef.current);
        },
        onPanResponderTerminate: () => settleHistory(expandedRef.current),
      }),
    [historyLift, settleHistory],
  );

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <HeroImage
            contentFit="cover"
            contentPosition={{ right: "0%", top: shortScreen ? "41%" : "46%" }}
            source={HOME_MASK}
            style={styles.backgroundImage}
          />
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="home-title-scrim" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#000" stopOpacity="0.82" />
                <Stop offset="0.36" stopColor="#000" stopOpacity="0.58" />
                <Stop offset="0.64" stopColor="#000" stopOpacity="0.06" />
                <Stop offset="1" stopColor="#000" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#home-title-scrim)" />
          </Svg>
        </View>

        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandGlyph}>遗</Text>
            </View>
            <View>
              <Text style={styles.brandName}>文遗智识</Text>
              <Text style={styles.brandEnglish}>HERITAGE INSIGHT</Text>
            </View>
          </View>

          <View style={styles.topActions}>
            <FluidPressable
              onPress={() => router.push("/knowledge-explore")}
              style={styles.knowledgeButton}
            >
              <Ionicons color={GOLD_LIGHT} name="search-circle-outline" size={17} />
              <Text numberOfLines={1} style={styles.knowledgeButtonText}>
                知识探索
              </Text>
            </FluidPressable>
            <FluidPressable
              onPress={() => router.push(isAuthenticated ? "/profile" : "/login")}
              style={styles.avatarButton}
            >
              <Image source={images.avatarArtist} style={styles.avatar} />
            </FluidPressable>
          </View>
        </View>

        {isExpert ? (
          <FluidPressable
            onPress={() => router.push("/knowledge-entry-editor")}
            style={styles.expertEntry}
          >
            <Ionicons color={GOLD_LIGHT} name="create-outline" size={15} />
            <Text style={styles.expertEntryText}>知识维护</Text>
          </FluidPressable>
        ) : null}

        <View style={[styles.hero, { top: heroTop }]}>
          <View style={[styles.heroCopy, compactHero && styles.heroCopyCompact]}>
            <Text style={[styles.heroTitle, compactHero && styles.heroTitleCompact]}>让器物</Text>
            <Text style={[styles.heroTitleGold, compactHero && styles.heroTitleCompact]}>被重新读懂</Text>
            <Text style={styles.heroDescription}>
              拍照或选图，读懂瓷器、{"\n"}刺绣与脸谱。
            </Text>

            <FluidPressable
              onPress={() => router.push("/recognition")}
              style={styles.recognitionCta}
            >
              <Text style={styles.recognitionCtaText}>开始识读</Text>
              <Ionicons color="#17140E" name="chevron-forward" size={19} />
            </FluidPressable>
          </View>
        </View>

        <Animated.View
          pointerEvents={historyExpanded ? "auto" : "none"}
          style={[
            styles.historyBackdrop,
            {
              opacity: historyLift.interpolate({
                inputRange: [HISTORY_EXPANDED_LIFT, 0],
                outputRange: [1, 0],
              }),
            },
          ]}
        >
          <Pressable onPress={() => settleHistory(false)} style={StyleSheet.absoluteFill} />
        </Animated.View>

        <Animated.View
          {...historyPanResponder.panHandlers}
          accessibilityLabel={historyExpanded ? "识读历史已展开，下滑收起" : "向上拖动展开识读历史"}
          style={[styles.historyPanel, { transform: [{ translateY: historyLift }] }]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.historySheet,
              {
                opacity: historyLift.interpolate({
                  inputRange: [HISTORY_EXPANDED_LIFT, -24, 0],
                  outputRange: [1, 0.08, 0],
                }),
              },
            ]}
          />
          <View style={styles.dragHandle} />
          <FluidPressable onPress={openHistory} style={styles.historyHeader}>
            <Text style={styles.historyTitle}>最近识读</Text>
            <Ionicons color={GOLD} name="chevron-forward" size={15} />
          </FluidPressable>

          <View style={styles.historyViewport}>
            <ScrollView
              horizontal
              contentContainerStyle={styles.historyRow}
              directionalLockEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
            >
              {historyItems.slice(0, 4).map((item) => (
                <FluidPressable key={item.id} onPress={openHistory} style={styles.historyCard}>
                  <Image resizeMode="cover" source={item.image} style={styles.historyImage} />
                  <View style={styles.historyCardShade} />
                  <Text numberOfLines={1} style={styles.historyCardTitle}>
                    {item.categoryLabel}
                  </Text>
                </FluidPressable>
              ))}
            </ScrollView>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.historyFade,
                {
                  opacity: historyLift.interpolate({
                    inputRange: [HISTORY_EXPANDED_LIFT, 0],
                    outputRange: [0, 1],
                  }),
                },
              ]}
            >
              <HistoryFade />
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 18,
    height: 35,
    width: 35,
  },
  avatarButton: {
    alignItems: "center",
    borderColor: GOLD,
    borderRadius: 21,
    borderWidth: 1.4,
    height: 40,
    justifyContent: "center",
    overflow: "hidden",
    width: 40,
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  brandEnglish: {
    color: "#B89458",
    fontSize: 6.5,
    fontWeight: "700",
    letterSpacing: 2.8,
    marginTop: 2,
  },
  brandGlyph: {
    color: GOLD_LIGHT,
    fontSize: 19,
    fontWeight: "300",
  },
  brandMark: {
    alignItems: "center",
    borderColor: GOLD,
    borderRadius: 3,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  brandName: {
    color: "#F5F0E6",
    fontFamily: "serif",
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 2.4,
  },
  dragHandle: {
    alignSelf: "center",
    backgroundColor: "rgba(214,170,91,0.48)",
    borderRadius: 999,
    height: 3,
    marginBottom: 7,
    width: 31,
  },
  expertEntry: {
    alignItems: "center",
    backgroundColor: "rgba(11,11,10,0.86)",
    borderColor: "rgba(214,170,91,0.44)",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    height: 30,
    paddingHorizontal: 10,
    position: "absolute",
    right: 19,
    top: 60,
    zIndex: 2,
  },
  expertEntryText: {
    color: GOLD_LIGHT,
    fontSize: 10.5,
  },
  frame: {
    flex: 1,
    overflow: "hidden",
  },
  hero: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    left: 16,
    right: 12,
    position: "absolute",
  },
  heroCopy: { width: 187 },
  heroCopyCompact: { width: 163 },
  heroTitleCompact: { fontSize: 27, lineHeight: 36, letterSpacing: 0.5 },
  heroDescription: {
    color: "rgba(239,235,226,0.78)",
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 22,
    marginTop: 10,
  },
  heroTitle: {
    color: "#F4F0E8",
    fontFamily: "serif",
    fontSize: 32,
    fontWeight: "400",
    letterSpacing: 1.5,
    lineHeight: 43,
  },
  heroTitleGold: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 32,
    fontWeight: "400",
    letterSpacing: 1.5,
    lineHeight: 43,
  },
  historyCard: {
    backgroundColor: "#080808",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 9,
    borderWidth: 1,
    height: 142,
    overflow: "hidden",
    width: 132,
  },
  historyCardShade: {
    backgroundColor: "rgba(0,0,0,0.28)",
    bottom: 0,
    height: 35,
    left: 0,
    position: "absolute",
    right: 0,
  },
  historyCardTitle: {
    bottom: 9,
    color: "#EEE7DB",
    fontSize: 11,
    fontWeight: "700",
    left: 10,
    position: "absolute",
    right: 7,
  },
  historyBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 3,
  },
  historyFade: {
    bottom: 0,
    height: 92,
    left: 0,
    position: "absolute",
    right: 0,
  },
  historyHeader: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 3,
    marginLeft: 12,
    marginBottom: 10,
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  historyImage: {
    height: "100%",
    width: "100%",
  },
  historyPanel: {
    bottom: -50,
    height: 230,
    left: 16,
    position: "absolute",
    right: 16,
    zIndex: 4,
  },
  historyRow: {
    gap: 8,
    padding: 6,
    paddingRight: 14,
  },
  historySheet: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,10,10,0.97)",
    borderColor: "rgba(214,170,91,0.58)",
    borderRadius: 26,
    borderWidth: 1.2,
    shadowColor: "#000000",
    shadowOffset: { height: -10, width: 0 },
    shadowOpacity: 0.48,
    shadowRadius: 22,
  },
  historyTitle: {
    color: GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 15,
    letterSpacing: 1.8,
  },
  historyViewport: {
    backgroundColor: "rgba(5,5,5,0.96)",
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    marginBottom: 8,
    marginHorizontal: 8,
    overflow: "hidden",
  },
  knowledgeButton: {
    alignItems: "center",
    backgroundColor: "rgba(8,8,8,0.74)",
    borderColor: "rgba(214,170,91,0.5)",
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: "row",
    gap: 4,
    height: 33,
    justifyContent: "center",
    paddingHorizontal: 9,
  },
  knowledgeButtonText: {
    color: GOLD_LIGHT,
    fontSize: 10.5,
    fontWeight: "700",
  },
  recognitionCta: {
    alignItems: "center",
    backgroundColor: GOLD_LIGHT,
    borderColor: "rgba(255,239,199,0.78)",
    borderRadius: 25,
    borderWidth: 1,
    flexDirection: "row",
    height: 49,
    justifyContent: "space-between",
    marginTop: 16,
    paddingHorizontal: 22,
    shadowColor: GOLD,
    shadowOffset: { height: 7, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    width: 158,
  },
  recognitionCtaText: {
    color: "#17140E",
    fontFamily: "serif",
    fontSize: 17,
    letterSpacing: 1.7,
  },
  safe: {
    alignItems: "center",
    backgroundColor: "#000000",
    flex: 1,
  },
  topActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 19,
    paddingTop: 9,
  },
});
