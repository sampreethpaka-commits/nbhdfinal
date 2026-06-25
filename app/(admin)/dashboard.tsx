import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";
import { Megaphone, Sparkles, TrendingUp, Users, AlertCircle, Clock } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Input from "@/components/Input";
import BottomSheet from "@/components/BottomSheet";
import ComplaintCard from "@/components/ComplaintCard";
import Charts from "@/components/Charts";
import { useResidentStore, useVisitorStore } from "@/stores/store";

export default function AdminDashboard() {
  const {
    invoices,
    notices,
    complaints,
    publishNotice,
    updateComplaint,
    refreshResidentData,
  } = useResidentStore();

  const { visitors, refreshVisitors } = useVisitorStore();

  // Screen state
  const [noticeSheetVisible, setNoticeSheetVisible] = useState(false);
  const [complaintSheetVisible, setComplaintSheetVisible] = useState(false);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  // Notice Form State
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeBody, setNoticeBody] = useState("");
  const [noticeCategory, setNoticeCategory] = useState<"Maintenance" | "Event" | "Security" | "General">("General");

  // Complaint Update State
  const [complaintStatus, setComplaintStatus] = useState<"open" | "in-progress" | "resolved">("in-progress");
  const [complaintNote, setComplaintNote] = useState("");

  useEffect(() => {
    refreshResidentData();
    refreshVisitors();
  }, []);

  const handlePublishNotice = () => {
    if (!noticeTitle || !noticeBody) return;

    publishNotice({
      title: noticeTitle,
      body: noticeBody,
      category: noticeCategory,
    });

    setNoticeSheetVisible(false);

    // Clear form
    setNoticeTitle("");
    setNoticeBody("");
    setNoticeCategory("General");
  };

  const handleUpdateComplaint = () => {
    if (!selectedComplaintId) return;

    updateComplaint(
      selectedComplaintId,
      { status: complaintStatus },
      complaintNote || `Status updated to ${complaintStatus}`,
      "Admin Priya"
    );

    setComplaintSheetVisible(false);
    setSelectedComplaintId(null);
    setComplaintNote("");
  };

  // KPIs
  const unpaid = invoices.filter((i) => i.status === "due");
  const totalDues = unpaid.reduce((sum, inv) => sum + inv.amount, 0);
  const openIssues = complaints.filter((c) => c.status !== "resolved").length;
  const todayVisitors = visitors.filter(
    (v) =>
      v.status === "checked-in" ||
      new Date(v.arrival).toDateString() === new Date().toDateString()
  ).length;

  return (
    <View style={styles.container}>
      <Header
        title="Executive Port"
        subtitle="Priya Sundaram · Society Administrator"
        rightAction={
          <View style={styles.badgeRow}>
            <Sparkles size={14} color={Theme.colors.gold} />
            <Text style={styles.badgeText}>ADMIN</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* KPI Panel */}
        <View style={styles.kpisRow}>
          <Card variant="flat" style={[styles.kpiCard, { backgroundColor: Theme.colors.surfaceMuted }]}>
            <Users size={18} color={Theme.colors.indigo} />
            <Text style={styles.kpiLabel}>Today Visitors</Text>
            <Text style={styles.kpiVal}>{todayVisitors}</Text>
          </Card>
          <Card variant="flat" style={[styles.kpiCard, { backgroundColor: Theme.colors.surfaceMuted }]}>
            <AlertCircle size={18} color={Theme.colors.error} />
            <Text style={styles.kpiLabel}>Open Tickets</Text>
            <Text style={styles.kpiVal}>{openIssues}</Text>
          </Card>
          <Card variant="flat" style={[styles.kpiCard, { backgroundColor: Theme.colors.surfaceMuted }]}>
            <TrendingUp size={18} color={Theme.colors.success} />
            <Text style={styles.kpiLabel}>Total Dues</Text>
            <Text style={styles.kpiVal}>₹{(totalDues / 1000).toFixed(1)}k</Text>
          </Card>
        </View>

        {/* Analytics Line Chart */}
        <Text style={styles.sectionHeader}>Checkpoint Clearance Trend</Text>
        <Charts
          data={[18, 32, 21, 45, 30, 52, 40]}
          labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
          height={130}
        />

        {/* Notice Board Publisher Button */}
        <Text style={styles.sectionHeader}>Announcements</Text>
        <Card variant="outlined" style={styles.announceCard}>
          <View style={styles.announceLeft}>
            <Megaphone size={18} color={Theme.colors.gold} />
            <Text style={styles.announceLabel}>Board Publisher</Text>
          </View>
          <Button
            label="Publish"
            variant="primary"
            size="sm"
            onPress={() => setNoticeSheetVisible(true)}
          />
        </Card>

        {/* Tickets Queue */}
        <Text style={styles.sectionHeader}>Active Complaints Queue</Text>
        {complaints.filter((c) => c.status !== "resolved").length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>All issues resolved.</Text>
          </View>
        ) : (
          complaints
            .filter((c) => c.status !== "resolved")
            .map((c) => (
              <ComplaintCard
                key={c.id}
                complaint={c}
                showTimeline={false}
                onPress={() => {
                  setSelectedComplaintId(c.id);
                  setComplaintStatus(c.status);
                  setComplaintSheetVisible(true);
                }}
              />
            ))
        )}
      </ScrollView>

      {/* Publish Notice BottomSheet */}
      <BottomSheet
        visible={noticeSheetVisible}
        onClose={() => setNoticeSheetVisible(false)}
        title="Publish Society Notice"
      >
        <Input
          label="NOTICE HEADER"
          placeholder="e.g. Scheduled water shutdown"
          value={noticeTitle}
          onChangeText={setNoticeTitle}
        />
        <Input
          label="DETAILED ANNOUNCEMENT"
          placeholder="Provide slots, impact info, and contacts"
          multiline
          numberOfLines={4}
          value={noticeBody}
          onChangeText={setNoticeBody}
          inputStyle={styles.multilineInput}
        />
        <Input
          label="CATEGORY"
          placeholder="Maintenance, Event, Security, General"
          value={noticeCategory}
          onChangeText={(txt) => setNoticeCategory(txt as any)}
        />
        <Button
          label="Publish to Board"
          onPress={handlePublishNotice}
          disabled={!noticeTitle || !noticeBody}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Update Ticket BottomSheet */}
      <BottomSheet
        visible={complaintSheetVisible}
        onClose={() => setComplaintSheetVisible(false)}
        title="Update Ticket Status"
      >
        <Input
          label="STATUS (open / in-progress / resolved)"
          placeholder="in-progress"
          value={complaintStatus}
          onChangeText={(txt) => setComplaintStatus(txt.toLowerCase() as any)}
        />
        <Input
          label="PROGRESS NOTE"
          placeholder="e.g. Technician assigned and resolving"
          value={complaintNote}
          onChangeText={setComplaintNote}
        />
        <Button
          label="Save Updates"
          onPress={handleUpdateComplaint}
          style={styles.formBtn}
        />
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
  kpisRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  kpiCard: {
    flex: 1,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
  },
  kpiLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 8,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: Theme.spacing.sm,
    textAlign: "center",
  },
  kpiVal: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "800",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  sectionHeader: {
    fontFamily: Theme.fonts.display,
    fontSize: 15,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginVertical: Theme.spacing.md,
    letterSpacing: 0.2,
  },
  announceCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  announceLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
  },
  announceLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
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
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Theme.spacing.sm,
  },
});
