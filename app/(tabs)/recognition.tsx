import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { useAuth } from "@/components/auth-context";
import { mobileTheme as ui } from "@/constants/mobile-theme";
import { pickRecognitionImage } from "@/utils/image-upload";

const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function RecognitionScreen() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const [permissionMessage, setPermissionMessage] = useState("");

  const continueWithImage = (uri: string) => {
    router.push({
      pathname: "/recognition-confirm",
      params: { category: "auto", uri },
    });
  };

  const chooseFromLibrary = async () => {
    const result = await pickRecognitionImage();
    if (result.error) setPermissionMessage(result.error);
    if (!result.canceled) {
      setPermissionMessage("");
      continueWithImage(result.asset.uri);
    }
  };

  return (
    <HeritageScreen includeBottomInset={false} usePhoneWidth>
      <Image source={VASE_IMAGE} style={styles.backgroundVase} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 116 + bottom }]} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View>
            <View style={styles.titleLine}>
              <Text style={styles.title}>智能识读</Text>
              <Ionicons color={heritageColors.gold} name="sparkles" size={16} />
            </View>
            <Text style={styles.subtitle}>从一张图片开始理解文物</Text>
          </View>
          <HeritagePressable
            accessibilityLabel="识读历史"
            onPress={() => router.push(isAuthenticated ? "/recognition-history" : "/login")}
            style={styles.historyButton}
          >
            <Ionicons color={heritageColors.gold} name="time-outline" size={29} />
          </HeritagePressable>
        </View>

        <View style={styles.uploadCard}>
          <View style={styles.uploadIconWrap}>
            <Ionicons color={heritageColors.goldLight} name="image-outline" size={46} />
          </View>
          <Text style={styles.uploadTitle}>选择一张清晰的照片</Text>
          <Text style={styles.uploadMeta}>支持瓷器、刺绣、脸谱</Text>
          <View style={styles.sourceRow}>
            <HeritagePressable
              onPress={() => router.push({ pathname: "/recognition-camera", params: { category: "auto" } })}
              style={[styles.sourceButton, styles.primarySource]}
            >
              <Ionicons color={ui.color.ink} name="camera-outline" size={21} />
              <Text style={[styles.sourceButtonText, styles.primarySourceText]}>拍照</Text>
            </HeritagePressable>
            <HeritagePressable onPress={chooseFromLibrary} style={styles.sourceButton}>
              <Ionicons color={ui.color.text} name="images-outline" size={20} />
              <Text style={styles.sourceButtonText}>从相册选择</Text>
            </HeritagePressable>
          </View>
        </View>
        {permissionMessage ? <Text style={styles.helperText}>{permissionMessage}</Text> : null}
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
  content: { paddingHorizontal: ui.space.gutter, paddingTop: ui.space.section },
  helperText: {
    color: ui.color.muted,
    fontSize: ui.size.caption,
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
    backgroundColor: ui.color.surface,
    borderColor: ui.color.border,
    borderRadius: ui.radius.control,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: ui.size.touch,
    justifyContent: "center",
  },
  sourceButtonText: { color: ui.color.text, fontSize: ui.size.caption, fontWeight: "600" },
  sourceRow: { flexDirection: "row", gap: ui.space.gap, marginTop: ui.space.section, width: "100%" },
  primarySource: { backgroundColor: ui.color.accent },
  primarySourceText: { color: ui.color.ink },
  subtitle: { color: ui.color.muted, fontSize: ui.size.caption, marginTop: 7 },
  title: {
    color: heritageColors.text,
    fontFamily: "serif",
    fontSize: ui.size.title,
    letterSpacing: 1,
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
    backgroundColor: ui.color.surface,
    borderColor: ui.color.border,
    borderRadius: ui.radius.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 32,
    justifyContent: "center",
  },
  uploadIconWrap: { marginBottom: 24, position: "relative" },
  uploadMeta: { color: ui.color.muted, fontSize: ui.size.caption, marginTop: 8 },
  uploadTitle: {
    color: ui.color.text,
    fontFamily: "serif",
    fontSize: ui.size.heading,
    letterSpacing: 2,
  },
});
