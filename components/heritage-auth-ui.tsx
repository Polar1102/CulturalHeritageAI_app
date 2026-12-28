import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import {
  Image,
  type ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { FluidPressable } from "@/components/tiedye-ui";
import { getAppFrameWidth } from "@/utils/layout";

type IconName = ComponentProps<typeof Ionicons>["name"];

export const AUTH_GOLD = "#D5A653";
export const AUTH_GOLD_LIGHT = "#EBCB8A";

function ArtworkShade() {
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="auth-left-shade" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.98" />
          <Stop offset="0.42" stopColor="#000000" stopOpacity="0.52" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.12" />
        </LinearGradient>
        <LinearGradient id="auth-bottom-shade" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0.45" stopColor="#000000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000000" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#auth-left-shade)" height="100%" width="100%" />
      <Rect fill="url(#auth-bottom-shade)" height="100%" width="100%" />
    </Svg>
  );
}

export function HeritageAuthShell({
  background,
  children,
  mirrorBackground = false,
  onClose,
}: {
  background: ImageSourcePropType;
  children: ReactNode;
  mirrorBackground?: boolean;
  onClose: () => void;
}) {
  const { height, width } = useWindowDimensions();
  const frameWidth = getAppFrameWidth(width, height);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <View style={[styles.frame, { width: frameWidth }]}> 
        <View pointerEvents="none" style={styles.artwork}>
          <Image
            resizeMode="cover"
            source={background}
            style={[styles.artworkImage, mirrorBackground && styles.artworkImageMirrored]}
          />
          <ArtworkShade />
        </View>

        <FluidPressable onPress={onClose} style={styles.closeButton}>
          <Ionicons color="#E9E2D6" name="close" size={22} />
        </FluidPressable>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.flex}
        >
          <View style={styles.content}>
            <View pointerEvents="none" style={styles.horizontalBrand}>
              <View style={styles.seal}>
                <Text style={styles.sealText}>文遗</Text>
              </View>
              <View>
                <Text style={styles.brandTitle}>文遗智识</Text>
                <Text style={styles.brandSubtitle}>文化遗产 · 智能识读平台</Text>
              </View>
            </View>
            {children}
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

export function AuthCard({ children }: { children: ReactNode }) {
  const { height } = useWindowDimensions();
  return <View style={[styles.card, height < 780 && styles.cardCompact]}>{children}</View>;
}

export function AuthInput({
  hint,
  icon,
  right,
  ...inputProps
}: TextInputProps & {
  hint?: string;
  icon: IconName;
  right?: ReactNode;
}) {
  return (
    <View style={[styles.inputRow, hint && styles.inputRowWithHint]}>
      <Ionicons color={AUTH_GOLD} name={icon} size={19} />
      <View style={styles.inputBody}>
        <TextInput
          {...inputProps}
          placeholderTextColor="#77736D"
          selectionColor={AUTH_GOLD}
          style={styles.input}
        />
        {hint ? <Text style={styles.inputHint}>{hint}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function GoldButton({
  disabled,
  label,
  onPress,
}: {
  disabled?: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <FluidPressable
      onPress={disabled ? undefined : onPress}
      style={[styles.goldButton, disabled && styles.goldButtonDisabled]}
    >
      <Text style={[styles.goldButtonText, disabled && styles.goldButtonTextDisabled]}>{label}</Text>
    </FluidPressable>
  );
}

const styles = StyleSheet.create({
  artwork: {
    height: 350,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  artworkImage: {
    height: "100%",
    width: "100%",
  },
  artworkImageMirrored: {
    transform: [{ scaleX: -1 }],
  },
  card: {
    backgroundColor: "rgba(14,14,13,0.96)",
    borderColor: "rgba(213,166,83,0.42)",
    borderRadius: 22,
    borderWidth: 1,
    paddingBottom: 22,
    paddingHorizontal: 27,
    paddingTop: 24,
    shadowColor: "#000000",
    shadowOffset: { height: 14, width: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 28,
  },
  cardCompact: {
    paddingBottom: 17,
    paddingHorizontal: 23,
    paddingTop: 18,
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: "rgba(8,8,8,0.58)",
    borderColor: "rgba(213,166,83,0.34)",
    borderRadius: 19,
    borderWidth: 1,
    height: 38,
    justifyContent: "center",
    position: "absolute",
    right: 16,
    top: 8,
    width: 38,
    zIndex: 4,
  },
  flex: {
    flex: 1,
  },
  brandSubtitle: {
    color: "rgba(213,166,83,0.7)",
    fontSize: 8.5,
    letterSpacing: 2,
    marginTop: 3,
  },
  brandTitle: {
    color: "#F0E8D9",
    fontFamily: "serif",
    fontSize: 19,
    letterSpacing: 2.4,
  },
  content: {
    flex: 1,
    paddingBottom: 8,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  frame: {
    flex: 1,
    overflow: "hidden",
  },
  goldButton: {
    alignItems: "center",
    backgroundColor: "#C7A168",
    borderColor: "#DFC083",
    borderRadius: 9,
    borderWidth: 1,
    height: 45,
    justifyContent: "center",
    marginTop: 16,
    shadowColor: AUTH_GOLD,
    shadowOffset: { height: 7, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
  goldButtonDisabled: {
    backgroundColor: "#67583F",
    borderColor: "#76674D",
    shadowOpacity: 0,
  },
  goldButtonText: {
    color: "#FFF9EE",
    fontFamily: "serif",
    fontSize: 17,
    letterSpacing: 2,
  },
  goldButtonTextDisabled: {
    color: "rgba(255,249,238,0.42)",
  },
  input: {
    color: "#ECE6DB",
    flex: 1,
    fontSize: 13.5,
    height: "100%",
    padding: 0,
  },
  inputBody: {
    flex: 1,
    minWidth: 0,
  },
  inputHint: {
    color: "#6F6B65",
    fontSize: 9.5,
    marginTop: 2,
  },
  inputRow: {
    alignItems: "center",
    backgroundColor: "rgba(24,24,23,0.92)",
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    height: 49,
    paddingHorizontal: 14,
  },
  inputRowWithHint: {
    height: 54,
  },
  safe: {
    alignItems: "center",
    backgroundColor: "#000000",
    flex: 1,
  },
  horizontalBrand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    height: 54,
    marginBottom: 12,
    paddingRight: 48,
  },
  seal: {
    alignItems: "center",
    borderColor: AUTH_GOLD_LIGHT,
    borderRadius: 2,
    borderWidth: 1,
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  sealText: {
    color: AUTH_GOLD_LIGHT,
    fontFamily: "serif",
    fontSize: 8,
    lineHeight: 10,
    textAlign: "center",
    width: 17,
  },
});
