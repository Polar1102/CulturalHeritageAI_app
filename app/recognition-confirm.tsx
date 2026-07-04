import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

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

const DEMO_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionConfirmScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; uri?: string }>();
  const [category, setCategory] = useState<RecognitionCategory>(
    normalizeRecognitionCategory(params.category),
  );
  const [uri, setUri] = useState(params.uri);

  const chooseAgain = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (!result.canceled) setUri(result.assets[0].uri);
  };

  const startAnalysis = () => {
    router.replace({
      pathname: "/recognition-analysis",
      params: { category, uri: uri ?? "demo" },
    });
  };

  return (
    <HeritageScreen>
      <HeritageHeader
        onBack={() => router.back()}
        right={
          <HeritagePressable onPress={chooseAgain} style={styles.reselectButton}>
            <Text style={styles.reselectText}>重选</Text>
          </HeritagePressable>
        }
        title="确认图片"
      />

      <View style={styles.content}>
        <View style={styles.imageStage}>
          <Image
            resizeMode="contain"
            source={uri && uri !== "demo" ? { uri } : DEMO_IMAGE}
            style={styles.previewImage}
          />
        </View>
        <View style={styles.confirmRule}>
          <View style={styles.ruleLine} />
          <View style={styles.ruleDot} />
        </View>
        <Text style={styles.confirmHint}>请确认图片清晰、主体完整</Text>

        <RecognitionCategorySelector compact onChange={setCategory} value={category} />
        <View style={styles.actionArea}>
          <RecognitionPrimaryButton label="开始识读" onPress={startAnalysis} />
        </View>
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  actionArea: { marginTop: 52 },
  confirmHint: { color: "#77736B", fontSize: 13, marginBottom: 20, textAlign: "center" },
  confirmRule: { alignItems: "center", flexDirection: "row", justifyContent: "center", marginTop: 10 },
  content: { flex: 1, paddingBottom: 18, paddingHorizontal: 20 },
  imageStage: { alignItems: "center", flex: 1, justifyContent: "center", minHeight: 380 },
  previewImage: { height: "94%", width: "94%" },
  reselectButton: { paddingHorizontal: 4, paddingVertical: 10 },
  reselectText: { color: heritageColors.gold, fontSize: 14, fontWeight: "700" },
  ruleDot: { backgroundColor: heritageColors.gold, borderRadius: 3, height: 4, marginLeft: 5, width: 4 },
  ruleLine: { backgroundColor: heritageColors.gold, height: 2, width: 18 },
});
