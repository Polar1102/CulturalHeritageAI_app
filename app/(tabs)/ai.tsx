import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, FluidPressable, images } from "@/components/tiedye-ui";
import { getAppFrameWidth } from "@/utils/layout";

const clampNoise = (value: number) => Math.max(0, Math.min(1, value));

const records = [
  {
    title: "图片生成",
    prompt: "靛蓝扎染圆形纹样，中心旋转，布料纤维细腻，留白通透",
    tags: ["图片 5.0 Lite", "1:1", "2K"],
    images: [images.spiral, images.burst, images.rings, images.cloud],
    note: "已完成 · 20 秒",
  },
  {
    title: "图片生成",
    prompt: "云染方格图案，蓝白渐变，适合丝巾与布包印花",
    tags: ["图片 5.0 Lite", "3:4", "高清"],
    images: [images.grid, images.cloud, images.cloth, images.scales],
    note: "已完成 · 32 秒",
  },
  {
    title: "图片生成",
    prompt: "鱼鳞状扎染纹理，重复但不机械，边缘有手工浸染的晕染感",
    tags: ["智能参考", "4:5", "8分块"],
    images: [images.scales, images.vat, images.spiral, images.burst],
    note: "可继续编辑",
  },
];

const styleRefs = [
  { name: "经典靛蓝", image: images.spiral },
  { name: "螺旋漩涡", image: images.rings },
  { name: "雪花纹", image: images.burst },
  { name: "云染渐变", image: images.cloud },
];

export default function AI() {
  const router = useRouter();
  const params = useLocalSearchParams<{ reference?: string }>();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const sheetHeight = Math.min(height * 0.58, 540);
  const [showHeader, setShowHeader] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [kValue, setKValue] = useState("二道浸染");
  const [blockCount, setBlockCount] = useState(8);
  const [noise, setNoise] = useState(0.5);
  const [sliderWidth, setSliderWidth] = useState(1);
  const [styleName, setStyleName] = useState("经典靛蓝");
  const [draftReference, setDraftReference] = useState<string | null>(null);
  const [options, setOptions] = useState({
    symmetry: true,
    contrast: true,
    hd: false,
  });
  const fade = useRef(new Animated.Value(0)).current;
  const noiseStart = useRef(noise);

  useEffect(() => {
    if (params.reference !== "sketch") return;
    AsyncStorage.getItem("@tiedye/sketch-reference").then((uri) => {
      if (!uri) return;
      setDraftReference(uri);
      setSheetOpen(true);
    });
  }, [params.reference]);

  const headerOpacity = useMemo(
    () =>
      fade.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
      }),
    [fade],
  );

  const noisePanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: () => true,
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          noiseStart.current = noise;
          setNoise(clampNoise(event.nativeEvent.locationX / sliderWidth));
        },
        onPanResponderMove: (_event, gesture) => {
          setNoise(clampNoise(noiseStart.current + gesture.dx / sliderWidth));
        },
      }),
    [noise, sliderWidth],
  );

  const updateHeader = (offsetY: number) => {
    const next = offsetY > 40;
    if (next === showHeader) return;
    setShowHeader(next);
    Animated.timing(fade, {
      duration: 180,
      toValue: next ? 1 : 0,
      useNativeDriver: true,
    }).start();
  };

  const toggleOption = (key: keyof typeof options) => {
    setOptions((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <View style={[styles.frame, { width: frameWidth }]}>
        <Animated.View
          pointerEvents={showHeader ? "auto" : "none"}
          style={[styles.topHeader, { opacity: headerOpacity }]}
        >
          <FluidPressable style={styles.headerIcon} onPress={() => router.back()}>
            <Ionicons color={colors.ink} name="chevron-back" size={30} />
          </FluidPressable>
          <Text style={styles.headerTitle}>创作</Text>
          <View style={styles.headerActions}>
            <Ionicons color={colors.ink} name="filter-outline" size={27} />
            <Ionicons color={colors.ink} name="folder-outline" size={27} />
          </View>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.recordContent}
          onScroll={(event) => updateHeader(event.nativeEvent.contentOffset.y)}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroIntro}>
            <Text style={styles.pageEyebrow}>AI 扎染工作台</Text>
            <Text style={styles.pageTitle}>灵感记录</Text>
            <Text style={styles.pageDesc}>每一次生成都会沉淀为可继续编辑的创作片段。</Text>
          </View>

          {records.map((record, index) => (
            <View key={`${record.prompt}-${index}`} style={styles.recordCard}>
              <View style={styles.recordHead}>
                <Text style={styles.recordType}>{record.title}</Text>
                <Text style={styles.recordNote}>{record.note}</Text>
              </View>
              <Text numberOfLines={2} style={styles.promptText}>
                {record.prompt}
              </Text>
              <View style={styles.tagRow}>
                {record.tags.map((tag) => (
                  <Text key={tag} style={styles.tag}>
                    {tag}
                  </Text>
                ))}
              </View>
              <View style={styles.resultStrip}>
                {record.images.map((item, imageIndex) => (
                  <Image key={imageIndex} source={item} style={styles.resultImage} />
                ))}
              </View>
              <View style={styles.recordActions}>
                <FluidPressable style={styles.secondaryButton}>
                  <Ionicons color={colors.ink} name="create-outline" size={18} />
                  <Text style={styles.secondaryText}>重新编辑</Text>
                </FluidPressable>
                <FluidPressable style={styles.secondaryButton}>
                  <Ionicons color={colors.ink} name="refresh" size={18} />
                  <Text style={styles.secondaryText}>再次生成</Text>
                </FluidPressable>
              </View>
            </View>
          ))}
        </ScrollView>

        <Pressable style={styles.composerDock} onPress={() => setSheetOpen(true)}>
          <View style={styles.composerTextBlock}>
            <View style={styles.modePill}>
              <Text style={styles.modeText}>生成图片</Text>
              <Ionicons color={colors.cyan} name="swap-horizontal" size={16} />
            </View>
            <Text numberOfLines={1} style={styles.promptPlaceholder}>
              {draftReference ? "已载入草图参考 · 选择参数" : "选择参数"}
            </Text>
          </View>
          <View style={styles.magicButton}>
            <Ionicons color="#FFFFFF" name="sparkles" size={23} />
          </View>
        </Pressable>
      </View>

      <Modal
        animationType="slide"
        onRequestClose={() => setSheetOpen(false)}
        transparent
        visible={sheetOpen}
      >
        <Pressable style={styles.modalShade} onPress={() => setSheetOpen(false)} />
        <View style={styles.sheetHost}>
          <View style={[styles.sheet, { height: sheetHeight, width: frameWidth }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>生成设置</Text>
                <Text style={styles.sheetDesc}>参考图与参数会共同影响生成结果。</Text>
              </View>
              <FluidPressable style={styles.closeButton} onPress={() => setSheetOpen(false)}>
                <Ionicons color={colors.ink} name="close" size={22} />
              </FluidPressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.referenceCard}>
                {draftReference ? (
                  <View style={styles.draftReferenceWrap}>
                    <Image source={{ uri: draftReference }} style={styles.draftReferenceImage} />
                    <View style={styles.draftReferenceCopy}>
                      <Text style={styles.draftReferenceTitle}>草图创作参考</Text>
                      <Text style={styles.draftReferenceMeta}>已作为本次生成的构图依据</Text>
                    </View>
                    <Ionicons color={colors.blue} name="checkmark-circle" size={23} />
                  </View>
                ) : (
                  <View style={styles.addReference}>
                    <Ionicons color={colors.blue} name="add" size={38} />
                    <Text style={styles.addText}>添加参考</Text>
                  </View>
                )}
              </View>

              <View style={styles.paramCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.paramTitle}>参数选择</Text>
                  <FluidPressable style={styles.randomButton}>
                    <Ionicons color={colors.cyan} name="shuffle" size={17} />
                    <Text style={styles.randomText}>随机参数</Text>
                  </FluidPressable>
                </View>

                <Text style={styles.paramLabel}>k 值选择（浸染层数）</Text>
                <View style={styles.segmentRow}>
                  {["二道浸染", "三道浸染", "四道浸染"].map((item) => (
                    <FluidPressable
                      key={item}
                      onPress={() => setKValue(item)}
                      style={[styles.segment, kValue === item && styles.segmentActive]}
                    >
                      <Text style={[styles.segmentText, kValue === item && styles.segmentTextActive]}>
                        {item}
                      </Text>
                    </FluidPressable>
                  ))}
                </View>

                <View style={styles.sliderHeader}>
                  <Text style={styles.paramLabel}>噪声强度</Text>
                  <Text style={styles.valueBadge}>{noise.toFixed(2)}</Text>
                </View>
                <View
                  onLayout={(event) => setSliderWidth(event.nativeEvent.layout.width)}
                  style={styles.slider}
                  {...noisePanResponder.panHandlers}
                >
                  <View style={styles.sliderTrack} />
                  <View style={[styles.sliderFill, { width: `${noise * 100}%` }]} />
                  <View style={[styles.sliderThumb, { left: `${noise * 100}%` }]} />
                </View>

                <Text style={styles.paramLabel}>分块数</Text>
                <View style={styles.blockRow}>
                  {[4, 8, 12, 16].map((value) => (
                    <FluidPressable
                      key={value}
                      onPress={() => setBlockCount(value)}
                      style={[styles.blockButton, blockCount === value && styles.blockButtonActive]}
                    >
                      <Text style={[styles.blockText, blockCount === value && styles.blockTextActive]}>
                        {value}
                      </Text>
                    </FluidPressable>
                  ))}
                </View>
              </View>

              <View style={styles.styleCard}>
                <Text style={styles.paramTitle}>风格参考</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.styleRow}>
                    {styleRefs.map((item) => (
                      <FluidPressable
                        key={item.name}
                        onPress={() => setStyleName(item.name)}
                        style={[
                          styles.styleOption,
                          styleName === item.name && styles.styleOptionActive,
                        ]}
                      >
                        <Image source={item.image} style={styles.styleImage} />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.styleName,
                            styleName === item.name && styles.styleNameActive,
                          ]}
                        >
                          {item.name}
                        </Text>
                      </FluidPressable>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.optionCard}>
                {[
                  ["symmetry", "保留中心对称"],
                  ["contrast", "增强白色对比"],
                  ["hd", "生成高清图"],
                ].map(([key, label]) => {
                  const optionKey = key as keyof typeof options;
                  const checked = options[optionKey];

                  return (
                    <FluidPressable
                      key={key}
                      onPress={() => toggleOption(optionKey)}
                      style={styles.checkItem}
                    >
                      <View style={[styles.checkCircle, checked && styles.checkCircleActive]}>
                        {checked ? <Ionicons color="#FFFFFF" name="checkmark" size={18} /> : null}
                      </View>
                      <Text style={styles.checkText}>{label}</Text>
                    </FluidPressable>
                  );
                })}
              </View>

              <FluidPressable style={styles.generateButton} onPress={() => setSheetOpen(false)}>
                <Ionicons color="#FFFFFF" name="sparkles" size={26} />
                <Text style={styles.generateText}>开始生成</Text>
              </FluidPressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  addReference: {
    alignItems: "center",
    backgroundColor: "#EEF4FF",
    borderRadius: 22,
    height: 118,
    justifyContent: "center",
    width: "100%",
  },
  addText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 6,
  },
  blockButton: {
    alignItems: "center",
    backgroundColor: "#F3F6FB",
    borderRadius: 13,
    flex: 1,
    height: 46,
    justifyContent: "center",
  },
  blockButtonActive: {
    backgroundColor: colors.blue,
  },
  blockRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  blockText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800",
  },
  blockTextActive: {
    color: "#FFFFFF",
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  checkCircle: {
    alignItems: "center",
    borderColor: "#CAD3E4",
    borderRadius: 12,
    borderWidth: 1.5,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  checkCircleActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blue,
  },
  checkItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    minWidth: "45%",
  },
  checkText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: "#F2F5FA",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  draftReferenceCopy: {
    flex: 1,
  },
  draftReferenceImage: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    height: 82,
    width: 68,
  },
  draftReferenceMeta: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  draftReferenceTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "900",
  },
  draftReferenceWrap: {
    alignItems: "center",
    backgroundColor: "#EEF4FF",
    borderRadius: 18,
    flexDirection: "row",
    gap: 12,
    minHeight: 108,
    padding: 12,
  },
  composerDock: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.84)",
    borderColor: "rgba(255,255,255,0.92)",
    borderRadius: 30,
    borderWidth: 1,
    bottom: 96,
    elevation: 10,
    flexDirection: "row",
    gap: 12,
    height: 66,
    left: 16,
    paddingLeft: 22,
    paddingRight: 10,
    position: "absolute",
    right: 16,
    shadowColor: "#0D244D",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
  },
  composerTextBlock: {
    flex: 1,
    gap: 2,
  },
  frame: {
    flex: 1,
    position: "relative",
  },
  generateButton: {
    alignItems: "center",
    backgroundColor: colors.blue,
    borderRadius: 24,
    flexDirection: "row",
    gap: 12,
    height: 58,
    justifyContent: "center",
    marginTop: 14,
    shadowColor: colors.blue,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
  },
  generateText: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "900",
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 18,
  },
  headerIcon: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  headerTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900",
  },
  heroIntro: {
    paddingBottom: 18,
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  magicButton: {
    alignItems: "center",
    backgroundColor: colors.blue,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  modalShade: {
    backgroundColor: "rgba(4, 10, 26, 0.28)",
    flex: 1,
  },
  modePill: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  modeText: {
    color: colors.cyan,
    fontSize: 17,
    fontWeight: "900",
  },
  optionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 12,
    padding: 14,
  },
  pageDesc: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 8,
  },
  pageEyebrow: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: "900",
  },
  pageTitle: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 4,
  },
  paramCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginTop: 12,
    padding: 15,
  },
  paramLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "900",
    marginTop: 12,
  },
  paramTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900",
  },
  promptPlaceholder: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800",
  },
  promptText: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 25,
    marginTop: 8,
  },
  randomButton: {
    alignItems: "center",
    backgroundColor: "#EAF8FA",
    borderRadius: 12,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  randomText: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: "900",
  },
  recordActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  recordCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginBottom: 16,
    padding: 14,
    shadowColor: "#15376A",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
  },
  recordContent: {
    paddingBottom: 178,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  recordHead: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  recordNote: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
  },
  recordType: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
  },
  referenceCard: {
    backgroundColor: "#F7FAFF",
    borderColor: "#E1E8F4",
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
  },
  resultImage: {
    flex: 1,
    height: 118,
  },
  resultStrip: {
    borderRadius: 14,
    flexDirection: "row",
    gap: 1,
    marginTop: 12,
    overflow: "hidden",
  },
  safe: {
    alignItems: "center",
    backgroundColor: colors.bg,
    flex: 1,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#F2F5FA",
    borderRadius: 13,
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  secondaryText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
  },
  segment: {
    alignItems: "center",
    backgroundColor: "#F3F6FB",
    borderRadius: 14,
    flex: 1,
    height: 46,
    justifyContent: "center",
  },
  segmentActive: {
    backgroundColor: colors.blue,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  segmentText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "900",
  },
  segmentTextActive: {
    color: "#FFFFFF",
  },
  sheet: {
    backgroundColor: "rgba(246, 249, 253, 0.98)",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 14,
    paddingTop: 9,
  },
  sheetDesc: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3,
  },
  sheetHandle: {
    alignSelf: "center",
    backgroundColor: "#D2DAE8",
    borderRadius: 999,
    height: 5,
    marginBottom: 12,
    width: 42,
  },
  sheetHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sheetHost: {
    alignItems: "center",
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
  },
  sheetTitle: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900",
  },
  slider: {
    height: 42,
    justifyContent: "center",
    marginTop: 8,
  },
  sliderFill: {
    backgroundColor: colors.blue,
    borderRadius: 999,
    height: 8,
    left: 0,
    position: "absolute",
  },
  sliderHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  sliderThumb: {
    backgroundColor: colors.blue,
    borderColor: "#FFFFFF",
    borderRadius: 13,
    borderWidth: 3,
    height: 26,
    marginLeft: -13,
    position: "absolute",
    width: 26,
    zIndex: 2,
  },
  sliderTrack: {
    backgroundColor: "#D8DEE9",
    borderRadius: 999,
    height: 8,
    left: 0,
    position: "absolute",
    right: 0,
  },
  styleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginTop: 12,
    padding: 14,
  },
  styleImage: {
    borderRadius: 14,
    height: 64,
    width: 64,
  },
  styleName: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 7,
  },
  styleNameActive: {
    color: colors.blue,
  },
  styleOption: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 17,
    borderWidth: 2,
    padding: 5,
    width: 80,
  },
  styleOptionActive: {
    borderColor: colors.blue,
  },
  styleRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  tag: {
    backgroundColor: "#EEF4FB",
    borderRadius: 8,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 10,
  },
  topHeader: {
    alignItems: "center",
    backgroundColor: "rgba(245,248,253,0.94)",
    flexDirection: "row",
    height: 58,
    justifyContent: "space-between",
    left: 0,
    paddingHorizontal: 8,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 10,
  },
  valueBadge: {
    backgroundColor: "#F1F4FA",
    borderRadius: 10,
    color: colors.ink,
    fontSize: 14,
    fontWeight: "900",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
