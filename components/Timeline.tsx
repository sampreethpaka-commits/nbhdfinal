import React from "react";
import { StyleSheet, View, Text } from "react-native";
import Theme from "@/theme";
import { fmtTime } from "@/utils/format";

interface TimelineItem {
  at: string;
  label: string;
  by: string;
}

interface TimelineProps {
  items: TimelineItem[];
}

export default function Timeline({ items }: TimelineProps) {
  // Sort items chronological (newest at the bottom or top depending on preference, standard is oldest to newest)
  const sorted = [...items].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  return (
    <View style={styles.container}>
      {sorted.map((item, idx) => {
        const isLast = idx === sorted.length - 1;
        return (
          <View key={idx} style={styles.row}>
            <View style={styles.leftColumn}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isLast ? Theme.colors.gold : Theme.colors.border,
                    transform: [{ scale: isLast ? 1.2 : 1 }],
                  },
                ]}
              />
              {!isLast && <View style={styles.line} />}
            </View>
            <View style={styles.rightColumn}>
              <Text style={[styles.label, isLast && styles.activeText]}>
                {item.label}
              </Text>
              <Text style={styles.meta}>
                {fmtTime(item.at)} · by {item.by}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingLeft: Theme.spacing.sm,
    marginVertical: Theme.spacing.md,
  },
  row: {
    flexDirection: "row",
    minHeight: 55,
  },
  leftColumn: {
    alignItems: "center",
    marginRight: Theme.spacing.md,
    width: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  line: {
    width: 1.5,
    flex: 1,
    backgroundColor: Theme.colors.border,
    marginVertical: 4,
  },
  rightColumn: {
    flex: 1,
    paddingBottom: Theme.spacing.md,
  },
  label: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  activeText: {
    color: Theme.colors.textPrimary,
    fontWeight: "700",
  },
  meta: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    opacity: 0.7,
    marginTop: 2,
  },
});
