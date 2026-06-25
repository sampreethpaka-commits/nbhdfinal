import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { User, Phone, Calendar, Clock, Car } from "lucide-react-native";
import Theme from "@/theme";
import Card from "./Card";
import Badge from "./Badge";
import Button from "./Button";
import { Visitor } from "@/types";
import { fmtRel } from "@/utils/format";

interface VisitorCardProps {
  visitor: Visitor;
  onApprove?: () => void;
  onReject?: () => void;
  onCheckIn?: () => void;
  onCheckOut?: () => void;
  role?: "resident" | "security" | "admin";
}

export default function VisitorCard({
  visitor,
  onApprove,
  onReject,
  onCheckIn,
  onCheckOut,
  role = "resident",
}: VisitorCardProps) {
  const getStatusVariant = (status: Visitor["status"]) => {
    switch (status) {
      case "approved":
      case "checked-in":
        return "success";
      case "rejected":
        return "error";
      case "pending":
        return "warning";
      default:
        return "info";
    }
  };

  return (
    <Card variant="outlined" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <User size={18} color={Theme.colors.gold} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{visitor.name}</Text>
            <Text style={styles.purpose}>{visitor.purpose}</Text>
          </View>
        </View>
        <Badge
          label={visitor.status}
          variant={getStatusVariant(visitor.status)}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.detailsGrid}>
        <View style={styles.detailRow}>
          <Phone size={14} color={Theme.colors.textSecondary} />
          <Text style={styles.detailText}>{visitor.phone}</Text>
        </View>
        {visitor.vehicle && visitor.vehicle !== "—" && (
          <View style={styles.detailRow}>
            <Car size={14} color={Theme.colors.textSecondary} />
            <Text style={styles.detailText}>{visitor.vehicle}</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Clock size={14} color={Theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            Expected: {new Date(visitor.arrival).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      </View>

      <Text style={styles.timeAgo}>Invited {fmtRel(visitor.createdAt)}</Text>

      {/* Conditional actions based on role & status */}
      {visitor.status === "pending" && role === "resident" && (onApprove || onReject) && (
        <View style={styles.actionRow}>
          {onReject && (
            <Button
              label="Reject"
              variant="outline"
              size="sm"
              onPress={onReject}
              style={styles.actionBtn}
            />
          )}
          {onApprove && (
            <Button
              label="Approve"
              variant="primary"
              size="sm"
              onPress={onApprove}
              style={styles.actionBtn}
            />
          )}
        </View>
      )}

      {visitor.status === "approved" && role === "security" && onCheckIn && (
        <View style={styles.actionRow}>
          <Button
            label="Mark Checked In"
            variant="primary"
            size="sm"
            onPress={onCheckIn}
            style={styles.fullWidthBtn}
          />
        </View>
      )}

      {visitor.status === "checked-in" && role === "security" && onCheckOut && (
        <View style={styles.actionRow}>
          <Button
            label="Mark Checked Out"
            variant="outline"
            size="sm"
            onPress={onCheckOut}
            style={styles.fullWidthBtn}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  purpose: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
    marginVertical: Theme.spacing.md,
  },
  detailsGrid: {
    gap: Theme.spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  detailText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textPrimary,
  },
  timeAgo: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.6,
    marginTop: Theme.spacing.md,
  },
  actionRow: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.md,
  },
  actionBtn: {
    flex: 1,
  },
  fullWidthBtn: {
    flex: 1,
  },
});
