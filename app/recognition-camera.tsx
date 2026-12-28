import Ionicons from "@expo/vector-icons/Ionicons";
import { CameraView, useCameraPermissions, type CameraType, type FlashMode } from "expo-camera";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { RecognitionFlowSteps } from "@/components/recognition-flow";
import { mobileTheme as ui } from "@/constants/mobile-theme";
import { normalizeRecognitionCategory } from "@/constants/recognition";
import { pickRecognitionImage } from "@/utils/image-upload";

export default function RecognitionCameraScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const category = normalizeRecognitionCategory(params.category);
  const cameraRef = useRef<CameraView>(null);
  const permissionRequested = useRef(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (
      permission &&
      !permission.granted &&
      permission.canAskAgain &&
      !permissionRequested.current
    ) {
      permissionRequested.current = true;
      requestPermission();
    }
  }, [permission, requestPermission]);

  const openConfirm = (uri: string) => {
    router.push({ pathname: "/recognition-confirm", params: { category, uri } });
  };

  const takePhoto = async () => {
    if (!ready || capturing || !cameraRef.current) return;
    setCapturing(true);
    setNotice("");
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.92 });
      if (photo?.uri) openConfirm(photo.uri);
      else setNotice("没有拍到照片，请重试。");
    } catch {
      setNotice("拍照失败，请重试或从相册选择。");
    } finally {
      setCapturing(false);
    }
  };

  const chooseFromLibrary = async () => {
    const result = await pickRecognitionImage();
    if (result.error) setNotice(result.error);
    if (!result.canceled) openConfirm(result.asset.uri);
  };

  if (!permission?.granted) {
    return (
      <HeritageScreen usePhoneWidth>
        <HeritageHeader title="拍摄照片" onBack={() => router.back()} />
        <RecognitionFlowSteps current={0} />
        <View style={styles.permissionScreen}>
          <Ionicons color={heritageColors.gold} name="camera-outline" size={48} />
          <Text style={styles.permissionTitle}>需要相机权限</Text>
          <Text style={styles.permissionText}>开启权限后即可拍摄文物图片</Text>
          <HeritagePressable onPress={requestPermission} style={styles.permissionButton}>
            <Text style={styles.permissionButtonText}>开启相机</Text>
          </HeritagePressable>
          <HeritagePressable onPress={chooseFromLibrary} style={styles.cancelButton}>
            <Text style={styles.cancelText}>从相册选择</Text>
          </HeritagePressable>
          {notice ? <Text style={styles.permissionText}>{notice}</Text> : null}
        </View>
      </HeritageScreen>
    );
  }

  return (
    <HeritageScreen usePhoneWidth>
      <HeritageHeader title="拍摄照片" onBack={() => router.back()} right={
        <HeritagePressable accessibilityLabel="闪光灯" accessibilityState={{ selected: flash === "on" }}
          onPress={() => setFlash((value) => value === "off" ? "on" : "off")} style={styles.roundControl}>
          <Ionicons color={flash === "on" ? ui.color.accent : ui.color.text}
            name={flash === "on" ? "flash" : "flash-off-outline"} size={22} />
        </HeritagePressable>
      } />
      <RecognitionFlowSteps current={0} />
      <View style={styles.cameraPage}>
        <CameraView
          key={facing}
          facing={facing}
          flash={flash}
          onCameraReady={() => setReady(true)}
          onMountError={() => { setReady(false); setNotice("相机无法启动，请从相册选择。"); }}
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.cameraShade} />

        <View style={styles.guideFrame}>
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />
          <View style={styles.gridVerticalLeft} />
          <View style={styles.gridVerticalRight} />
          <View style={styles.gridHorizontalTop} />
          <View style={styles.gridHorizontalBottom} />
          <View style={styles.guideLabel}>
            <Text style={styles.guideLabelText}>请让文物主体保持完整</Text>
          </View>
        </View>
      </View>
      {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
        <View style={styles.cameraFooter}>
          <HeritagePressable onPress={chooseFromLibrary} style={styles.footerAction}>
            <Ionicons color="#FFFFFF" name="image-outline" size={24} />
            <Text style={styles.footerLabel}>相册</Text>
          </HeritagePressable>
          <HeritagePressable
            accessibilityLabel="拍照"
            disabled={!ready || capturing}
            onPress={takePhoto}
            style={[styles.shutterOuter, (!ready || capturing) && styles.shutterDisabled]}
          >
            <View style={styles.shutterInner} />
          </HeritagePressable>
          <HeritagePressable
            onPress={() => {
              setReady(false);
              setFacing((value) => value === "back" ? "front" : "back");
            }}
            style={styles.footerAction}
          >
            <Ionicons color="#FFFFFF" name="camera-reverse-outline" size={25} />
            <Text style={styles.footerLabel}>翻转</Text>
          </HeritagePressable>
        </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  cameraFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
  },
  cameraPage: { backgroundColor: "#000000", flex: 1, overflow: "hidden", marginHorizontal: ui.space.gutter, borderRadius: ui.radius.card },
  cameraShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.1)",
    pointerEvents: "none",
  },
  cancelButton: { marginTop: 22, paddingHorizontal: 24, paddingVertical: 12 },
  cancelText: { color: "#8B867D", fontSize: 14 },
  corner: { borderColor: heritageColors.goldLight, height: 44, position: "absolute", width: 44 },
  cornerBottomLeft: { borderBottomWidth: 2, borderLeftWidth: 2, bottom: 0, left: 0 },
  cornerBottomRight: { borderBottomWidth: 2, borderRightWidth: 2, bottom: 0, right: 0 },
  cornerTopLeft: { borderLeftWidth: 2, borderTopWidth: 2, left: 0, top: 0 },
  cornerTopRight: { borderRightWidth: 2, borderTopWidth: 2, right: 0, top: 0 },
  footerAction: { alignItems: "center", justifyContent: "center", minHeight: ui.size.touch, gap: 5, width: 64 },
  footerLabel: { color: heritageColors.goldLight, fontSize: 12 },
  gridHorizontalBottom: { backgroundColor: "rgba(255,255,255,0.12)", bottom: "33%", height: 1, left: 0, position: "absolute", right: 0 },
  gridHorizontalTop: { backgroundColor: "rgba(255,255,255,0.12)", height: 1, left: 0, position: "absolute", right: 0, top: "33%" },
  gridVerticalLeft: { backgroundColor: "rgba(255,255,255,0.12)", bottom: 0, left: "33%", position: "absolute", top: 0, width: 1 },
  gridVerticalRight: { backgroundColor: "rgba(255,255,255,0.12)", bottom: 0, position: "absolute", right: "33%", top: 0, width: 1 },
  guideFrame: {
    borderColor: "rgba(240,209,142,0.32)",
    borderRadius: 22,
    borderWidth: 1,
    bottom: "12%",
    left: 24,
    position: "absolute",
    pointerEvents: "none",
    right: 24,
    top: "12%",
  },
  guideLabel: {
    alignSelf: "center",
    backgroundColor: "rgba(10,10,10,0.72)",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    position: "absolute",
    top: "48%",
  },
  guideLabelText: { color: "#EEEAE3", fontSize: 14 },
  notice: {
    alignSelf: "center",
    backgroundColor: "rgba(10,10,10,0.82)",
    borderRadius: 12,
    color: heritageColors.goldLight,
    fontSize: 11,
    paddingHorizontal: 14,
    paddingVertical: 8,
    textAlign: "center",
  },
  permissionButton: {
    alignItems: "center",
    backgroundColor: heritageColors.goldLight,
    borderRadius: 22,
    height: 48,
    justifyContent: "center",
    marginTop: 28,
    width: 170,
  },
  permissionButtonText: { color: "#17130C", fontSize: 15, fontWeight: "800" },
  permissionScreen: { alignItems: "center", flex: 1, justifyContent: "center", paddingHorizontal: 30 },
  permissionText: { color: "#77726A", fontSize: 13, marginTop: 9 },
  permissionTitle: { color: heritageColors.text, fontSize: 22, fontWeight: "800", marginTop: 20 },
  roundControl: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  shutterDisabled: { opacity: 0.5 },
  shutterInner: { backgroundColor: "#F4F1EA", borderRadius: 26, height: 52, width: 52 },
  shutterOuter: {
    alignItems: "center",
    borderColor: heritageColors.goldLight,
    borderRadius: 40,
    borderWidth: 2,
    height: 68,
    justifyContent: "center",
    width: 68,
  },
});
