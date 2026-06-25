import React, { useState, useEffect } from "react";
import { StyleSheet, View, Text, ScrollView, Pressable } from "react-native";
import { ClipboardList, Users, Shield, Sparkles } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import { useSecurityStore } from "@/stores/store";
import { fmtRel, fmtTime } from "@/utils/format";

type LogTab = "activity" | "audit";

export default function AuditsScreen() {
  const [activeTab, setActiveTab] = useState<LogTab>("activity");
  const { activity, audit, refreshSecurityData } = useSecurityStore();

  useEffect(() => {
    refreshSecurityData();
  }, []);

  const renderActivityLogs = () => {
    return (
      <View style={styles.tabContent}>
        {activity.length === 0 ? (
          <Text style={styles.emptyText}>No activity recorded today.</Text>
        ) : (
          activity.map((act) => (
            <Card key={act.id} variant="outlined" style={styles.logCard}>
              <View style={styles.logHeader}>
                <View style={styles.actorInfo}>
                  <Users size={14} color={Theme.colors.gold} />
                  <Text style={styles.actorRole}>{act.role.toUpperCase()}</Text>
                </View>
                <Text style={styles.timeText}>{fmtRel(act.at)}</Text>
              </View>
              <Text style={styles.logMsg}>{act.message}</Text>
            </Card>
          ))
        )}
      </View>
    );
  };

  const renderAuditLogs = () => {
    return (
      <View style={styles.tabContent}>
        {audit.length === 0 ? (
          <Text style={styles.emptyText}>No audit entries logged.</Text>
        ) : (
          audit.map((aud) => {
            const isOk = aud.result === "ok";
            return (
              <Card key={aud.id} variant="outlined" style={styles.logCard}>
                <View style={styles.logHeader}>
                  <Text style={styles.actorName}>{aud.actor}</Text>
                  <Badge
                    label={aud.result}
                    variant={isOk ? "success" : "error"}
                    style={styles.badge}
                  />
                </View>
                <View style={styles.auditDetails}>
                  <Text style={styles.auditMeta}>
                    Action: <Text style={styles.bold}>{aud.action}</Text>
                  </Text>
                  {aud.target && (
                    <Text style={styles.auditMeta}>
                      Target: <Text style={styles.bold}>{aud.target}</Text>
                    </Text>
                  )}
                  <Text style={styles.auditTime}>
                    {new Date(aud.at).toLocaleDateString("en-IN")} · {fmtTime(aud.at)}
                  </Text>
                </View>
              </Card>
            );
          })
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="OS Registry Audits" />

      {/* Tabs */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tabItem, activeTab === "activity" && styles.activeTab]}
          onPress={() => setActiveTab("activity")}
        >
          <Users size={16} color={activeTab === "activity" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "activity" && styles.activeLabel]}>Society Logs</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "audit" && styles.activeTab]}
          onPress={() => setActiveTab("audit")}
        >
          <ClipboardList size={16} color={activeTab === "audit" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "audit" && styles.activeLabel]}>System Audit</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {activeTab === "activity" && renderActivityLogs()}
        {activeTab === "audit" && renderAuditLogs()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Theme.colors.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: Theme.colors.border,
    paddingHorizontal: Theme.spacing.md,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: Theme.colors.gold,
  },
  tabLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  activeLabel: {
    color: Theme.colors.textPrimary,
  },
  scrollContainer: {
    paddingHorizontal: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  tabContent: {
    width: "100%",
  },
  emptyText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: 40,
  },
  logCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.xs,
  },
  actorInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actorRole: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.gold,
    letterSpacing: 0.8,
  },
  timeText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.6,
  },
  logMsg: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textPrimary,
    lineHeight: 16,
  },
  actorName: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  auditDetails: {
    marginTop: Theme.spacing.xs,
    gap: 2,
  },
  auditMeta: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
  },
  bold: {
    fontWeight: "600",
    color: Theme.colors.textPrimary,
  },
  auditTime: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.5,
    marginTop: 4,
  },
});
