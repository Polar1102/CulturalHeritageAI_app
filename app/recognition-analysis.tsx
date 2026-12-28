import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  RecognitionPrimaryButton,
} from "@/components/heritage-recognition-ui";
import { normalizeRecognitionCategory } from "@/constants/recognition";
import { heritageData } from "@/services/data";
import { RecognitionFlowSteps, RecognitionPhoto } from "@/components/recognition-flow";
import { mobileTheme as ui } from "@/constants/mobile-theme";

const DEMO_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionAnalysisScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; uri?: string }>();
  const category = normalizeRecognitionCategory(params.category);
  const imageSource = params.uri && params.uri !== "demo" ? { uri: params.uri } : DEMO_IMAGE;
  const [failure, setFailure] = useState("");
  const [attempt, setAttempt] = useState(0);
  const requestRef = useRef<{ key: string; promise: Promise<string> } | null>(null);

  useEffect(() => {
    let active = true;
    const key = JSON.stringify([params.uri, category, attempt]);
    if (requestRef.current?.key !== key) {
      requestRef.current = { key, promise: heritageData.recognizeImage(params.uri ?? "demo", category) };
    }
    requestRef.current.promise
      .then((sessionId) => {
        if (!active) return;
        router.replace({
          pathname: "/recognition-result",
          params: { category, sessionId, uri: params.uri ?? "demo" },
        });
      })
      .catch((reason) => {
        if (!active) return;
        setFailure(reason instanceof Error ? reason.message : "识读请求失败，请稍后重试");
      });

    return () => {
      active = false;
    };
  }, [attempt, category, params.uri, router]);

  return (
    <HeritageScreen usePhoneWidth>
      <HeritageHeader onBack={() => router.replace({
        pathname: "/recognition-confirm",
        params: { category, uri: params.uri ?? "demo" },
      })} title="识读分析" />
      <RecognitionFlowSteps current={2} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <RecognitionPhoto source={imageSource} />
        {failure ? (
          <View style={styles.status}>
            <Text accessibilityRole="alert" style={styles.failureText}>{failure}</Text>
            <RecognitionPrimaryButton label="重新提交这张照片" icon="refresh" onPress={() => {
              setFailure("");
              setAttempt((value) => value + 1);
            }} />
            <HeritagePressable onPress={() => router.replace("/recognition")} style={styles.changePhoto}>
              <Text style={styles.statusText}>换一张照片</Text>
            </HeritagePressable>
          </View>
        ) : (
          <View style={styles.status}>
            <ActivityIndicator color={ui.color.accent} />
            <Text style={styles.statusText}>正在等待识读结果…</Text>
          </View>
        )}
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24, paddingHorizontal: ui.space.gutter },
  status: { gap: 12, marginTop: 16 },
  statusText: { color: ui.color.text, fontSize: ui.size.body, textAlign: "center" },
  failureText: { color: "#C98875" },
  changePhoto: { minHeight: ui.size.touch, justifyContent: "center" },
});
