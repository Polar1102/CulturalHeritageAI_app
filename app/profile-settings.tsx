import Ionicons from "@expo/vector-icons/Ionicons";
import { Redirect, useRouter } from "expo-router";
import type { ComponentProps } from "react";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { type UserRole, useAuth } from "@/components/auth-context";
import {
  HeritageHeader,
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";

type IconName = ComponentProps<typeof Ionicons>["name"];

const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");

const roleLabels: Record<UserRole, string> = {
  designer: "设计师 / 研究者",
  expert: "文化专家",
  visitor: "游客",
};

const ROLE_OPTIONS: { description: string; id: UserRole; label: string }[] = [
  { id: "visitor", label: "游客", description: "浏览与识读" },
  { id: "designer", label: "设计师 / 研究者", description: "创作与研究" },
  { id: "expert", label: "文化专家", description: "可维护知识条目" },
];

function SectionTitle({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Ionicons color={heritageColors.goldLight} name={icon} size={18} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function SettingRow({
  detail,
  icon,
  label,
  onPress,
  tone = "default",
}: {
  detail?: string;
  icon: IconName;
  label: string;
  onPress?: () => void;
  tone?: "default" | "danger" | "success";
}) {
  const color = tone === "danger" ? "#C45B4B" : tone === "success" ? "#84BE8F" : "#EAE2D4";
  return (
    <HeritagePressable onPress={onPress} style={styles.settingRow}>
      <Ionicons color={heritageColors.goldLight} name={icon} size={21} />
      <Text style={[styles.settingLabel, { color }]}>{label}</Text>
      {detail ? <Text numberOfLines={1} style={styles.settingDetail}>{detail}</Text> : null}
      <Ionicons color="#BDB5A8" name="chevron-forward" size={19} />
    </HeritagePressable>
  );
}

export default function ProfileSettingsScreen() {
  const router = useRouter();
  const auth = useAuth();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [draftName, setDraftName] = useState(auth.displayName);
  const [draftBio, setDraftBio] = useState(auth.bio);

  const dirty = editing && (draftName !== auth.displayName || draftBio !== auth.bio);

  if (auth.isReady && !auth.isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const saveProfile = async () => {
    await auth.updateProfile({ bio: draftBio, displayName: draftName });
    setEditing(false);
    setNotice("个人资料已保存");
  };

  const changeRole = async (role: UserRole) => {
    try {
      await auth.updateRole(role);
      setNotice(role === "expert" ? "已切换为文化专家，材料证明入口已预留" : `已切换为${roleLabels[role]}`);
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "身份变更失败");
    }
  };

  const signOut = async () => {
    await auth.signOut();
    router.replace("/");
  };

  return (
    <HeritageScreen>
      <View style={styles.root}>
        <Image source={VASE_IMAGE} style={styles.backdrop} />
        <View pointerEvents="none" style={styles.shade} />
        <HeritageHeader
          onBack={() => (router.canGoBack() ? router.back() : router.replace("/profile"))}
          title="设置"
        />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SectionTitle icon="person-circle-outline" title="个人资料" />
          <View style={styles.card}>
            <HeritagePressable onPress={() => setEditing(true)} style={styles.profileTop}>
              <Image source={VASE_IMAGE} style={styles.profileAvatar} />
              <View style={styles.profileCopy}>
                {editing ? (
                  <TextInput
                    onChangeText={setDraftName}
                    placeholder="请输入昵称"
                    placeholderTextColor="#777069"
                    selectionColor={heritageColors.gold}
                    style={styles.nameInput}
                    value={draftName}
                  />
                ) : (
                  <Text style={styles.profileName}>{auth.displayName}</Text>
                )}
                <Text style={styles.profileRole}>{roleLabels[auth.role]}</Text>
              </View>
              <Ionicons color="#D1C8B9" name={editing ? "checkmark-circle-outline" : "create-outline"} size={23} />
            </HeritagePressable>
            <View style={styles.divider} />
            <View style={styles.bioRow}>
              <Ionicons color={heritageColors.goldLight} name="person-outline" size={21} />
              <Text style={styles.bioLabel}>个人简介</Text>
              {editing ? (
                <TextInput
                  multiline
                  onChangeText={setDraftBio}
                  placeholder="写一句关于你的文化兴趣"
                  placeholderTextColor="#777069"
                  selectionColor={heritageColors.gold}
                  style={styles.bioInput}
                  value={draftBio}
                />
              ) : (
                <Text numberOfLines={1} style={styles.bioText}>{auth.bio}</Text>
              )}
            </View>
            <View style={styles.divider} />
            <SettingRow
              detail={auth.phone || "待绑定"}
              icon="phone-portrait-outline"
              label="手机号"
              onPress={() => setNotice("手机号绑定将在后端接口接入后开放")}
            />
            <View style={styles.divider} />
            <SettingRow
              detail={auth.email || "待绑定"}
              icon="mail-outline"
              label="邮箱"
              onPress={() => setNotice("邮箱绑定将在后端接口接入后开放")}
            />
          </View>

          <SectionTitle icon="shield-checkmark-outline" title="身份认证" />
          <View style={styles.card}>
            <SettingRow detail="已认证" icon="id-card-outline" label="实名认证" tone="success" />
            <View style={styles.divider} />
            <SettingRow detail={roleLabels[auth.role]} icon="briefcase-outline" label="当前身份" />
            <View style={styles.identityBlock}>
              <Text style={styles.identityIntro}>申请身份转换</Text>
              <Text style={styles.identityHint}>注册或申请成为文化专家需提交材料证明；本阶段先保留入口，可自由切换。</Text>
              <View style={styles.roleGrid}>
                {ROLE_OPTIONS.map((role) => {
                  const selected = role.id === auth.role;
                  return (
                    <HeritagePressable
                      key={role.id}
                      onPress={() => changeRole(role.id)}
                      style={[styles.roleOption, selected && styles.roleOptionActive]}
                    >
                      <Text style={[styles.roleOptionLabel, selected && styles.roleOptionLabelActive]}>{role.label}</Text>
                      <Text numberOfLines={1} style={styles.roleOptionDescription}>{role.description}</Text>
                    </HeritagePressable>
                  );
                })}
              </View>
              <View style={styles.materialPlaceholder}>
                <Ionicons color={heritageColors.goldLight} name="document-attach-outline" size={18} />
                <Text style={styles.materialText}>材料证明：后续接入上传与审核</Text>
              </View>
            </View>
          </View>

          <SectionTitle icon="lock-closed-outline" title="账号安全" />
          <View style={styles.card}>
            <SettingRow icon="key-outline" label="修改密码" onPress={() => setNotice("修改密码将在后端接口接入后开放")} />
            <View style={styles.divider} />
            <SettingRow detail={auth.email ? "已绑定" : "未绑定"} icon="mail-unread-outline" label="绑定邮箱" onPress={() => setNotice("绑定邮箱将在后端接口接入后开放")} />
            <View style={styles.divider} />
            <SettingRow detail={auth.phone ? "已绑定" : "未绑定"} icon="phone-portrait-outline" label="绑定手机号" onPress={() => setNotice("绑定手机号将在后端接口接入后开放")} />
            <View style={styles.divider} />
            <SettingRow detail="本机 1 台" icon="desktop-outline" label="登录设备管理" onPress={() => setNotice("设备管理将在账号系统接入后开放")} />
          </View>

          <SectionTitle icon="information-circle-outline" title="账号状态" />
          <View style={styles.card}>
            <SettingRow icon="log-out-outline" label="退出登录" onPress={signOut} tone="danger" />
          </View>

          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        </ScrollView>

        {dirty ? (
          <View style={styles.saveBar}>
            <HeritagePressable onPress={saveProfile} style={styles.saveButton}>
              <Text style={styles.saveText}>保存修改</Text>
            </HeritagePressable>
          </View>
        ) : null}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  backdrop: { height: 190, opacity: 0.2, position: "absolute", right: -55, top: -12, width: 220 },
  bioInput: { color: "#F1E8D9", flex: 1, fontSize: 12, lineHeight: 18, minHeight: 40, paddingVertical: 0, textAlign: "right" },
  bioLabel: { color: "#EAE2D4", fontSize: 15, marginLeft: 14 },
  bioRow: { alignItems: "center", flexDirection: "row", minHeight: 58, paddingHorizontal: 16 },
  bioText: { color: "#9C958B", flex: 1, fontSize: 12, textAlign: "right" },
  card: { backgroundColor: "rgba(17,16,14,0.94)", borderColor: "#443D33", borderRadius: 17, borderWidth: 1, marginHorizontal: 20, marginTop: 10, overflow: "hidden" },
  content: { paddingBottom: 116 },
  divider: { backgroundColor: "rgba(255,255,255,0.08)", height: 1, marginHorizontal: 16 },
  identityBlock: { borderTopColor: "rgba(255,255,255,0.08)", borderTopWidth: 1, padding: 16 },
  identityHint: { color: "#8D867C", fontSize: 11, lineHeight: 17, marginTop: 5 },
  identityIntro: { color: "#F1E8D9", fontFamily: "serif", fontSize: 16 },
  materialPlaceholder: { alignItems: "center", backgroundColor: "rgba(214,170,91,0.08)", borderColor: "rgba(214,170,91,0.22)", borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 8, marginTop: 12, paddingHorizontal: 12, paddingVertical: 10 },
  materialText: { color: "#AFA69A", fontSize: 11 },
  nameInput: { color: "#F3EBDD", fontFamily: "serif", fontSize: 19, padding: 0 },
  notice: { color: heritageColors.goldLight, fontSize: 12, marginTop: 14, textAlign: "center" },
  profileAvatar: { borderColor: heritageColors.goldLight, borderRadius: 29, borderWidth: 1, height: 58, width: 58 },
  profileCopy: { flex: 1, marginLeft: 14 },
  profileName: { color: "#F3EBDD", fontFamily: "serif", fontSize: 19 },
  profileRole: { color: "#9D968C", fontSize: 12, marginTop: 5 },
  profileTop: { alignItems: "center", flexDirection: "row", minHeight: 84, paddingHorizontal: 16 },
  roleGrid: { flexDirection: "row", gap: 8, marginTop: 12 },
  roleOption: { alignItems: "center", borderColor: "rgba(255,255,255,0.12)", borderRadius: 18, borderWidth: 1, flex: 1, minHeight: 56, justifyContent: "center", paddingHorizontal: 4 },
  roleOptionActive: { backgroundColor: "rgba(214,170,91,0.16)", borderColor: heritageColors.goldLight },
  roleOptionDescription: { color: "#81796F", fontSize: 9, marginTop: 4 },
  roleOptionLabel: { color: "#A9A198", fontSize: 11, textAlign: "center" },
  roleOptionLabelActive: { color: heritageColors.goldLight, fontWeight: "700" },
  root: { flex: 1, position: "relative" },
  saveBar: { backgroundColor: "rgba(3,3,3,0.88)", bottom: 0, left: 0, padding: 18, position: "absolute", right: 0 },
  saveButton: { alignItems: "center", backgroundColor: heritageColors.goldLight, borderRadius: 14, height: 54, justifyContent: "center" },
  saveText: { color: "#181207", fontFamily: "serif", fontSize: 18, letterSpacing: 1 },
  sectionTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 17 },
  sectionTitleRow: { alignItems: "center", flexDirection: "row", gap: 8, marginHorizontal: 22, marginTop: 18 },
  settingDetail: { color: "#9A938A", flex: 1, fontSize: 12, textAlign: "right" },
  settingLabel: { flexShrink: 0, fontSize: 15, marginLeft: 14 },
  settingRow: { alignItems: "center", flexDirection: "row", minHeight: 61, paddingHorizontal: 16 },
  shade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.18)" },
});
