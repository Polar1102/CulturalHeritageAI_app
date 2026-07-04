import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FluidPressable } from "@/components/tiedye-ui";

const DESIGN_RATIO = 9 / 19.5;
const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

const PRESETS = {
  "dragon-vase": {
    category: "瓷器",
    description: "青花龙纹以流动云气衬托龙形，呈现传统器物中的秩序与祥瑞寓意。",
    image: require("@/assets/images/recognition-demo-vase.png"),
    title: "青花龙纹梅瓶",
  },
  "embroidered-bird": {
    category: "刺绣",
    description: "以细密丝线表现花鸟姿态，呈现苏绣清雅细腻的艺术特征。",
    image: require("@/assets/images/plaza-suzhou-embroidery.png"),
    title: "苏绣喜鹊登梅",
  },
  "loyal-mask": {
    category: "脸谱",
    description: "以关羽红色脸谱表现忠勇、正直与传统戏曲审美。",
    image: require("@/assets/images/heritage-home-mask.png"),
    title: "关羽脸谱 · 忠勇",
  },
} as const;

export default function PublishWorkScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { height, width } = useWindowDimensions();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);
  const preset = params.id ? PRESETS[params.id as keyof typeof PRESETS] : undefined;
  const [title, setTitle] = useState(preset?.title ?? "");
  const [category, setCategory] = useState<"瓷器" | "刺绣" | "脸谱">(
    preset?.category ?? "瓷器",
  );
  const [description, setDescription] = useState(preset?.description ?? "");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [uri, setUri] = useState<string>();
  const [notice, setNotice] = useState("");
  const canSubmit = useMemo(() => title.trim() && description.trim(), [description, title]);

  const chooseImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setNotice("请允许访问相册后选择作品图片");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.9 });
    if (!result.canceled) setUri(result.assets[0].uri);
  };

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

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FluidPressable onPress={chooseImage} style={styles.imageStage}>
            {uri || preset ? (
              <Image resizeMode="cover" source={uri ? { uri } : preset?.image} style={styles.previewImage} />
            ) : (
              <View style={styles.uploadEmpty}>
                <Ionicons color={GOLD_LIGHT} name="image-outline" size={34} />
                <Text style={styles.uploadTitle}>选择作品图片</Text>
                <Text style={styles.uploadHint}>建议使用清晰、完整的作品照片</Text>
              </View>
            )}
            <View style={styles.replaceBadge}>
              <Ionicons color="#17130D" name="camera-outline" size={15} />
              <Text style={styles.replaceText}>{uri || preset ? "更换" : "上传"}</Text>
            </View>
          </FluidPressable>

          <Text style={styles.label}>作品名称</Text>
          <TextInput onChangeText={setTitle} placeholder="请输入作品名称" placeholderTextColor="#6F6A63" selectionColor={GOLD} style={styles.input} value={title} />

          <Text style={styles.label}>作品类别</Text>
          <View style={styles.optionRow}>
            {(["瓷器", "刺绣", "脸谱"] as const).map((item) => (
              <FluidPressable key={item} onPress={() => setCategory(item)} style={[styles.optionButton, category === item && styles.optionButtonActive]}>
                <Text style={[styles.optionText, category === item && styles.optionTextActive]}>{item}</Text>
              </FluidPressable>
            ))}
          </View>

          <Text style={styles.label}>作品介绍</Text>
          <TextInput multiline onChangeText={setDescription} placeholder="介绍作品的题材、工艺与文化寓意" placeholderTextColor="#6F6A63" selectionColor={GOLD} style={[styles.input, styles.descriptionInput]} textAlignVertical="top" value={description} />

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

          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <FluidPressable
            onPress={() => setNotice(canSubmit ? "作品已保存到本地，后端接入后将在此正式发布" : "请完整填写作品名称和介绍")}
            style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
          >
            <Ionicons color="#17130D" name="paper-plane-outline" size={19} />
            <Text style={styles.submitText}>{preset ? "保存修改" : "发布作品"}</Text>
          </FluidPressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 28, paddingHorizontal: 18 },
  descriptionInput: { height: 112, paddingTop: 12 },
  frame: { flex: 1 },
  header: { alignItems: "center", flexDirection: "row", height: 64, paddingHorizontal: 14 },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerSpacer: { width: 40 },
  headerTitle: { color: "#F2EADF", flex: 1, fontFamily: "serif", fontSize: 21, textAlign: "center" },
  imageStage: { backgroundColor: "#111110", borderColor: "rgba(214,170,91,0.3)", borderRadius: 16, borderWidth: 1, height: 220, overflow: "hidden" },
  input: { backgroundColor: "#111110", borderColor: "rgba(255,255,255,0.12)", borderRadius: 11, borderWidth: 1, color: "#EEE7DC", fontSize: 13, height: 50, paddingHorizontal: 14 },
  label: { color: "#B7ADA0", fontSize: 11.5, marginBottom: 8, marginTop: 17 },
  notice: { color: "#968D80", fontSize: 10.5, lineHeight: 17, marginTop: 14, textAlign: "center" },
  optionButton: { alignItems: "center", borderColor: "rgba(255,255,255,0.13)", borderRadius: 20, borderWidth: 1, flex: 1, height: 40, justifyContent: "center" },
  optionButtonActive: { backgroundColor: "rgba(214,170,91,0.13)", borderColor: GOLD },
  optionRow: { flexDirection: "row", gap: 9 },
  optionText: { color: "#7C766E", fontSize: 11.5 },
  optionTextActive: { color: GOLD_LIGHT },
  previewImage: { height: "100%", width: "100%" },
  replaceBadge: { alignItems: "center", backgroundColor: GOLD_LIGHT, borderRadius: 14, bottom: 10, flexDirection: "row", gap: 4, height: 29, paddingHorizontal: 10, position: "absolute", right: 10 },
  replaceText: { color: "#17130D", fontSize: 10, fontWeight: "700" },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  submitButton: { alignItems: "center", backgroundColor: GOLD_LIGHT, borderRadius: 13, flexDirection: "row", gap: 8, height: 49, justifyContent: "center", marginTop: 21 },
  submitButtonDisabled: { opacity: 0.45 },
  submitText: { color: "#17130D", fontSize: 14, fontWeight: "700" },
  uploadEmpty: { alignItems: "center", flex: 1, justifyContent: "center" },
  uploadHint: { color: "#6F6A63", fontSize: 10, marginTop: 7 },
  uploadTitle: { color: "#DCD3C5", fontSize: 14, marginTop: 10 },
  visibilityButton: { alignItems: "center", borderColor: "rgba(255,255,255,0.13)", borderRadius: 20, borderWidth: 1, flex: 1, flexDirection: "row", gap: 7, height: 40, justifyContent: "center" },
});
