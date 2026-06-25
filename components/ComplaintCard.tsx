import React, { useState } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import { ChevronDown, ChevronUp, AlertCircle, Wrench } from "lucide-react-native";
import Theme from "@/theme";
import Card from "./Card";
import Badge from "./Badge";
import Timeline from "./Timeline";
import { Complaint } from "@/types";
import { fmtRel } from "@/utils/format";

interface ComplaintCardProps {
  complaint: Complaint;
  onPress?: () => void;
  showTimeline?: boolean;
}

export default function ComplaintCard({
  complaint,
  onPress,
  showTimeline = true,
}: ComplaintCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getPriorityVariant = (prio: Complaint["priority"]) => {
    switch (prio) {
      case "high":
        return "error";
      case "medium":
        return "warning";
      case "low":
      default:
        return "info";
    }
  };

  const getStatusVariant = (status: Complaint["status"]) => {
    switch (status) {
      case "resolved":
        return "success";
      case "in-progress":
        return "gold";
      case "open":
      default:
        return "info";
    }
  };

  return (
    <Card variant="outlined" style={styles.card}>
      <Pressable
        onPress={() => {
          if (onPress) {
            onPress();
          } else if (showTimeline) {
            setExpanded(!expanded);
          }
        }}
      >
        <View style={styles.header}>
          <View style={styles.titleWrapper}>
            <Wrench size={16} color={Theme.colors.gold} style={styles.icon} />
            <Text style={styles.category}>{complaint.category}</Text>
          </View>
          <View style={styles.badges}>
            <Badge
              label={complaint.priority}
              variant={getPriorityVariant(complaint.priority)}
              style={styles.badge}
            />
            <Badge
              label={complaint.status}
              variant={getStatusVariant(complaint.status)}
              style={styles.badge}
            />
          </View>
        </View>

        <Text style={styles.title}>{complaint.title}</Text>
        <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
          {complaint.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.flatText}>
            Flat {complaint.flat} · Raised {fmtRel(complaint.createdAt)}
          </Text>
          {showTimeline && !onPress && (
            <View style={styles.expandIcon}>
              {expanded ? (
                <ChevronUp size={16} color={Theme.colors.textSecondary} />
              ) : (
                <ChevronDown size={16} color={Theme.colors.textSecondary} />
              )}
            </View>
          )}
        </View>
      </Pressable>

      {expanded && showTimeline && complaint.timeline && (
        <View style={styles.timelineWrapper}>
          <View style={styles.divider} />
          <Text style={styles.timelineHeader}>Progress History</Text>
          <Timeline items={complaint.timeline} />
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
    marginBottom: Theme.spacing.sm,
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  icon: {
    marginTop: -1,
  },
  category: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  badges: {
    flexDirection: "row",
    gap: Theme.spacing.xs,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  title: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
  },
  description: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
    marginBottom: Theme.spacing.sm,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flatText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.6,
  },
  expandIcon: {
    padding: 2,
  },
  timelineWrapper: {
    marginTop: Theme.spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
    marginBottom: Theme.spacing.md,
  },
  timelineHeader: {
    fontFamily: Theme.fonts.display,
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.sm,
    letterSpacing: 0.2,
  },
});
