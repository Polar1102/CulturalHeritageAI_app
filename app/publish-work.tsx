import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as WorkImage } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FluidPressable } from "@/components/tiedye-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { dataSourceMode, heritageData, type PersonalWork } from "@/services/data";
import { validateWorkForm } from "@/utils/form-validation";
import { pickValidatedImage } from "@/utils/image-upload";
import { getAppFrameWidth } from "@/utils/layout";
import { mobileTheme as ui } from "@/constants/mobile-theme";

const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

const CATEGORY_LABELS = { ceramic: "瓷器", embroidery: "刺绣", face: "脸谱" } as const;
const CATEGORY_IDS = { 瓷器: "ceramic", 刺绣: "embroidery", 脸谱: "face" } as const;
const DEFAULT_IMAGE = require("@/assets/images/recognition-demo-vase.png");

export default function PublishWorkScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height, true);
  const loadPreset = useCallback(async () => {
    if (!params.id) return null;
    const works = await heritageData.getMyWorks();
    return works.find((work) => work.id === params.id) ?? null;
  }, [params.id]);
  const { data: preset } = useDataQuery<PersonalWork | null>(loadPreset, null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"瓷器" | "刺绣" | "脸谱">(
    "瓷器",
  );
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [uri, setUri] = useState<string>();
  const [notice, setNotice] = useState("");
  const [savedWork, setSavedWork] = useState<PersonalWork>();
  const [saving, setSaving] = useState(false);
  const pendingSave = useRef(false);
  const descriptionField = useRef<TextInput>(null);
  const canSubmit = useMemo(() => title.trim() && description.trim(), [description, title]);

  useEffect(() => {
    if (!preset) return;
    setTitle(preset.title);
    setCategory(CATEGORY_LABELS[preset.category]);
    setDescription(preset.description);
    setVisibility(preset.visibility);
  }, [preset]);

  const chooseImage = async () => {
    const result = await pickValidatedImage();
    if (result.error) setNotice(result.error);
    if (!result.canceled) {
      setUri(result.asset.uri);
      setNotice("");
    }
  };

  const saveWork = async () => {
    if (pendingSave.current || savedWork) return;
    if (params.id && !preset) {
      setNotice("未能加载要编辑的作品，请返回后重试");
      return;
    }
    const validation = validateWorkForm(title, description);
    if (!validation.ok) {
      setNotice(validation.message);
      return;
    }
    pendingSave.current = true;
    Keyboard.dismiss();
    setSaving(true);
    setNotice("");
    try {
      const saved = await heritageData.saveWork({
        category: CATEGORY_IDS[category],
        description: description.trim(),
        id: preset?.id,
        replacementImageUri: uri,
        image: uri ? { uri } : preset?.image ?? DEFAULT_IMAGE,
        title: title.trim(),
        visibility,
      });
      setSavedWork(saved);
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "作品保存失败");
    } finally {
      pendingSave.current = false;
      setSaving(false);
    }
  };

  if (savedWork) {
    const visibleInPlaza = dataSourceMode === "api" && savedWork.visibility === "public";
    return (
      <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
        <StatusBar style="light" />
        <ScrollView style={{ width: frameWidth }} contentContainerStyle={styles.success}>
          <Ionicons color={ui.color.accent} name="checkmark-circle-outline" size={42} />
          <Text style={styles.successTitle}>{params.id ? "修改已保存" : "作品已发布"}</Text>
          <Text style={styles.successWork}>{savedWork.title}</Text>
          <Text style={styles.visibilityHint}>
            {visibleInPlaza ? "已公开，可在作品广场查看" :
              savedWork.visibility === "private" ? "仅自己可见" : "作品已保存到本机"}
          </Text>
          {visibleInPlaza ? (
            <FluidPressable style={styles.submitButton} onPress={() => router.replace({
              pathname: "/plaza", params: { published: savedWork.id, visit: String(Date.now()) },
            })}>
              <Text style={styles.submitText}>去广场查看</Text>
            </FluidPressable>
          ) : null}
          <FluidPressable style={visibleInPlaza ? styles.successSecondary : styles.submitButton}
            onPress={() => router.replace("/my-works")}>
            <Text style={visibleInPlaza ? styles.successWork : styles.submitText}>返回我的作品</Text>
          </FluidPressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons color="#F2EADF" name="chevron-back" size={24} />
          </FluidPressable>
          <Text style={styles.headerTitle}>{preset ? "编辑作品" : "发布作品"}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.content} automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FluidPressable onPress={chooseImage} style={styles.imageStage}>
            {uri || preset ? (
              <WorkImage cachePolicy="none" contentFit="cover" source={uri ? { uri } : preset?.image} style={styles.previewImage} />
            ) : (
              <View style={styles.uploadEmpty}>
                <Ionicons color={GOLD_LIGHT} name="image-outline" size={34} />
                <Text style={styles.uploadTitle}>选择作品图片</Text>
                <Text style={styles.uploadHint}>建议使用清晰、完整的作品照片</Text>
              </View>
            )}
            {uri || preset ? <View style={styles.replaceBadge}>
              <Ionicons color="#17130D" name="camera-outline" size={15} />
              <Text style={styles.replaceText}>更换照片</Text>
            </View> : null}
          </FluidPressable>

          <Text style={styles.label}>作品名称</Text>
          <TextInput accessibilityLabel="作品名称" onChangeText={setTitle} onSubmitEditing={() => descriptionField.current?.focus()}
            returnKeyType="next" placeholder="请输入作品名称" placeholderTextColor="#9A9286" selectionColor={GOLD} style={styles.input} value={title} />

          <Text style={styles.label}>作品类别</Text>
          <View style={styles.optionRow}>
            {(["瓷器", "刺绣", "脸谱"] as const).map((item) => (
              <FluidPressable key={item} onPress={() => setCategory(item)} style={[styles.optionButton, category === item && styles.optionButtonActive]}>
                <Text style={[styles.optionText, category === item && styles.optionTextActive]}>{item}</Text>
              </FluidPressable>
            ))}
          </View>

          <Text style={styles.label}>作品介绍</Text>
          <TextInput accessibilityLabel="作品介绍" ref={descriptionField} multiline onChangeText={setDescription} placeholder="介绍作品的题材、工艺与文化寓意" placeholderTextColor="#9A9286" selectionColor={GOLD} style={[styles.input, styles.descriptionInput]} textAlignVertical="top" value={description} />

          <Text style={styles.label}>可见范围</Text>
          <View style={styles.optionRow}>
            {([[
              "public",
              "公开",
              "globe-outline",
            ], ["private", "私密", "lock-closed-outline"]] as const).map(([id, label, icon]) => (
              <FluidPressable key={id} onPress={() => setVisibility(id)} style={[styles.visibilityButton, visibility === id && styles.optionButtonActive]}>
                <Ionicons color={visibility === id ? GOLD_LIGHT : "#7C766E"} name={icon} size={17} />
                <Text style={[styles.optionText, visibility === id && styles.optionTextActive]}>{label}</Text>
              </FluidPressable>
            ))}
          </View>

          <Text style={styles.visibilityHint}>
            {visibility === "public" ? "发布后显示在作品广场" : "这件作品仅自己可见"}
          </Text>
          {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
          <FluidPressable
            onPress={saveWork}
            style={[styles.submitButton, (!canSubmit || saving) && styles.submitButtonDisabled]}
          >
            <Ionicons color="#17130D" name="paper-plane-outline" size={19} />
            <Text style={styles.submitText}>{saving ? "正在保存…" : preset ? "保存修改" : "发布作品"}</Text>
          </FluidPressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  success: { flexGrow: 1, justifyContent: "center", padding: ui.space.section, gap: 8 },
  successTitle: { color: ui.color.text, fontSize: ui.size.title, fontFamily: "serif", marginTop: 8 },
  successWork: { color: ui.color.text, fontSize: ui.size.body },
  successSecondary: { minHeight: ui.size.touch, justifyContent: "center", alignItems: "center" },
  content: { paddingBottom: 28, paddingHorizontal: ui.space.gutter },
  descriptionInput: { height: 112, paddingTop: 12 },
  frame: { flex: 1 },
  header: { alignItems: "center", flexDirection: "row", height: 64, paddingHorizontal: 14 },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerSpacer: { width: 40 },
  headerTitle: { color: ui.color.text, flex: 1, fontFamily: "serif", fontSize: ui.size.title, textAlign: "center" },
  imageStage: { backgroundColor: ui.color.surface, borderColor: ui.color.border, borderRadius: ui.radius.card, borderWidth: 1, aspectRatio: 16 / 9, overflow: "hidden" },
  input: { backgroundColor: ui.color.surface, borderColor: ui.color.border, borderRadius: ui.radius.control, borderWidth: 1, color: ui.color.text, fontSize: ui.size.body, minHeight: ui.size.touch, paddingHorizontal: ui.space.card },
  label: { color: ui.color.text, fontSize: ui.size.body, fontWeight: "600", marginBottom: 8, marginTop: ui.space.section },
  visibilityHint: { color: ui.color.muted, fontSize: ui.size.caption, marginTop: 8 },
  notice: { color: "#968D80", fontSize: 10.5, lineHeight: 17, marginTop: 14, textAlign: "center" },
  optionButton: { alignItems: "center", borderColor: ui.color.border, borderRadius: ui.radius.control, borderWidth: 1, flex: 1, minHeight: ui.size.touch, justifyContent: "center" },
  optionButtonActive: { backgroundColor: "rgba(214,170,91,0.13)", borderColor: GOLD },
  optionRow: { flexDirection: "row", gap: 9 },
  optionText: { color: ui.color.muted, fontSize: ui.size.caption },
  optionTextActive: { color: GOLD_LIGHT },
  previewImage: { height: "100%", width: "100%" },
  replaceBadge: { alignItems: "center", backgroundColor: GOLD_LIGHT, borderRadius: 14, bottom: 10, flexDirection: "row", gap: 4, height: 29, paddingHorizontal: 10, position: "absolute", right: 10 },
  replaceText: { color: "#17130D", fontSize: 10, fontWeight: "700" },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  submitButton: { alignItems: "center", backgroundColor: ui.color.accent, borderRadius: ui.radius.control, flexDirection: "row", gap: 8, minHeight: ui.size.touch, justifyContent: "center", marginTop: ui.space.section },
  submitButtonDisabled: { opacity: 0.45 },
  submitText: { color: "#17130D", fontSize: 14, fontWeight: "700" },
  uploadEmpty: { alignItems: "center", flex: 1, justifyContent: "center" },
  uploadHint: { color: ui.color.muted, fontSize: ui.size.caption, marginTop: 7 },
  uploadTitle: { color: ui.color.text, fontSize: ui.size.body, marginTop: 10 },
  visibilityButton: { alignItems: "center", borderColor: ui.color.border, borderRadius: ui.radius.control, borderWidth: 1, flex: 1, flexDirection: "row", gap: 7, minHeight: ui.size.touch, justifyContent: "center" },
});
