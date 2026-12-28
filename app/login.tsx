import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/components/auth-context";
import { dataSourceMode } from "@/services/data";
import {
  AuthCard,
  AuthInput,
  AUTH_GOLD_LIGHT,
  GoldButton,
  HeritageAuthShell,
} from "@/components/heritage-auth-ui";
import { FluidPressable } from "@/components/tiedye-ui";

const FACE_IMAGE = require("@/assets/images/heritage-home-mask.png");

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [remembered, setRemembered] = useState(false);
  const [notice, setNotice] = useState("");
  const canSubmit = useMemo(
    () => account.trim().length > 0 && password.length >= 4,
    [account, password],
  );

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const submit = async () => {
    if (!canSubmit) return;
    setNotice("");
    try {
      await signIn(account, password, remembered);
      router.replace("/");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "登录失败");
    }
  };

  return (
    <>
      <StatusBar style="light" />
      <HeritageAuthShell
        background={FACE_IMAGE}
        mirrorBackground
        onClose={close}
      >
        <AuthCard>
          <Text style={styles.title}>登录文遗智识</Text>
          <Text style={styles.subtitle}>探索文化遗产，传承千年智慧</Text>

          <View style={styles.fields}>
            <AuthInput
              autoCapitalize="none"
              icon="phone-portrait-outline"
              keyboardType="email-address"
              onChangeText={setAccount}
              placeholder={dataSourceMode === "api" ? "用户名" : "手机号 / 邮箱"}
              value={account}
            />
            <AuthInput
              autoCapitalize="none"
              icon="lock-closed-outline"
              onChangeText={setPassword}
              placeholder="密码"
              right={
                <FluidPressable
                  onPress={() => setPasswordVisible((visible) => !visible)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    color="#8B867F"
                    name={passwordVisible ? "eye-outline" : "eye-off-outline"}
                    size={19}
                  />
                </FluidPressable>
              }
              secureTextEntry={!passwordVisible}
              value={password}
            />
          </View>

          <View style={styles.optionRow}>
            <FluidPressable
              onPress={() => setRemembered((value) => !value)}
              style={styles.rememberButton}
            >
              <View style={[styles.checkbox, remembered && styles.checkboxActive]}>
                {remembered ? <Ionicons color="#15110A" name="checkmark" size={13} /> : null}
              </View>
              <Text style={styles.optionText}>记住我</Text>
            </FluidPressable>
            <FluidPressable onPress={() => setNotice("密码找回功能将在后端接口接入后开放")}> 
              <Text style={styles.linkText}>忘记密码？</Text>
            </FluidPressable>
          </View>

          <GoldButton disabled={!canSubmit} label="登录" onPress={submit} />
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>或使用其他方式登录</Text>
            <View style={styles.divider} />
          </View>

          <FluidPressable
            onPress={() => setNotice("微信登录将在后端接口接入后开放")}
            style={styles.wechatButton}
          >
            <Ionicons color={AUTH_GOLD_LIGHT} name="chatbubbles" size={23} />
          </FluidPressable>

          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>还没有账号？</Text>
            <FluidPressable onPress={() => router.push("/register")}>
              <Text style={styles.switchAction}>立即注册</Text>
            </FluidPressable>
          </View>
        </AuthCard>
      </HeritageAuthShell>
    </>
  );
}

const styles = StyleSheet.create({
  checkbox: {
    alignItems: "center",
    borderColor: "#7E7565",
    borderRadius: 999,
    borderWidth: 1,
    height: 18,
    justifyContent: "center",
    width: 18,
  },
  checkboxActive: {
    backgroundColor: AUTH_GOLD_LIGHT,
    borderColor: AUTH_GOLD_LIGHT,
  },
  divider: {
    backgroundColor: "rgba(255,255,255,0.12)",
    flex: 1,
    height: 1,
  },
  dividerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  dividerText: {
    color: "#77736D",
    fontSize: 10.5,
  },
  eyeButton: {
    alignItems: "center",
    height: 35,
    justifyContent: "center",
    width: 35,
  },
  fields: {
    gap: 11,
    marginTop: 18,
  },
  linkText: {
    color: AUTH_GOLD_LIGHT,
    fontSize: 11.5,
  },
  notice: {
    color: "#A69D90",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 9,
    textAlign: "center",
  },
  optionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  optionText: {
    color: "#E7E0D5",
    fontSize: 11.5,
  },
  rememberButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  subtitle: {
    color: "#77736D",
    fontSize: 12,
    marginTop: 7,
  },
  switchAction: {
    color: AUTH_GOLD_LIGHT,
    fontSize: 13,
  },
  switchPrompt: {
    color: "#76716B",
    fontSize: 13,
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 19,
  },
  title: {
    color: "#F1E8D9",
    fontFamily: "serif",
    fontSize: 25,
    letterSpacing: 1.2,
  },
  wechatButton: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "rgba(28,28,27,0.94)",
    borderColor: "rgba(213,166,83,0.2)",
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    justifyContent: "center",
    marginTop: 12,
    width: 48,
  },
});
