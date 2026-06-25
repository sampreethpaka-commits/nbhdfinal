import React from "react";
import { StyleSheet, Text, View, ViewStyle, TextStyle } from "react-native";
import Theme from "@/theme";

interface BadgeProps {
  label: string | number;
  variant?: "success" | "warning" | "error" | "info" | "gold";
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Badge({
  label,
  variant = "info",
  style,
  textStyle,
}: BadgeProps) {
  const getVariantColors = () => {
    switch (variant) {
      case "success":
        return {
          bg: Theme.colors.success + "20",
          text: Theme.colors.success,
        };
      case "warning":
        return {
          bg: Theme.colors.warning + "20",
          text: Theme.colors.warning,
        };
      case "error":
        return {
          bg: Theme.colors.error + "20",
          text: Theme.colors.error,
        };
      case "gold":
        return {
          bg: Theme.colors.goldSoft,
          text: Theme.colors.gold,
        };
      case "info":
      default:
        return {
          bg: Theme.colors.indigo + "15",
          text: Theme.colors.indigo,
        };
    }
  };

  const colors = getVariantColors();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.text, { color: colors.text }, textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.radius.sm,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
});
