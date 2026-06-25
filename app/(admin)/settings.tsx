import React from "react";
import { StyleSheet, View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { LogOut, ShieldCheck, Home } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";

export default function AdminSettings() {
  const router = useRouter();

  const handleLogout = () => {
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <Header title="OS Settings" />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Admin Profile Card */}
        <Card variant="outlined" style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>PS</Text>
          </View>
          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>Priya Sundaram</Text>
            <Text style={styles.profileRole}>Society Administrator</Text>
          </View>
        </Card>

        <Text style={styles.sectionHeader}>Society Control</Text>
        <Card variant="flat" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Home size={18} color={Theme.colors.gold} />
            <View>
              <Text style={styles.infoTitle}>Society Registry</Text>
              <Text style={styles.infoDesc}>Harmony Heights Residency</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <ShieldCheck size={18} color={Theme.colors.gold} />
            <View>
              <Text style={styles.infoTitle}>Active Gatekeepers</Text>
              <Text style={styles.infoDesc}>3 Officers (Gate 1, Gate 2, Patrol)</Text>
            </View>
          </View>
        </Card>

        {/* Portal Switcher Button */}
        <Button
          label="Switch Portals / Log Out"
          variant="outline"
          onPress={handleLogout}
          icon={<LogOut size={16} color={Theme.colors.textPrimary} />}
          style={styles.logoutBtn}
        />
      </ScrollView>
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
  profileRole: {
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
  infoCard: {
    padding: 0,
    marginBottom: Theme.spacing.xl,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
    padding: Theme.spacing.lg,
  },
  infoTitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.textPrimary,
  },
  infoDesc: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
  },
  logoutBtn: {
    width: "100%",
    marginTop: Theme.spacing.md,
  },
});
