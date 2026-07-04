import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  HeritageHeader,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import {
  ANALYSIS_STEPS,
  normalizeRecognitionCategory,
} from "@/constants/recognition";

const DEMO_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionAnalysisScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; uri?: string }>();
  const category = normalizeRecognitionCategory(params.category);
  const imageSource = params.uri && params.uri !== "demo" ? { uri: params.uri } : DEMO_IMAGE;
  const steps = useMemo(() => ANALYSIS_STEPS[category], [category]);
  const [activeStep, setActiveStep] = useState(0);
  const scanProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const scanAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanProgress, {
          duration: 1500,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(scanProgress, {
          duration: 1500,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    scanAnimation.start();
    return () => scanAnimation.stop();
  }, [scanProgress]);

  useEffect(() => {
    const timers = steps.map((_, index) =>
      setTimeout(() => setActiveStep(index), index * 850),
    );
    const finishTimer = setTimeout(() => {
      router.replace({ pathname: "/recognition-result", params: { category } });
    }, steps.length * 850 + 1100);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(finishTimer);
    };
  }, [category, router, steps]);

  const scanTranslate = scanProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-112, 112],
  });

  return (
    <HeritageScreen>
      <HeritageHeader onBack={() => router.back()} title="" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>正在识读器物线索</Text>
        <Text style={styles.subtitle}>分析图像特征、品类路径与文化关联</Text>

        <View style={styles.scannerOrbit}>
          <View style={styles.orbitHorizontal} />
          <View style={styles.orbitVertical} />
          <View style={styles.scannerFrame}>
            <Image resizeMode="contain" source={imageSource} style={styles.scannerImage} />
            <Animated.View
              style={[styles.scanLine, { transform: [{ translateY: scanTranslate }] }]}
            />
            <View style={[styles.scannerCorner, styles.scannerCornerTopLeft]} />
            <View style={[styles.scannerCorner, styles.scannerCornerTopRight]} />
            <View style={[styles.scannerCorner, styles.scannerCornerBottomLeft]} />
            <View style={[styles.scannerCorner, styles.scannerCornerBottomRight]} />
          </View>
        </View>

        <View style={styles.progressList}>
          {steps.map((step, index) => {
            const active = index === activeStep;
            const complete = index < activeStep;
            return (
              <View key={step.title} style={styles.progressItem}>
                <View
                  style={[
                    styles.progressIcon,
                    (active || complete) && styles.progressIconActive,
                  ]}
                >
                  <Ionicons
                    color={active || complete ? heritageColors.goldLight : "#615E58"}
                    name={complete ? "checkmark" : index === 0 ? "scan-outline" : "ellipse-outline"}
                    size={19}
                  />
                </View>
                {index < steps.length - 1 ? (
                  <View style={[styles.progressConnector, complete && styles.progressConnectorActive]} />
                ) : null}
                <View style={styles.progressCopy}>
                  <Text
                    style={[
                      styles.progressTitle,
                      (active || complete) && styles.progressTitleActive,
                    ]}
                  >
                    {step.title}
                  </Text>
                  <Text style={styles.progressDetail}>
                    {active ? `${step.detail}...` : complete ? "已完成" : "等待中..."}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        <Text style={styles.waitingText}>通常需要几秒钟，请耐心等待</Text>
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center", paddingBottom: 26, paddingHorizontal: 20 },
  orbitHorizontal: { backgroundColor: "rgba(214,170,91,0.18)", height: 1, left: 0, position: "absolute", right: 0, top: "50%" },
  orbitVertical: { backgroundColor: "rgba(214,170,91,0.18)", bottom: 0, left: "50%", position: "absolute", top: 0, width: 1 },
  progressConnector: { backgroundColor: "#32302C", height: 44, left: 21, position: "absolute", top: 43, width: 1 },
  progressConnectorActive: { backgroundColor: heritageColors.gold },
  progressCopy: { flex: 1, paddingTop: 1 },
  progressDetail: { color: "#66625C", fontSize: 12, marginTop: 5 },
  progressIcon: {
    alignItems: "center",
    borderColor: "#45423D",
    borderRadius: 22,
    borderWidth: 1,
    height: 43,
    justifyContent: "center",
    width: 43,
  },
  progressIconActive: { borderColor: heritageColors.gold },
  progressItem: { flexDirection: "row", gap: 15, minHeight: 72, position: "relative" },
  progressList: { marginTop: 24, width: "72%" },
  progressTitle: { color: "#67635C", fontFamily: "serif", fontSize: 16 },
  progressTitleActive: { color: heritageColors.goldLight },
  scanLine: {
    backgroundColor: heritageColors.goldLight,
    height: 2,
    left: 0,
    position: "absolute",
    right: 0,
    shadowColor: heritageColors.goldLight,
    shadowOpacity: 0.9,
    shadowRadius: 12,
    top: "50%",
  },
  scannerCorner: { borderColor: heritageColors.gold, height: 28, position: "absolute", width: 28 },
  scannerCornerBottomLeft: { borderBottomWidth: 1.5, borderLeftWidth: 1.5, bottom: 0, left: 0 },
  scannerCornerBottomRight: { borderBottomWidth: 1.5, borderRightWidth: 1.5, bottom: 0, right: 0 },
  scannerCornerTopLeft: { borderLeftWidth: 1.5, borderTopWidth: 1.5, left: 0, top: 0 },
  scannerCornerTopRight: { borderRightWidth: 1.5, borderTopWidth: 1.5, right: 0, top: 0 },
  scannerFrame: {
    backgroundColor: "#0B0B0B",
    borderColor: "rgba(214,170,91,0.5)",
    borderRadius: 20,
    borderWidth: 1,
    height: 250,
    overflow: "hidden",
    width: 250,
  },
  scannerImage: { height: "100%", opacity: 0.76, width: "100%" },
  scannerOrbit: {
    alignItems: "center",
    borderColor: "rgba(214,170,91,0.18)",
    borderRadius: 154,
    borderWidth: 1,
    height: 308,
    justifyContent: "center",
    marginTop: 32,
    width: 308,
  },
  subtitle: { color: "#858078", fontSize: 13, marginTop: 12, textAlign: "center" },
  title: { color: heritageColors.text, fontFamily: "serif", fontSize: 28, letterSpacing: 2, marginTop: 8 },
  waitingText: { color: "#57534D", fontSize: 12, marginTop: 16 },
});
