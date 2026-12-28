import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { type UserRole, useAuth } from "@/components/auth-context";
import {
  AuthCard,
  AuthInput,
  AUTH_GOLD_LIGHT,
  GoldButton,
  HeritageAuthShell,
} from "@/components/heritage-auth-ui";
import { FluidPressable } from "@/components/tiedye-ui";

const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");

const ROLE_OPTIONS: {
  description: string;
  icon: "accessibility-outline" | "leaf-outline" | "library-outline";
  label: string;
  role: UserRole;
}[] = [
  { description: "浏览与识读", icon: "accessibility-outline", label: "游客", role: "visitor" },
  { description: "创作与研究", icon: "leaf-outline", label: "设计师 / 研究者", role: "designer" },
  { description: "专业研究", icon: "library-outline", label: "文化专家", role: "expert" },
];

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [role, setRole] = useState<UserRole>("visitor");
  const [agreed, setAgreed] = useState(false);
  const [notice, setNotice] = useState("");

  const canSubmit = useMemo(
    () =>
      username.trim().length >= 2 &&
      account.trim().length > 0 &&
      password.length >= 6 &&
      password === confirmPassword &&
      agreed,
    [account, agreed, confirmPassword, password, username],
  );

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/login");
  };

  const submit = async () => {
    if (!canSubmit) return;
    setNotice("");
    try {
      await register({ account, displayName: username, password, role });
      router.replace("/");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "注册失败");
    }
  };

  return (
    <>
      <StatusBar style="light" />
      <HeritageAuthShell background={VASE_IMAGE} onClose={close}>
        <AuthCard>
          <Text style={styles.title}>注册文遗智识</Text>
          <Text style={styles.subtitle}>开启文化遗产智能识读之旅</Text>

          <View style={styles.fields}>
            <AuthInput
              autoCapitalize="none"
              hint="2-16位，支持中英文和数字组合"
              icon="person-outline"
              maxLength={16}
              onChangeText={setUsername}
              placeholder="用户名"
              value={username}
            />
            <AuthInput
              autoCapitalize="none"
              icon="phone-portrait-outline"
              keyboardType="email-address"
              onChangeText={setAccount}
              placeholder="手机号 / 邮箱"
              value={account}
            />
            <AuthInput
              autoCapitalize="none"
              icon="lock-closed-outline"
              onChangeText={setPassword}
              placeholder="设置密码"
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
            <AuthInput
              autoCapitalize="none"
              icon="lock-closed-outline"
              onChangeText={setConfirmPassword}
              placeholder="确认密码"
              right={
                <FluidPressable
                  onPress={() => setConfirmVisible((visible) => !visible)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    color="#8B867F"
                    name={confirmVisible ? "eye-outline" : "eye-off-outline"}
                    size={19}
                  />
                </FluidPressable>
              }
              secureTextEntry={!confirmVisible}
              value={confirmPassword}
            />
          </View>

          <Text style={styles.sectionTitle}>选择身份</Text>
          <Text style={styles.sectionHint}>便于我们为你提供更精准的内容与服务</Text>
          <View style={styles.roleRow}>
            {ROLE_OPTIONS.map((item) => {
              const selected = role === item.role;
              return (
                <FluidPressable
                  key={item.role}
                  onPress={() => setRole(item.role)}
                  style={[styles.roleCard, selected && styles.roleCardSelected]}
                >
                  <Ionicons
                    color={selected ? AUTH_GOLD_LIGHT : "#819489"}
                    name={item.icon}
                    size={20}
                  />
                  <Text
                    numberOfLines={2}
                    style={[styles.roleLabel, selected && styles.roleLabelSelected]}
                  >
                    {item.label}
                  </Text>
                  <Text numberOfLines={1} style={styles.roleDescription}>
                    {item.description}
                  </Text>
                </FluidPressable>
              );
            })}
          </View>

          {role === "expert" ? (
            <View style={styles.materialSlot}>
              <Ionicons color={AUTH_GOLD_LIGHT} name="document-attach-outline" size={15} />
              <Text style={styles.materialSlotText}>材料证明入口已预留，后续接入上传与审核</Text>
            </View>
          ) : null}

          <GoldButton disabled={!canSubmit} label="注册" onPress={submit} />
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}

          <FluidPressable onPress={() => setAgreed((value) => !value)} style={styles.agreementRow}>
            <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
              {agreed ? <Ionicons color="#15110A" name="checkmark" size={13} /> : null}
            </View>
            <Text style={styles.agreementText}>
              我已阅读并同意 <Text style={styles.agreementLink}>《用户协议》</Text> 和
              <Text style={styles.agreementLink}>《隐私政策》</Text>
            </Text>
          </FluidPressable>

          <View style={styles.switchRow}>
            <View style={styles.switchRule} />
            <Text style={styles.switchPrompt}>已有账号？</Text>
            <FluidPressable onPress={() => router.replace("/login")}>
              <Text style={styles.switchAction}>立即登录</Text>
            </FluidPressable>
            <View style={styles.switchRule} />
          </View>
        </AuthCard>
      </HeritageAuthShell>
    </>
  );
}

const styles = StyleSheet.create({
  agreementLink: {
    color: AUTH_GOLD_LIGHT,
  },
  agreementRow: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    maxWidth: 286,
  },
  agreementText: {
    color: "#77736D",
    flex: 1,
    fontSize: 10,
    lineHeight: 16,
  },
  checkbox: {
    alignItems: "center",
    borderColor: "#6F6A62",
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
  eyeButton: {
    alignItems: "center",
    height: 35,
    justifyContent: "center",
    width: 35,
  },
  fields: {
    gap: 9,
    marginTop: 18,
  },
  materialSlot: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "rgba(213,166,83,0.08)",
    borderColor: "rgba(243,210,143,0.22)",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 7,
    marginTop: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  materialSlotText: {
    color: "#AFA69A",
    flex: 1,
    fontSize: 9.5,
  },
  notice: {
    color: "#C7A871",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 9,
    textAlign: "center",
  },
  roleCard: {
    alignItems: "center",
    backgroundColor: "rgba(18,22,20,0.72)",
    borderColor: "rgba(107,134,116,0.38)",
    borderRadius: 28,
    borderWidth: 1,
    flex: 1,
    height: 60,
    justifyContent: "center",
    minWidth: 0,
    paddingHorizontal: 4,
  },
  roleCardSelected: {
    backgroundColor: "rgba(48,37,21,0.76)",
    borderColor: AUTH_GOLD_LIGHT,
  },
  roleDescription: {
    color: "#716C65",
    fontSize: 8,
    marginTop: 2,
  },
  roleLabel: {
    color: "#98A49C",
    fontSize: 9.5,
    marginTop: 2,
    textAlign: "center",
  },
  roleLabelSelected: {
    color: AUTH_GOLD_LIGHT,
  },
  roleRow: {
    flexDirection: "row",
    gap: 7,
    marginTop: 8,
  },
  sectionHint: {
    color: "#716D67",
    fontSize: 9.5,
    marginTop: 4,
  },
  sectionTitle: {
    color: "#E9E0D1",
    fontFamily: "serif",
    fontSize: 14,
    marginTop: 13,
  },
  subtitle: {
    color: "#77736D",
    fontSize: 11.5,
    marginTop: 6,
  },
  switchAction: {
    color: AUTH_GOLD_LIGHT,
    fontSize: 12,
  },
  switchPrompt: {
    color: "#77736D",
    fontSize: 12,
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    marginTop: 16,
  },
  switchRule: {
    backgroundColor: "rgba(255,255,255,0.12)",
    height: 1,
    width: 34,
  },
  title: {
    color: "#F1E8D9",
    fontFamily: "serif",
    fontSize: 24,
    letterSpacing: 1.2,
  },
});
