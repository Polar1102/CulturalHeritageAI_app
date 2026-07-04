import Ionicons from "@expo/vector-icons/Ionicons";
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

const DESIGN_RATIO = 9 / 19.5;
const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#F0D18E";
const HOME_BACKGROUND = require("@/assets/images/heritage-home-mask.png");
const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const EMBROIDERY_IMAGE = require("@/assets/images/plaza-suzhou-embroidery.png");
const HISTORY_EXPANDED_LIFT = -112;

const historyItems = [
  { image: VASE_IMAGE, title: "青花瓷器" },
  { image: EMBROIDERY_IMAGE, title: "传统刺绣" },
  { image: HOME_BACKGROUND, title: "脸谱纹样" },
  { image: images.cloth, title: "织锦纹样" },
];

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

function BackgroundVignette() {
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="home-left-vignette" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.95" />
          <Stop offset="0.48" stopColor="#000000" stopOpacity="0.54" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.02" />
        </LinearGradient>
        <LinearGradient id="home-bottom-vignette" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0.58" stopColor="#000000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.82" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#home-left-vignette)" height="100%" width="100%" />
      <Rect fill="url(#home-bottom-vignette)" height="100%" width="100%" />
    </Svg>
  );
}

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isExpert } = useAuth();
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);
  const portraitHeight = Math.max(height, frameWidth / DESIGN_RATIO);
  const backgroundHeight = portraitHeight * 0.62;
  const backgroundWidth = backgroundHeight * (16 / 9);
  const historyLift = useRef(new Animated.Value(0)).current;
  const dragOrigin = useRef(0);
  const expandedRef = useRef(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);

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
        <Image
          resizeMode="contain"
          source={HOME_BACKGROUND}
          style={[
            styles.backgroundImage,
            {
              height: backgroundHeight,
              right: -portraitHeight * 0.22,
              top: portraitHeight * 0.015,
              width: backgroundWidth,
            },
          ]}
        />
        <BackgroundVignette />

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

        <View style={[styles.heroCopy, { top: Math.max(246, portraitHeight * 0.315) }]}>
          <Text style={styles.heroTitle}>让器物</Text>
          <Text style={styles.heroTitleGold}>被重新读懂</Text>
          <Text style={styles.heroDescription}>
            上传一张图，识读瓷器、刺绣{"\n"}与脸谱背后的文化线索
          </Text>
          <View style={styles.goldRule} />

          <FluidPressable
            onPress={() => router.push("/recognition")}
            style={styles.recognitionCta}
          >
            <Text style={styles.recognitionCtaText}>开始识读</Text>
            <Ionicons color="#17140E" name="chevron-forward" size={19} />
          </FluidPressable>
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
              {historyItems.map((item) => (
                <FluidPressable key={item.title} onPress={openHistory} style={styles.historyCard}>
                  <Image resizeMode="cover" source={item.image} style={styles.historyImage} />
                  <View style={styles.historyCardShade} />
                  <Text numberOfLines={1} style={styles.historyCardTitle}>
                    {item.title}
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
    position: "absolute",
    transform: [{ scaleX: -1 }],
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
  goldRule: {
    backgroundColor: GOLD,
    height: 1.5,
    marginTop: 17,
    width: 19,
  },
  heroCopy: {
    left: 27,
    position: "absolute",
    width: 268,
  },
  heroDescription: {
    color: "rgba(239,235,226,0.62)",
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 22,
    marginTop: 13,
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
    marginTop: 25,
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
