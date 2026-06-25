import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { User, LogOut, MessageSquare, BookOpen, ChevronRight } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import BottomSheet from "@/components/BottomSheet";
import Badge from "@/components/Badge";
import { useResidentStore } from "@/stores/store";
import { HelpArticle } from "@/types";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function SettingsScreen() {
  const router = useRouter();
  const {
    supportMessages,
    helpArticles,
    sendSupportMessage,
    refreshResidentData,
  } = useResidentStore();

  // Chat and Article state
  const [supportVisible, setSupportVisible] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);

  useEffect(() => {
    refreshResidentData();
  }, []);

  const handleSendChat = () => {
    if (!chatInput) return;
    sendSupportMessage(chatInput, "resident");
    setChatInput("");
  };

  const handleLogout = () => {
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <Header title="OS Settings" />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* User Card */}
        <Card variant="outlined" style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>AM</Text>
          </View>
          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>Aarav Mehta</Text>
            <Text style={styles.profileFlat}>Flat A-1003 · Resident Owner</Text>
          </View>
        </Card>

        {/* Settings Links */}
        <Text style={styles.sectionHeader}>Support & Help</Text>
        <Card variant="flat" style={styles.linksCard}>
          <Pressable style={styles.linkItem} onPress={() => setSupportVisible(true)}>
            <View style={styles.linkLeft}>
              <MessageSquare size={18} color={Theme.colors.gold} />
              <Text style={styles.linkLabel}>Concierge Helpdesk</Text>
            </View>
            <ChevronRight size={18} color={Theme.colors.textSecondary} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.linkItem} onPress={() => {}}>
            <View style={styles.linkLeft}>
              <User size={18} color={Theme.colors.gold} />
              <Text style={styles.linkLabel}>My Household</Text>
            </View>
            <ChevronRight size={18} color={Theme.colors.textSecondary} />
          </Pressable>
        </Card>

        {/* Help Center Guides */}
        <Text style={styles.sectionHeader}>Knowledge Center</Text>
        <View style={styles.articlesList}>
          {helpArticles.map((art) => (
            <Card
              key={art.id}
              variant="outlined"
              style={styles.articleCard}
              onPress={() => setSelectedArticle(art)}
            >
              <View style={styles.articleHeader}>
                <BookOpen size={16} color={Theme.colors.gold} />
                <Text style={styles.articleCategory}>{art.category}</Text>
              </View>
              <Text style={styles.articleTitle}>{art.title}</Text>
              <Text style={styles.articleSummary} numberOfLines={2}>
                {art.content}
              </Text>
            </Card>
          ))}
        </View>

        {/* Portal Switching */}
        <Button
          label="Switch Portals / Log Out"
          variant="outline"
          onPress={handleLogout}
          icon={<LogOut size={16} color={Theme.colors.textPrimary} />}
          style={styles.logoutBtn}
        />
      </ScrollView>

      {/* Concierge Support BottomSheet */}
      <BottomSheet
        visible={supportVisible}
        onClose={() => setSupportVisible(false)}
        title="OS Concierge Chat"
      >
        <View style={styles.chatWrapper}>
          <ScrollView
            style={styles.chatScroll}
            contentContainerStyle={styles.chatContent}
          >
            {supportMessages.map((msg) => {
              const isAdmin = msg.sender === "admin";
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.msgBubble,
                    isAdmin ? styles.adminMsg : styles.residentMsg,
                  ]}
                >
                  <Text style={[styles.msgText, isAdmin && styles.adminMsgText]}>
                    {msg.body}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              placeholder="Type your message..."
              placeholderTextColor={Theme.colors.textSecondary + "80"}
              value={chatInput}
              onChangeText={setChatInput}
            />
            <Button label="Send" variant="text" onPress={handleSendChat} />
          </View>
        </View>
      </BottomSheet>

      {/* Help Article Viewer BottomSheet */}
      <BottomSheet
        visible={selectedArticle !== null}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title}
      >
        {selectedArticle && (
          <View style={styles.articleContent}>
            <Badge label={selectedArticle.category} variant="gold" style={styles.artBadge} />
            <Text style={styles.articleBodyText}>
              {selectedArticle.content}
            </Text>
            <Button
              label="Got it"
              variant="primary"
              onPress={() => setSelectedArticle(null)}
              style={styles.artCloseBtn}
            />
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContainer: {
    paddingHorizontal: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  avatarText: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontFamily: Theme.fonts.sans,
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  profileFlat: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    fontFamily: Theme.fonts.display,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.md,
    letterSpacing: 0.2,
  },
  linksCard: {
    padding: 0,
    marginBottom: Theme.spacing.xl,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Theme.spacing.lg,
  },
  linkLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
  },
  linkLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
  },
  articlesList: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xxl,
  },
  articleCard: {
    padding: Theme.spacing.md,
  },
  articleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.xs,
  },
  articleCategory: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.gold,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  articleTitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  articleSummary: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    lineHeight: 15,
  },
  logoutBtn: {
    width: "100%",
    marginTop: Theme.spacing.md,
  },
  chatWrapper: {
    height: 350,
    justifyContent: "space-between",
  },
  chatScroll: {
    flex: 1,
    marginBottom: Theme.spacing.md,
  },
  chatContent: {
    gap: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
  },
  msgBubble: {
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    maxWidth: "80%",
  },
  residentMsg: {
    alignSelf: "flex-end",
    backgroundColor: Theme.colors.goldSoft,
  },
  adminMsg: {
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.surfaceMuted,
  },
  msgText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textPrimary,
    lineHeight: 16,
  },
  adminMsgText: {
    color: Theme.colors.textPrimary,
  },
  chatInputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.md,
    paddingLeft: Theme.spacing.md,
    height: 48,
  },
  chatInput: {
    flex: 1,
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    color: Theme.colors.textPrimary,
    height: "100%",
  },
  articleContent: {
    paddingVertical: Theme.spacing.sm,
  },
  artBadge: {
    marginBottom: Theme.spacing.md,
  },
  articleBodyText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    color: Theme.colors.textPrimary,
    lineHeight: 18,
    marginBottom: Theme.spacing.xl,
  },
  artCloseBtn: {
    width: "100%",
  },
});
