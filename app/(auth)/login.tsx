import React, { useState } from "react";
import { StyleSheet, View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Shield, Home, ShieldAlert, Sparkles } from "lucide-react-native";
import Theme from "@/theme";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { useAuthStore } from "@/stores/AuthStore";
import { Role } from "@/types";

export default function LoginScreen() {
  const router = useRouter();
  const setRole = useAuthStore((s) => s.setRole);
  const [selected, setSelected] = useState<Role>("resident");

  const handleLogin = () => {
    // Set global role state
    setRole(selected);
    // Route to respective role layout
    if (selected === "resident") {
      router.replace("/(resident)/dashboard");
    } else if (selected === "security") {
      router.replace("/(security)/dashboard");
    } else if (selected === "admin") {
      router.replace("/(admin)/dashboard");
    }
  };

  const getIcon = (role: Role, isSelected: boolean) => {
    const color = isSelected ? Theme.colors.gold : Theme.colors.textSecondary;
    const size = 28;
    switch (role) {
      case "security":
        return <Shield size={size} color={color} />;
      case "admin":
        return <ShieldAlert size={size} color={color} />;
      case "resident":
      default:
        return <Home size={size} color={color} />;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Sparkles size={12} color={Theme.colors.gold} />
          <Text style={styles.badgeText}>NBHD PLATINUM</Text>
        </View>
        <Text style={styles.monogram}>N</Text>
        <Text style={styles.title}>Welcome to NBHD</Text>
        <Text style={styles.subtitle}>Select your portal to enter the neighborhood OS</Text>
      </View>

      <View style={styles.cardsContainer}>
        {/* Resident Portal */}
        <Card
          variant={selected === "resident" ? "outlined" : "muted"}
          onPress={() => setSelected("resident")}
          style={[
            styles.roleCard,
            selected === "resident" && { borderColor: Theme.colors.gold, borderWidth: 2 },
          ]}
        >
          <View style={styles.roleHeader}>
            {getIcon("resident", selected === "resident")}
            <Text style={[styles.roleTitle, selected === "resident" && styles.selectedText]}>
              Resident Portal
            </Text>
          </View>
          <Text style={styles.roleDesc}>
            Manage visitors, deliveries, invoices, community activities, and amenities.
          </Text>
        </Card>

        {/* Security Portal */}
        <Card
          variant={selected === "security" ? "outlined" : "muted"}
          onPress={() => setSelected("security")}
          style={[
            styles.roleCard,
            selected === "security" && { borderColor: Theme.colors.gold, borderWidth: 2 },
          ]}
        >
          <View style={styles.roleHeader}>
            {getIcon("security", selected === "security")}
            <Text style={[styles.roleTitle, selected === "security" && styles.selectedText]}>
              Security Gatekeeper
            </Text>
          </View>
          <Text style={styles.roleDesc}>
            Validate visitor passes, scan vehicles, manage parcel inventory, and log logs.
          </Text>
        </Card>

        {/* Admin Portal */}
        <Card
          variant={selected === "admin" ? "outlined" : "muted"}
          onPress={() => setSelected("admin")}
          style={[
            styles.roleCard,
            selected === "admin" && { borderColor: Theme.colors.gold, borderWidth: 2 },
          ]}
        >
          <View style={styles.roleHeader}>
            {getIcon("admin", selected === "admin")}
            <Text style={[styles.roleTitle, selected === "admin" && styles.selectedText]}>
              Society Administration
            </Text>
          </View>
          <Text style={styles.roleDesc}>
            Access executive metrics, resolve complaints, post notices, and manage security staff.
          </Text>
        </Card>
      </View>

      <Button
        label={`Enter as ${selected.charAt(0).toUpperCase() + selected.slice(1)}`}
        variant="primary"
        size="lg"
        onPress={handleLogin}
        style={styles.continueBtn}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Theme.colors.background,
    paddingHorizontal: Theme.spacing.xxl,
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: "space-between",
  },
  header: {
    alignItems: "center",
    marginBottom: Theme.spacing.xxl,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.goldSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.radius.sm,
    gap: 4,
    marginBottom: Theme.spacing.lg,
  },
  badgeText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 9,
    fontWeight: "700",
    color: Theme.colors.gold,
    letterSpacing: 1.5,
  },
  monogram: {
    fontFamily: Theme.fonts.display,
    fontSize: 48,
    fontWeight: "200",
    color: Theme.colors.gold,
    marginBottom: Theme.spacing.xs,
  },
  title: {
    fontFamily: Theme.fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  subtitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: Theme.spacing.xs,
    paddingHorizontal: 20,
    opacity: 0.8,
  },
  cardsContainer: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xxl,
  },
  roleCard: {
    padding: Theme.spacing.lg,
  },
  roleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xs,
  },
  roleTitle: {
    fontFamily: Theme.fonts.display,
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  selectedText: {
    color: Theme.colors.gold,
  },
  roleDesc: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    lineHeight: 15,
    marginLeft: 40, // align with header title
  },
  continueBtn: {
    width: "100%",
  },
});
