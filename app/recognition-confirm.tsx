import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { RecognitionFlowSteps, RecognitionPhoto } from "@/components/recognition-flow";
import { mobileTheme as ui } from "@/constants/mobile-theme";

import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  RecognitionCategorySelector,
  RecognitionPrimaryButton,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import {
  normalizeRecognitionCategory,
  type RecognitionCategory,
} from "@/constants/recognition";
import { pickRecognitionImage } from "@/utils/image-upload";
import { useAuth } from "@/components/auth-context";
import { dataSourceMode } from "@/services/data";

const DEMO_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionConfirmScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const params = useLocalSearchParams<{ category?: string; uri?: string }>();
  const [category, setCategory] = useState<RecognitionCategory>(
    normalizeRecognitionCategory(params.category),
  );
  const [uri, setUri] = useState(params.uri);
  const [notice, setNotice] = useState("");

  const chooseAgain = async () => {
    const result = await pickRecognitionImage();
    if (result.error) setNotice(result.error);
    if (!result.canceled) {
      setUri(result.asset.uri);
      setNotice("");
    }
  };

  const startAnalysis = () => {
    if (dataSourceMode === "api") {
      if (!uri || uri === "demo") {
        setNotice("请先拍照或从相册选择图片。");
        return;
      }
      if (!isAuthenticated) {
        setNotice("请先登录，再提交识读。");
        router.push("/login");
        return;
      }
    }
    router.replace({
      pathname: "/recognition-analysis",
      params: { category, uri: uri ?? "demo" },
    });
  };

  return (
    <HeritageScreen usePhoneWidth>
      <HeritageHeader
        onBack={() => router.back()}
        right={
          <HeritagePressable onPress={chooseAgain} style={styles.reselectButton}>
            <Text style={styles.reselectText}>换图</Text>
          </HeritagePressable>
        }
        title="确认图片"
      />

      <RecognitionFlowSteps current={1} />
      <ScrollView contentContainerStyle={styles.content}>
        <RecognitionPhoto source={uri && uri !== "demo" ? { uri } : DEMO_IMAGE} />
        <Text style={styles.confirmHint}>请确认图片清晰、主体完整</Text>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <Text style={styles.reselectText}>预期品类（可选）</Text>
        <RecognitionCategorySelector compact onChange={setCategory} value={category} />
      </ScrollView>
      <View style={styles.actionArea}>
        <RecognitionPrimaryButton label="开始识读" onPress={startAnalysis} />
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  actionArea: { paddingHorizontal: ui.space.gutter, paddingVertical: 10 },
  confirmHint: { color: ui.color.muted, fontSize: ui.size.caption, marginVertical: 12 },
  content: { gap: 8, paddingBottom: 12, paddingHorizontal: ui.space.gutter },
  notice: { color: ui.color.accent, fontSize: ui.size.caption, marginBottom: 8 },
  reselectButton: { minHeight: ui.size.touch, minWidth: ui.size.touch, alignItems: "center", justifyContent: "center" },
  reselectText: { color: heritageColors.gold, fontSize: 14, fontWeight: "700" },
});
