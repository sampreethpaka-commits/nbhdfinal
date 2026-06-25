import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
} from "react-native";
import {
  Plus,
  CreditCard,
  AlertTriangle,
  Megaphone,
  Sparkles,
} from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Input from "@/components/Input";
import BottomSheet from "@/components/BottomSheet";
import Dialog from "@/components/Dialog";
import VisitorCard from "@/components/VisitorCard";
import QRComponent from "@/components/QRComponent";
import { useVisitorStore, useResidentStore } from "@/stores/store";

export default function ResidentDashboard() {
  const { visitors, addVisitor, setVisitorStatus, refreshVisitors } =
    useVisitorStore();
  const {
    invoices,
    notices,
    payInvoice,
    addComplaint,
    refreshResidentData,
  } = useResidentStore();

  // Screen state
  const [inviteSheetVisible, setInviteSheetVisible] = useState(false);
  const [complaintSheetVisible, setComplaintSheetVisible] = useState(false);
  const [successDialogVisible, setSuccessDialogVisible] = useState(false);
  const [qrValue, setQrValue] = useState("");

  // Invite Form State
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorPurpose, setVisitorPurpose] = useState("Personal");
  const [visitorVehicle, setVisitorVehicle] = useState("");

  // Complaint Form State
  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintDesc, setComplaintDesc] = useState("");
  const [complaintCat, setComplaintCat] = useState("Plumbing");
  const [complaintPrio, setComplaintPrio] = useState<"low" | "medium" | "high">("medium");

  useEffect(() => {
    refreshVisitors();
    refreshResidentData();
  }, []);

  const handleGeneratePass = () => {
    if (!visitorName || !visitorPhone) return;

    const newId = addVisitor({
      name: visitorName,
      phone: visitorPhone,
      purpose: visitorPurpose,
      vehicle: visitorVehicle || undefined,
      flat: "A-1003",
      hostName: "Aarav Mehta",
      arrival: new Date(Date.now() + 60_000 * 30).toISOString(), // 30m from now
    });

    setQrValue(`NBHD-PASS-${newId}`);
    setInviteSheetVisible(false);
    setSuccessDialogVisible(true);

    // Clear form
    setVisitorName("");
    setVisitorPhone("");
    setVisitorPurpose("Personal");
    setVisitorVehicle("");
  };

  const handleRaiseComplaint = () => {
    if (!complaintTitle || !complaintDesc) return;

    addComplaint({
      title: complaintTitle,
      description: complaintDesc,
      category: complaintCat,
      priority: complaintPrio,
      flat: "A-1003",
      resident: "Aarav Mehta",
    });

    setComplaintSheetVisible(false);

    // Clear form
    setComplaintTitle("");
    setComplaintDesc("");
    setComplaintCat("Plumbing");
    setComplaintPrio("medium");
  };

  // outstanding dues calculation
  const unpaidInvoices = invoices.filter((i) => i.status === "due");
  const totalDues = unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  // Filter notices (unread)
  const activeNotice = notices.find((n) => !n.read) || notices[0];

  // Filter visitors for flat A-1003
  const activeVisitors = visitors.filter((v) => v.flat === "A-1003");

  return (
    <View style={styles.container}>
      <Header
        title="Home Port"
        subtitle="Aarav Mehta · Flat A-1003"
        rightAction={
          <View style={styles.badgeRow}>
            <Sparkles size={14} color={Theme.colors.gold} />
            <Text style={styles.badgeText}>RESIDENT</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Metric widgets */}
        <View style={styles.metricsRow}>
          <Card variant="flat" style={[styles.metricCard, styles.duesCard]}>
            <CreditCard size={20} color={Theme.colors.gold} />
            <Text style={styles.metricLabel}>Outstanding Bills</Text>
            <Text style={styles.metricVal}>
              ₹{totalDues.toLocaleString("en-IN")}
            </Text>
          </Card>
          <Card variant="flat" style={[styles.metricCard, styles.visitorMetricCard]}>
            <Plus size={20} color={Theme.colors.indigo} />
            <Text style={styles.metricLabel}>Active Invites</Text>
            <Text style={styles.metricVal}>
              {activeVisitors.filter((v) => v.status === "pending" || v.status === "approved").length}
            </Text>
          </Card>
        </View>

        {/* Notice Board Banner */}
        {activeNotice && (
          <Card variant="muted" style={styles.noticeCard}>
            <View style={styles.noticeHeader}>
              <Megaphone size={16} color={Theme.colors.gold} />
              <Text style={styles.noticeLabel}>NOTICE BOARD</Text>
            </View>
            <Text style={styles.noticeTitle}>{activeNotice.title}</Text>
            <Text style={styles.noticeBody}>{activeNotice.body}</Text>
          </Card>
        )}

        {/* Quick actions panel */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setInviteSheetVisible(true)}
          >
            <View style={styles.actionIconContainer}>
              <Plus size={20} color={Theme.colors.gold} />
            </View>
            <Text style={styles.actionText}>Invite Guest</Text>
          </Pressable>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setComplaintSheetVisible(true)}
          >
            <View style={styles.actionIconContainer}>
              <AlertTriangle size={20} color={Theme.colors.gold} />
            </View>
            <Text style={styles.actionText}>Raise Issue</Text>
          </Pressable>
          <Pressable
            style={styles.actionBtn}
            onPress={() => {
              if (unpaidInvoices.length > 0) {
                payInvoice(unpaidInvoices[0].id);
              }
            }}
          >
            <View style={styles.actionIconContainer}>
              <CreditCard size={20} color={Theme.colors.gold} />
            </View>
            <Text style={styles.actionText}>Quick Pay</Text>
          </Pressable>
        </View>

        {/* Active Visitors Feed */}
        <Text style={styles.sectionHeader}>Gate Approvals</Text>
        {activeVisitors.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No active gate passes.</Text>
          </View>
        ) : (
          activeVisitors.map((v) => (
            <VisitorCard
              key={v.id}
              visitor={v}
              onApprove={() => setVisitorStatus(v.id, "approved", "Aarav Mehta")}
              onReject={() => setVisitorStatus(v.id, "rejected", "Aarav Mehta")}
              role="resident"
            />
          ))
        )}
      </ScrollView>

      {/* Invite Sheet Modal */}
      <BottomSheet
        visible={inviteSheetVisible}
        onClose={() => setInviteSheetVisible(false)}
        title="Generate Visitor Pass"
      >
        <Input
          label="GUEST NAME"
          placeholder="Enter guest full name"
          value={visitorName}
          onChangeText={setVisitorName}
        />
        <Input
          label="CONTACT PHONE"
          placeholder="e.g. +91 98765 43210"
          keyboardType="phone-pad"
          value={visitorPhone}
          onChangeText={setVisitorPhone}
        />
        <Input
          label="PURPOSE OF VISIT"
          placeholder="Personal, Delivery, Maintenance, etc."
          value={visitorPurpose}
          onChangeText={setVisitorPurpose}
        />
        <Input
          label="VEHICLE PLATE (OPTIONAL)"
          placeholder="e.g. MH 02 AB 1234"
          autoCapitalize="characters"
          value={visitorVehicle}
          onChangeText={setVisitorVehicle}
        />
        <Button
          label="Generate Pass"
          onPress={handleGeneratePass}
          disabled={!visitorName || !visitorPhone}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Raise Issue Modal */}
      <BottomSheet
        visible={complaintSheetVisible}
        onClose={() => setComplaintSheetVisible(false)}
        title="Raise Maintenance Ticket"
      >
        <Input
          label="ISSUE SUMMARY"
          placeholder="e.g. Water leakage in bathroom"
          value={complaintTitle}
          onChangeText={setComplaintTitle}
        />
        <Input
          label="DETAILED DESCRIPTION"
          placeholder="Explain the problem to help security staff resolve it"
          multiline
          numberOfLines={4}
          value={complaintDesc}
          onChangeText={setComplaintDesc}
          inputStyle={styles.multilineInput}
        />
        <Input
          label="CATEGORY"
          placeholder="Plumbing, Electrical, Cleanliness, Security"
          value={complaintCat}
          onChangeText={setComplaintCat}
        />
        <Button
          label="Raise Ticket"
          onPress={handleRaiseComplaint}
          disabled={!complaintTitle || !complaintDesc}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Pass Generation Success Dialog */}
      <Dialog
        visible={successDialogVisible}
        onClose={() => setSuccessDialogVisible(false)}
        title="Gate Pass Active"
        description="Your secure gate code and QR entry pass are active. Share with guest for instant validation."
      >
        <View style={styles.qrContainer}>
          <QRComponent value={qrValue} size={150} />
          <Button
            label="Dismiss"
            variant="outline"
            onPress={() => setSuccessDialogVisible(false)}
            style={styles.dismissBtn}
          />
        </View>
      </Dialog>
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
  metricsRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  metricCard: {
    flex: 1,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
  },
  duesCard: {
    backgroundColor: Theme.colors.surfaceMuted,
  },
  visitorMetricCard: {
    backgroundColor: Theme.colors.surface,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
  },
  metricLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricVal: {
    fontFamily: Theme.fonts.display,
    fontSize: 18,
    fontWeight: "800",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  noticeCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    backgroundColor: Theme.colors.goldSoft,
    borderWidth: 1,
    borderColor: Theme.colors.gold + "30",
  },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.xs,
  },
  noticeLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    color: Theme.colors.gold,
    letterSpacing: 1,
  },
  noticeTitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  noticeBody: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    lineHeight: 15,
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
    justifyContent: "space-between",
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.md,
  },
  actionBtn: {
    flex: 1,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1,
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
  qrContainer: {
    alignItems: "center",
    width: "100%",
  },
  dismissBtn: {
    width: "100%",
    marginTop: Theme.spacing.md,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Theme.spacing.sm,
  },
});
