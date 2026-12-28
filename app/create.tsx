import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import type { ComponentProps } from "react";
import {
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import type { NativeTouchEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { G, Image as SvgImage, Path, Rect } from "react-native-svg";
import { captureRef } from "react-native-view-shot";

import { colors, FluidPressable } from "@/components/tiedye-ui";
import { pickValidatedImage } from "@/utils/image-upload";
import { getAppFrameWidth } from "@/utils/layout";

type IconName = ComponentProps<typeof Ionicons>["name"];
type Tool = "brush" | "eraser";
type Stroke = {
  color: string;
  id: string;
  layerId: string;
  path: string;
  width: number;
};
type Layer = {
  id: string;
  locked: boolean;
  name: string;
  opacity: number;
  visible: boolean;
};
type TransformState = { scale: number; x: number; y: number };

const PALETTE = ["#091433", "#17469E", "#12A8BC", "#6464D9"];
const BRUSH_SIZES = [2, 5, 9, 14, 20];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const touchDistance = (touches: readonly NativeTouchEvent[]) => {
  if (touches.length < 2) return 1;
  return Math.hypot(touches[1].pageX - touches[0].pageX, touches[1].pageY - touches[0].pageY);
};

const touchCenter = (touches: readonly NativeTouchEvent[]) => ({
  x: (touches[0].pageX + touches[1].pageX) / 2,
  y: (touches[0].pageY + touches[1].pageY) / 2,
});

export default function CreateScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);
  const canvasWidth = Math.max(1, frameWidth - 28);
  const canvasHeight = Math.min(468, Math.max(352, height * 0.49));
  const canvasRef = useRef<View>(null);

  const [tool, setTool] = useState<Tool>("brush");
  const [brushColor, setBrushColor] = useState(PALETTE[1]);
  const [brushSize, setBrushSize] = useState(5);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  const [importedImage, setImportedImage] = useState<string | null>(null);
  const [layers, setLayers] = useState<Layer[]>([
    { id: "reference", name: "参考图", visible: true, locked: true, opacity: 0.72 },
    { id: "sketch-1", name: "草图 1", visible: true, locked: false, opacity: 1 },
  ]);
  const [activeLayerId, setActiveLayerId] = useState("sketch-1");
  const [layerSheetOpen, setLayerSheetOpen] = useState(false);
  const [transform, setTransform] = useState<TransformState>({ scale: 1, x: 0, y: 0 });
  const [notice, setNotice] = useState("单指绘制 · 双指缩放和平移");

  const transformRef = useRef(transform);
  const drawingId = useRef<string | null>(null);
  const currentPath = useRef("");
  const pinchStart = useRef<{
    centerX: number;
    centerY: number;
    distance: number;
    transform: TransformState;
  } | null>(null);

  const activeLayer = layers.find((layer) => layer.id === activeLayerId);

  const updateTransform = (next: TransformState) => {
    transformRef.current = next;
    setTransform(next);
  };

  const beginPinch = (touches: readonly NativeTouchEvent[]) => {
    const center = touchCenter(touches);
    pinchStart.current = {
      centerX: center.x,
      centerY: center.y,
      distance: touchDistance(touches),
      transform: transformRef.current,
    };
    drawingId.current = null;
  };

  const canvasResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderGrant: (event) => {
          const touches = event.nativeEvent.touches;
          if (touches.length >= 2) {
            beginPinch(touches);
            return;
          }
          if (activeLayer?.locked) {
            setNotice("当前图层已锁定，请先在图层面板解锁");
            return;
          }

          const current = transformRef.current;
          const x = (event.nativeEvent.locationX - current.x) / current.scale;
          const y = (event.nativeEvent.locationY - current.y) / current.scale;
          const id = `stroke-${Date.now()}-${Math.random()}`;
          const path = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          drawingId.current = id;
          currentPath.current = path;
          setRedoStack([]);
          setStrokes((items) => [
            ...items,
            {
              color: tool === "eraser" ? "#FFFFFF" : brushColor,
              id,
              layerId: activeLayerId,
              path,
              width: tool === "eraser" ? Math.max(18, brushSize * 2.4) : brushSize,
            },
          ]);
        },
        onPanResponderMove: (event) => {
          const touches = event.nativeEvent.touches;
          if (touches.length >= 2) {
            if (!pinchStart.current) beginPinch(touches);
            const start = pinchStart.current;
            if (!start) return;
            const center = touchCenter(touches);
            const nextScale = clamp(
              start.transform.scale * (touchDistance(touches) / Math.max(start.distance, 1)),
              0.65,
              3,
            );
            updateTransform({
              scale: nextScale,
              x: start.transform.x + center.x - start.centerX,
              y: start.transform.y + center.y - start.centerY,
            });
            return;
          }
          if (!drawingId.current) return;
          const current = transformRef.current;
          const x = (event.nativeEvent.locationX - current.x) / current.scale;
          const y = (event.nativeEvent.locationY - current.y) / current.scale;
          currentPath.current += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
          const nextPath = currentPath.current;
          setStrokes((items) =>
            items.map((stroke) =>
              stroke.id === drawingId.current ? { ...stroke, path: nextPath } : stroke,
            ),
          );
        },
        onPanResponderRelease: () => {
          drawingId.current = null;
          pinchStart.current = null;
        },
        onPanResponderTerminate: () => {
          drawingId.current = null;
          pinchStart.current = null;
        },
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
      }),
    [activeLayer?.locked, activeLayerId, brushColor, brushSize, tool],
  );

  const undo = () => {
    setStrokes((items) => {
      const last = items.at(-1);
      if (!last) return items;
      setRedoStack((redo) => [...redo, last]);
      return items.slice(0, -1);
    });
  };

  const redo = () => {
    setRedoStack((items) => {
      const last = items.at(-1);
      if (!last) return items;
      setStrokes((current) => [...current, last]);
      return items.slice(0, -1);
    });
  };

  const clearLayer = () => {
    setStrokes((items) => items.filter((stroke) => stroke.layerId !== activeLayerId));
    setRedoStack([]);
    setNotice("当前图层已清空");
  };

  const importImage = async () => {
    const result = await pickValidatedImage({ quality: 1 });
    if (result.error) {
      setNotice(result.error);
      return;
    }
    if (result.canceled) return;
    setImportedImage(result.asset.uri);
    setNotice("参考图片已放入独立图层");
  };

  const exportCanvas = async (forAI: boolean) => {
    try {
      const visibleLayerIds = new Set(
        layers.filter((layer) => layer.visible).map((layer) => layer.id),
      );
      const referenceLayer = layers.find((layer) => layer.id === "reference");
      const webSvg = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}">`,
        `<rect width="100%" height="100%" fill="#ffffff"/>`,
        importedImage && referenceLayer?.visible
          ? `<image href="${escapeXml(importedImage)}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" opacity="${referenceLayer.opacity}"/>`
          : "",
        ...strokes
          .filter((stroke) => visibleLayerIds.has(stroke.layerId))
          .map(
            (stroke) =>
              `<path d="${escapeXml(stroke.path)}" fill="none" stroke="${escapeXml(stroke.color)}" stroke-width="${stroke.width}" stroke-linecap="round" stroke-linejoin="round"/>`,
          ),
        "</svg>",
      ].join("");
      const uri =
        Platform.OS === "web"
          ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(webSvg)}`
          : await captureRef(canvasRef, { format: "png", quality: 1 });
      await AsyncStorage.setItem("@tiedye/sketch-reference", uri);
      if (forAI) {
        router.push({ pathname: "/ai", params: { reference: "sketch" } });
      } else {
        setNotice("草图已保存到本机创作记录");
      }
    } catch {
      setNotice("画布正在准备，请稍后再试");
    }
  };

  const toggleLayer = (id: string, key: "locked" | "visible") => {
    setLayers((items) =>
      items.map((layer) => (layer.id === id ? { ...layer, [key]: !layer[key] } : layer)),
    );
  };

  const addLayer = () => {
    const number = layers.filter((layer) => layer.id.startsWith("sketch")).length + 1;
    const id = `sketch-${Date.now()}`;
    setLayers((items) => [
      ...items,
      { id, name: `草图 ${number}`, visible: true, locked: false, opacity: 1 },
    ]);
    setActiveLayerId(id);
  };

  const resetView = () => updateTransform({ scale: 1, x: 0, y: 0 });

  const toolItems: { icon: IconName; label: string; onPress: () => void; selected?: boolean }[] = [
    { icon: "brush", label: "画笔", onPress: () => setTool("brush"), selected: tool === "brush" },
    { icon: "backspace-outline", label: "橡皮", onPress: () => setTool("eraser"), selected: tool === "eraser" },
    { icon: "arrow-undo", label: "撤销", onPress: undo },
    { icon: "image-outline", label: "导入", onPress: importImage },
    { icon: "layers-outline", label: "图层", onPress: () => setLayerSheetOpen(true) },
  ];

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={[styles.frame, { width: frameWidth }]}>
          <View style={styles.header}>
            <FluidPressable onPress={() => router.back()} style={styles.headerIcon}>
              <Ionicons color={colors.ink} name="chevron-back" size={25} />
            </FluidPressable>
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle}>草图创作</Text>
              <Text numberOfLines={1} style={styles.headerStatus}>{notice}</Text>
            </View>
            <FluidPressable onPress={() => exportCanvas(false)} style={styles.saveButton}>
              <Text style={styles.saveText}>保存</Text>
            </FluidPressable>
          </View>

          <View style={styles.canvasCard}>
            <View style={styles.canvasTopActions}>
              <FluidPressable onPress={resetView} style={styles.zoomBadge}>
                <Ionicons color={colors.blue} name="scan-outline" size={16} />
                <Text style={styles.zoomText}>{Math.round(transform.scale * 100)}%</Text>
              </FluidPressable>
              <FluidPressable onPress={() => setLayerSheetOpen(true)} style={styles.layerBadge}>
                <Ionicons color={colors.blue} name="layers-outline" size={17} />
                <Text style={styles.layerBadgeText}>{layers.length} 图层</Text>
              </FluidPressable>
            </View>

            <View
              ref={canvasRef}
              style={[styles.canvas, { height: canvasHeight, width: canvasWidth }]}
              {...canvasResponder.panHandlers}
            >
              <Svg height={canvasHeight} width={canvasWidth}>
                <Rect fill="#FFFFFF" height={canvasHeight} width={canvasWidth} />
                <G transform={`translate(${transform.x} ${transform.y}) scale(${transform.scale})`}>
                  {importedImage && layers.find((layer) => layer.id === "reference")?.visible ? (
                    <SvgImage
                      height={canvasHeight}
                      href={{ uri: importedImage }}
                      opacity={layers.find((layer) => layer.id === "reference")?.opacity ?? 0.72}
                      preserveAspectRatio="xMidYMid slice"
                      width={canvasWidth}
                    />
                  ) : null}
                  {strokes.map((stroke) => {
                    const layer = layers.find((item) => item.id === stroke.layerId);
                    if (!layer?.visible) return null;
                    return (
                      <Path
                        d={stroke.path}
                        fill="none"
                        key={stroke.id}
                        opacity={layer.opacity}
                        stroke={stroke.color}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={stroke.width}
                      />
                    );
                  })}
                </G>
              </Svg>
            </View>

            <View style={styles.historyDock}>
              <FluidPressable onPress={undo} style={styles.historyButton}>
                <Ionicons color={strokes.length ? colors.blue : "#B6BDCA"} name="arrow-undo" size={20} />
              </FluidPressable>
              <View style={styles.historyRule} />
              <FluidPressable onPress={redo} style={styles.historyButton}>
                <Ionicons color={redoStack.length ? colors.blue : "#B6BDCA"} name="arrow-redo" size={20} />
              </FluidPressable>
            </View>
          </View>

          <View style={styles.toolCard}>
            <View style={styles.toolRow}>
              {toolItems.map((item) => (
                <FluidPressable
                  key={item.label}
                  onPress={item.onPress}
                  style={[styles.toolButton, item.selected && styles.toolButtonActive]}
                >
                  <Ionicons color={item.selected ? colors.blue : colors.ink} name={item.icon} size={23} />
                  <Text style={[styles.toolLabel, item.selected && styles.toolLabelActive]}>{item.label}</Text>
                </FluidPressable>
              ))}
            </View>

            <View style={styles.brushSettings}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.settingRow}>
                  {PALETTE.map((color) => (
                    <FluidPressable
                      key={color}
                      onPress={() => { setBrushColor(color); setTool("brush"); }}
                      style={[styles.colorSwatchOuter, brushColor === color && styles.colorSwatchSelected]}
                    >
                      <View style={[styles.colorSwatch, { backgroundColor: color }]} />
                    </FluidPressable>
                  ))}
                  <View style={styles.settingDivider} />
                  {BRUSH_SIZES.map((size) => (
                    <FluidPressable
                      key={size}
                      onPress={() => setBrushSize(size)}
                      style={[styles.sizeButton, brushSize === size && styles.sizeButtonActive]}
                    >
                      <View style={[styles.sizeDot, { height: size, width: size }]} />
                    </FluidPressable>
                  ))}
                </View>
              </ScrollView>
              <FluidPressable onPress={clearLayer} style={styles.clearButton}>
                <Ionicons color="#A34A58" name="trash-outline" size={19} />
              </FluidPressable>
            </View>
          </View>

          <FluidPressable onPress={() => exportCanvas(true)} style={styles.aiButton}>
            <Ionicons color="#FFFFFF" name="sparkles" size={23} />
            <View>
              <Text style={styles.aiButtonText}>用于 AI 生成</Text>
              <Text style={styles.aiButtonSub}>将当前画布作为参考图</Text>
            </View>
            <Ionicons color="#FFFFFF" name="arrow-forward" size={22} />
          </FluidPressable>
        </View>
      </ScrollView>

      <Modal animationType="slide" onRequestClose={() => setLayerSheetOpen(false)} transparent visible={layerSheetOpen}>
        <Pressable onPress={() => setLayerSheetOpen(false)} style={styles.modalShade} />
        <View style={styles.sheetHost}>
          <View
            style={[
              styles.layerSheet,
              { height: Math.min(Math.max(height * 0.44, 330), 430), width: frameWidth },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>图层管理</Text>
                <Text style={styles.sheetSub}>选择图层后继续绘制</Text>
              </View>
              <FluidPressable onPress={addLayer} style={styles.addLayerButton}>
                <Ionicons color={colors.blue} name="add" size={20} />
                <Text style={styles.addLayerText}>新建</Text>
              </FluidPressable>
            </View>
            <ScrollView
              contentContainerStyle={styles.layerList}
              showsVerticalScrollIndicator={false}
            >
              {[...layers].reverse().map((layer) => (
                <FluidPressable
                  key={layer.id}
                  onPress={() => setActiveLayerId(layer.id)}
                  style={[styles.layerItem, activeLayerId === layer.id && styles.layerItemActive]}
                >
                  <View style={styles.layerThumb}>
                    <Ionicons color={colors.blue} name={layer.id === "reference" ? "image-outline" : "brush-outline"} size={21} />
                  </View>
                  <View style={styles.layerCopy}>
                    <Text style={styles.layerName}>{layer.name}</Text>
                    <Text style={styles.layerMeta}>{layer.locked ? "已锁定" : "可编辑"} · {Math.round(layer.opacity * 100)}%</Text>
                  </View>
                  <FluidPressable onPress={() => toggleLayer(layer.id, "visible")} style={styles.smallIconButton}>
                    <Ionicons color={colors.muted} name={layer.visible ? "eye-outline" : "eye-off-outline"} size={21} />
                  </FluidPressable>
                  <FluidPressable onPress={() => toggleLayer(layer.id, "locked")} style={styles.smallIconButton}>
                    <Ionicons color={colors.muted} name={layer.locked ? "lock-closed-outline" : "lock-open-outline"} size={19} />
                  </FluidPressable>
                </FluidPressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  addLayerButton: { alignItems: "center", backgroundColor: "#EDF3FF", borderRadius: 13, flexDirection: "row", gap: 5, paddingHorizontal: 12, paddingVertical: 9 },
  addLayerText: { color: colors.blue, fontSize: 13, fontWeight: "900" },
  aiButton: { alignItems: "center", backgroundColor: colors.blue, borderRadius: 20, flexDirection: "row", gap: 12, height: 64, justifyContent: "center", marginBottom: 26, marginTop: 14, paddingHorizontal: 20, shadowColor: colors.blue, shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.23, shadowRadius: 18 },
  aiButtonSub: { color: "rgba(255,255,255,0.72)", fontSize: 11, fontWeight: "700", marginTop: 2 },
  aiButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  brushSettings: { alignItems: "center", backgroundColor: "#F7F9FD", borderRadius: 15, flexDirection: "row", marginTop: 10, minHeight: 54, paddingHorizontal: 8 },
  canvas: { backgroundColor: "#FFFFFF", borderColor: "#DCE3EF", borderRadius: 22, borderStyle: "dashed", borderWidth: 1, overflow: "hidden" },
  canvasCard: { backgroundColor: "#FFFFFF", borderRadius: 25, padding: 8, position: "relative", shadowColor: "#15376A", shadowOffset: { height: 10, width: 0 }, shadowOpacity: 0.07, shadowRadius: 20 },
  canvasTopActions: { flexDirection: "row", justifyContent: "space-between", left: 18, position: "absolute", right: 18, top: 18, zIndex: 3 },
  clearButton: { alignItems: "center", borderLeftColor: "#DFE4EE", borderLeftWidth: 1, height: 34, justifyContent: "center", marginLeft: 8, width: 38 },
  colorSwatch: { borderRadius: 999, height: 22, width: 22 },
  colorSwatchOuter: { alignItems: "center", borderColor: "transparent", borderRadius: 16, borderWidth: 2, height: 32, justifyContent: "center", width: 32 },
  colorSwatchSelected: { borderColor: colors.blue },
  frame: { maxWidth: 430, paddingHorizontal: 14 },
  header: { alignItems: "center", flexDirection: "row", gap: 10, marginBottom: 12 },
  headerCopy: { alignItems: "center", flex: 1 },
  headerIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 18, height: 42, justifyContent: "center", width: 42 },
  headerStatus: { color: colors.muted, fontSize: 10, fontWeight: "700", marginTop: 3, maxWidth: 200 },
  headerTitle: { color: colors.ink, fontSize: 20, fontWeight: "900" },
  historyButton: { alignItems: "center", height: 38, justifyContent: "center", width: 42 },
  historyDock: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.94)", borderRadius: 17, bottom: 18, flexDirection: "row", position: "absolute", right: 18, shadowColor: "#14315E", shadowOffset: { height: 6, width: 0 }, shadowOpacity: 0.13, shadowRadius: 14 },
  historyRule: { backgroundColor: colors.line, height: 22, width: 1 },
  layerBadge: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.92)", borderRadius: 14, flexDirection: "row", gap: 5, paddingHorizontal: 10, paddingVertical: 7 },
  layerBadgeText: { color: colors.blue, fontSize: 11, fontWeight: "900" },
  layerCopy: { flex: 1 },
  layerItem: { alignItems: "center", borderColor: "transparent", borderRadius: 16, borderWidth: 1, flexDirection: "row", gap: 10, minHeight: 62, paddingHorizontal: 10 },
  layerItemActive: { backgroundColor: "#F1F5FD", borderColor: "#D9E4F8" },
  layerList: { gap: 6, paddingBottom: 16 },
  layerMeta: { color: colors.muted, fontSize: 11, fontWeight: "700", marginTop: 3 },
  layerName: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  layerSheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: "hidden", paddingBottom: 18, paddingHorizontal: 14, paddingTop: 9 },
  layerThumb: { alignItems: "center", backgroundColor: "#EAF1FC", borderRadius: 12, height: 42, justifyContent: "center", width: 42 },
  modalShade: { backgroundColor: "rgba(3,10,27,0.28)", flex: 1 },
  page: { alignItems: "center", backgroundColor: colors.bg, flexGrow: 1, paddingTop: 8 },
  safe: { backgroundColor: colors.bg, flex: 1 },
  saveButton: { alignItems: "center", backgroundColor: colors.blue, borderRadius: 16, height: 42, justifyContent: "center", width: 66 },
  saveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  settingDivider: { backgroundColor: "#DDE3ED", height: 30, marginHorizontal: 4, width: 1 },
  settingRow: { alignItems: "center", flexDirection: "row", gap: 4, paddingRight: 4 },
  sheetHandle: { alignSelf: "center", backgroundColor: "#D3DBE8", borderRadius: 999, height: 5, marginBottom: 13, width: 40 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  sheetHost: { alignItems: "center", bottom: 0, left: 0, position: "absolute", right: 0 },
  sheetSub: { color: colors.muted, fontSize: 12, fontWeight: "700", marginTop: 3 },
  sheetTitle: { color: colors.ink, fontSize: 20, fontWeight: "900" },
  sizeButton: { alignItems: "center", borderColor: "transparent", borderRadius: 15, borderWidth: 1, height: 32, justifyContent: "center", width: 32 },
  sizeButtonActive: { backgroundColor: "#E8EFFC", borderColor: colors.blue },
  sizeDot: { backgroundColor: colors.ink, borderRadius: 999, minHeight: 2, minWidth: 2 },
  smallIconButton: { alignItems: "center", height: 38, justifyContent: "center", width: 34 },
  toolButton: { alignItems: "center", borderRadius: 14, flex: 1, gap: 5, height: 62, justifyContent: "center" },
  toolButtonActive: { backgroundColor: "#EDF3FF" },
  toolCard: { backgroundColor: "#FFFFFF", borderRadius: 22, marginTop: 14, padding: 10, shadowColor: "#15376A", shadowOffset: { height: 8, width: 0 }, shadowOpacity: 0.06, shadowRadius: 18 },
  toolLabel: { color: colors.muted, fontSize: 11, fontWeight: "800" },
  toolLabelActive: { color: colors.blue },
  toolRow: { flexDirection: "row" },
  zoomBadge: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.92)", borderRadius: 14, flexDirection: "row", gap: 5, paddingHorizontal: 10, paddingVertical: 7 },
  zoomText: { color: colors.blue, fontSize: 11, fontWeight: "900" },
});
