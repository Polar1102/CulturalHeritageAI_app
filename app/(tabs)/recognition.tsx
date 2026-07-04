import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  HeritagePressable,
  HeritageScreen,
  RecognitionCategorySelector,
  RecognitionPrimaryButton,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import type { RecognitionCategory } from "@/constants/recognition";

const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<RecognitionCategory>("auto");
  const [selectedUri, setSelectedUri] = useState<string | null>(null);
  const [permissionMessage, setPermissionMessage] = useState("");

  const continueWithImage = (uri: string) => {
    setSelectedUri(uri);
    router.push({
      pathname: "/recognition-confirm",
      params: { category, uri },
    });
  };

  const chooseFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPermissionMessage("需要照片访问权限才能选择文物图片");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      mediaTypes: ["images"],
      quality: 1,
    });
    if (!result.canceled) continueWithImage(result.assets[0].uri);
  };

  return (
    <HeritageScreen includeBottomInset={false}>
      <Image source={VASE_IMAGE} style={styles.backgroundVase} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View>
            <View style={styles.titleLine}>
              <Text style={styles.title}>智能识读</Text>
              <Ionicons color={heritageColors.gold} name="sparkles" size={16} />
            </View>
            <Text style={styles.subtitle}>从一张图片开始理解文物</Text>
          </View>
          <HeritagePressable
            onPress={() => router.push("/recognition-history")}
            style={styles.historyButton}
          >
            <Ionicons color={heritageColors.gold} name="time-outline" size={29} />
          </HeritagePressable>
        </View>

        <HeritagePressable onPress={chooseFromLibrary} style={styles.uploadCard}>
          <View style={styles.uploadIconWrap}>
            <Ionicons color={heritageColors.goldLight} name="image-outline" size={46} />
            <View style={styles.uploadArrow}>
              <Ionicons color="#17130C" name="arrow-up" size={16} />
            </View>
          </View>
          <Text style={styles.uploadTitle}>上传一张文物图片</Text>
          <Text style={styles.uploadMeta}>支持瓷器、刺绣、脸谱</Text>
        </HeritagePressable>

        <View style={styles.sourceRow}>
          <HeritagePressable onPress={chooseFromLibrary} style={styles.sourceButton}>
            <Ionicons color={heritageColors.gold} name="images-outline" size={25} />
            <Text style={styles.sourceButtonText}>从相册选择</Text>
          </HeritagePressable>
          <HeritagePressable
            onPress={() =>
              router.push({ pathname: "/recognition-camera", params: { category } })
            }
            style={styles.sourceButton}
          >
            <Ionicons color={heritageColors.gold} name="camera-outline" size={26} />
            <Text style={styles.sourceButtonText}>拍照识读</Text>
          </HeritagePressable>
        </View>

        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>预期品类，可不选</Text>
          <RecognitionCategorySelector onChange={setCategory} value={category} />
        </View>

        <RecognitionPrimaryButton
          disabled={!selectedUri}
          label="开始识读"
          onPress={() => selectedUri && continueWithImage(selectedUri)}
        />
        <Text style={styles.helperText}>
          {permissionMessage || "请先上传文物图片"}
        </Text>
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  backgroundVase: {
    height: 230,
    opacity: 0.2,
    position: "absolute",
    right: -48,
    top: -10,
    width: 170,
  },
  categorySection: { marginBottom: 24, marginTop: 28 },
  content: { paddingBottom: 116, paddingHorizontal: 20, paddingTop: 26 },
  helperText: {
    color: "#5F5B54",
    fontSize: 12,
    marginTop: 12,
    textAlign: "center",
  },
  historyButton: {
    alignItems: "center",
    height: 46,
    justifyContent: "center",
    width: 46,
  },
  sectionTitle: {
    color: heritageColors.goldLight,
    fontFamily: "serif",
    fontSize: 16,
    letterSpacing: 1,
    marginBottom: 15,
  },
  sourceButton: {
    alignItems: "center",
    backgroundColor: "rgba(20,20,20,0.9)",
    borderColor: heritageColors.border,
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 10,
    height: 62,
    justifyContent: "center",
  },
  sourceButtonText: { color: "#D8D2C8", fontSize: 14, fontWeight: "600" },
  sourceRow: { flexDirection: "row", gap: 12, marginTop: 16 },
  subtitle: { color: "#706C65", fontSize: 12, marginTop: 7 },
  title: {
    color: heritageColors.text,
    fontFamily: "serif",
    fontSize: 31,
    letterSpacing: 3,
  },
  titleLine: { alignItems: "center", flexDirection: "row", gap: 8 },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  uploadArrow: {
    alignItems: "center",
    backgroundColor: heritageColors.goldLight,
    borderRadius: 16,
    bottom: -4,
    height: 28,
    justifyContent: "center",
    position: "absolute",
    right: -9,
    width: 28,
  },
  uploadCard: {
    alignItems: "center",
    backgroundColor: "rgba(19,19,19,0.92)",
    borderColor: heritageColors.gold,
    borderRadius: 24,
    borderWidth: 1,
    height: 324,
    justifyContent: "center",
  },
  uploadIconWrap: { marginBottom: 24, position: "relative" },
  uploadMeta: { color: "#7F7A72", fontSize: 13, marginTop: 12 },
  uploadTitle: {
    color: heritageColors.goldLight,
    fontFamily: "serif",
    fontSize: 22,
    letterSpacing: 2,
  },
});
