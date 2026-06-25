import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { ShieldAlert, Package, Plus, Sparkles, Flame, UserCheck } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Input from "@/components/Input";
import BottomSheet from "@/components/BottomSheet";
import VisitorCard from "@/components/VisitorCard";
import { useVisitorStore, useSecurityStore, useResidentStore } from "@/stores/store";

export default function SecurityDashboard() {
  const { visitors, setVisitorStatus, refreshVisitors } = useVisitorStore();
  const {
    emergency,
    activity,
    triggerEmergency,
    clearEmergency,
    refreshSecurityData,
  } = useSecurityStore();
  const { addDelivery } = useResidentStore();

  // Dialog and logger state
  const [parcelSheetVisible, setParcelSheetVisible] = useState(false);
  const [panicSheetVisible, setPanicSheetVisible] = useState(false);

  // Parcel Form State
  const [courier, setCourier] = useState("");
  const [parcelDesc, setParcelDesc] = useState("");
  const [flat, setFlat] = useState("");
  const [recipient, setRecipient] = useState("");

  useEffect(() => {
    refreshVisitors();
    refreshSecurityData();
  }, []);

  const handleLogParcel = () => {
    if (!courier || !parcelDesc || !flat || !recipient) return;

    addDelivery({
      courier,
      parcel: parcelDesc,
      flat,
      recipient,
    });

    setParcelSheetVisible(false);

    // Clear form
    setCourier("");
    setParcelDesc("");
    setFlat("");
    setRecipient("");

    Alert.alert("Parcel Logged", "Notification sent to resident instantly.");
  };

  const handlePanicAction = (kind: string) => {
    triggerEmergency(kind);
    setPanicSheetVisible(false);
  };

  // Filter visitors to show pending, approved, or checked-in entries
  const activeQueue = visitors.filter(
    (v) => v.status === "approved" || v.status === "checked-in" || v.status === "pending"
  );

  return (
    <View style={styles.container}>
      <Header
        title="Gate 1 Checkpoint"
        subtitle="Ramesh Yadav · Security Officer"
        rightAction={
          <View style={styles.badgeRow}>
            <Sparkles size={14} color={Theme.colors.gold} />
            <Text style={styles.badgeText}>STAFF</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Emergency Alert Widget */}
        {emergency.active ? (
          <Card variant="flat" style={styles.emergencyActiveCard}>
            <View style={styles.alertHeader}>
              <Flame size={24} color="#FFFFFF" style={styles.alertIcon} />
              <View>
                <Text style={styles.alertTitle}>BROADCAST ACTIVE</Text>
                <Text style={styles.alertDesc}>{emergency.kind} emergency triggered</Text>
              </View>
            </View>
            <Button
              label="Resolve Incident"
              variant="outline"
              size="sm"
              onPress={clearEmergency}
              style={styles.resolveBtn}
              labelStyle={{ color: "#FFFFFF" }}
            />
          </Card>
        ) : (
          <Card variant="outlined" style={styles.emergencyCard}>
            <View style={styles.emergencyLeft}>
              <ShieldAlert size={20} color={Theme.colors.error} />
              <Text style={styles.emergencyLabel}>Panic Alarm</Text>
            </View>
            <Button
              label="Trigger Panic"
              variant="danger"
              size="sm"
              onPress={() => setPanicSheetVisible(true)}
            />
          </Card>
        )}

        {/* Quick Loggers */}
        <Text style={styles.sectionHeader}>Register Incoming</Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setParcelSheetVisible(true)}
          >
            <View style={styles.actionIconContainer}>
              <Package size={20} color={Theme.colors.gold} />
            </View>
            <Text style={styles.actionText}>Log Parcel</Text>
          </Pressable>
        </View>

        {/* Visitor Queue */}
        <Text style={styles.sectionHeader}>Checkpoint Queue ({activeQueue.length})</Text>
        {activeQueue.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No visitors in queue.</Text>
          </View>
        ) : (
          activeQueue.map((v) => (
            <VisitorCard
              key={v.id}
              visitor={v}
              onCheckIn={() => setVisitorStatus(v.id, "checked-in", "Ramesh Yadav")}
              onCheckOut={() => setVisitorStatus(v.id, "checked-out", "Ramesh Yadav")}
              role="security"
            />
          ))
        )}
      </ScrollView>

      {/* Log Parcel BottomSheet */}
      <BottomSheet
        visible={parcelSheetVisible}
        onClose={() => setParcelSheetVisible(false)}
        title="Log Incoming Package"
      >
        <Input
          label="COURIER SERVICE"
          placeholder="e.g. Amazon, Flipkart, Blue Dart"
          value={courier}
          onChangeText={setCourier}
        />
        <Input
          label="PARCEL DESCRIPTION"
          placeholder="e.g. Medium box, Envelope"
          value={parcelDesc}
          onChangeText={setParcelDesc}
        />
        <Input
          label="TARGET FLAT NUMBER"
          placeholder="e.g. A-1003"
          autoCapitalize="characters"
          value={flat}
          onChangeText={setFlat}
        />
        <Input
          label="RECIPIENT NAME"
          placeholder="Enter resident name"
          value={recipient}
          onChangeText={setRecipient}
        />
        <Button
          label="Log Package"
          onPress={handleLogParcel}
          disabled={!courier || !parcelDesc || !flat || !recipient}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Panic Alert Options Sheet */}
      <BottomSheet
        visible={panicSheetVisible}
        onClose={() => setPanicSheetVisible(false)}
        title="Select Emergency Category"
      >
        <View style={styles.panicOptions}>
          <Button
            label="Fire Emergency 🔥"
            variant="danger"
            onPress={() => handlePanicAction("Fire Incident")}
            style={styles.panicBtn}
          />
          <Button
            label="Medical Emergency 🚑"
            variant="danger"
            onPress={() => handlePanicAction("Medical Crisis")}
            style={styles.panicBtn}
          />
          <Button
            label="Security Intrusion 🚨"
            variant="danger"
            onPress={() => handlePanicAction("Intrusion Alert")}
            style={styles.panicBtn}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.radius.sm,
    gap: 4,
  },
  badgeText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 9,
    fontWeight: "700",
    color: Theme.colors.gold,
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: Theme.spacing.xxl,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxxl,
  },
  emergencyCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Theme.spacing.md,
    borderColor: Theme.colors.error + "40",
    borderWidth: 1.5,
    marginBottom: Theme.spacing.xl,
  },
  emergencyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
  },
  emergencyLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  emergencyActiveCard: {
    backgroundColor: Theme.colors.error,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
    marginBottom: Theme.spacing.xl,
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  alertIcon: {
    marginRight: Theme.spacing.md,
  },
  alertTitle: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  alertDesc: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.9,
    marginTop: 2,
  },
  resolveBtn: {
    borderColor: "#FFFFFF",
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  sectionHeader: {
    fontFamily: Theme.fonts.display,
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.md,
    letterSpacing: 0.2,
  },
  actionsRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xl,
  },
  actionBtn: {
    alignItems: "center",
  },
  actionIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  actionText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textPrimary,
  },
  emptyContainer: {
    padding: Theme.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  formBtn: {
    marginTop: Theme.spacing.md,
    width: "100%",
  },
  panicOptions: {
    gap: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  panicBtn: {
    width: "100%",
  },
});
