import React from "react";
import { StyleSheet, View, Text, ViewStyle } from "react-native";
import Svg, { Rect, Path } from "react-native-svg";
import Theme from "@/theme";

interface QRComponentProps {
  value: string;
  size?: number;
  style?: ViewStyle;
}

export default function QRComponent({
  value,
  size = 180,
  style,
}: QRComponentProps) {
  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.qrWrapper,
          { width: size + 32, height: size + 32, borderRadius: Theme.radius.lg },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 29 29">
          {/* Draw a real-looking vector mockup of a QR code */}
          {/* Finding patterns */}
          {/* Top-Left */}
          <Path
            d="M 1 1 H 7 V 7 H 1 Z M 2 2 H 6 V 6 H 2 Z M 3 3 H 5 V 5 H 3 Z"
            fill={Theme.colors.gold}
          />
          {/* Top-Right */}
          <Path
            d="M 22 1 H 28 V 7 H 22 Z M 23 2 H 27 V 6 H 23 Z M 24 3 H 26 V 5 H 24 Z"
            fill={Theme.colors.gold}
          />
          {/* Bottom-Left */}
          <Path
            d="M 1 22 H 7 V 28 H 1 Z M 2 23 H 6 V 27 H 2 Z M 3 24 H 5 V 26 H 3 Z"
            fill={Theme.colors.gold}
          />
          {/* Bottom-Right Small Align */}
          <Path d="M 22 22 H 24 V 24 H 22 Z" fill={Theme.colors.gold} />

          {/* Random data dots to simulate a QR code */}
          <Path
            d="M 9 1 H 11 V 2 H 9 Z M 13 1 H 14 V 3 H 13 Z M 16 1 H 18 V 2 H 16 Z M 20 1 H 21 V 3 H 20 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 9 4 H 10 V 6 H 9 Z M 11 5 H 13 V 6 H 11 Z M 15 4 H 17 V 5 H 15 Z M 18 5 H 20 V 7 H 18 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 1 9 H 3 V 11 H 1 Z M 4 10 H 6 V 11 H 4 Z M 7 9 H 8 V 10 H 7 Z M 7 11 H 9 V 13 H 7 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 10 9 H 12 V 10 H 10 Z M 13 10 H 15 V 12 H 13 Z M 17 9 H 19 V 11 H 17 Z M 20 10 H 22 V 11 H 20 Z M 23 9 H 25 V 10 H 23 Z M 26 10 H 28 V 12 H 26 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 1 14 H 2 V 16 H 1 Z M 3 15 H 5 V 16 H 3 Z M 6 14 H 8 V 15 H 6 Z M 9 15 H 11 V 17 H 9 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 12 14 H 14 V 16 H 12 Z M 15 13 H 16 V 15 H 15 Z M 18 14 H 20 V 15 H 18 Z M 22 13 H 23 V 16 H 22 Z M 25 14 H 27 V 16 H 25 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 10 18 H 12 V 20 H 10 Z M 13 19 H 15 V 21 H 13 Z M 16 18 H 18 V 19 H 16 Z M 19 20 H 20 V 22 H 19 Z M 22 18 H 24 V 20 H 22 Z M 25 19 H 27 V 21 H 25 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 9 22 H 10 V 24 H 9 Z M 12 23 H 14 V 24 H 12 Z M 16 22 H 18 V 23 H 16 Z M 18 24 H 20 V 26 H 18 Z"
            fill={Theme.colors.textPrimary}
          />
          <Path
            d="M 10 26 H 12 V 28 H 10 Z M 13 25 H 15 V 27 H 13 Z M 16 27 H 18 V 28 H 16 Z M 20 26 H 21 V 28 H 20 Z M 24 26 H 26 V 28 H 24 Z"
            fill={Theme.colors.textPrimary}
          />
        </Svg>
      </View>
      <Text style={styles.valueText}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: Theme.spacing.lg,
  },
  qrWrapper: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  valueText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2,
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.md,
    textTransform: "uppercase",
  },
});
