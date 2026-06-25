import React from "react";
import { StyleSheet, View, Text, Dimensions, ViewStyle } from "react-native";
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import Theme from "@/theme";

interface ChartProps {
  data: number[];
  labels: string[];
  height?: number;
  style?: ViewStyle;
}

export default function Charts({
  data,
  labels,
  height = 120,
  style,
}: ChartProps) {
  const screenWidth = Dimensions.get("window").width - Theme.spacing.xxl * 2;
  const paddingX = 10;
  const paddingY = 15;
  const chartWidth = screenWidth - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Max and Min values for scaling
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min;

  // Generate SVG coordinates
  const points = data.map((val, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * chartWidth;
    const y = paddingY + chartHeight - ((val - min) / range) * chartHeight;
    return { x, y };
  });

  // Generate SVG path for a smooth curve (Catmull-Rom or standard bezier points, let's do bezier)
  let linePath = "";
  let areaPath = "";

  if (points.length > 0) {
    // Start of line path
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      // Control points for smooth bezier curve
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }

    // Area path (closed at the bottom)
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  }

  return (
    <View style={[styles.container, style]}>
      <Svg width={screenWidth} height={height}>
        <Defs>
          <LinearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={Theme.colors.gold} stopOpacity="0.25" />
            <Stop offset="100%" stopColor={Theme.colors.gold} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>

        {/* Grid lines */}
        <Path
          d={`M ${paddingX} ${paddingY} H ${screenWidth - paddingX} M ${paddingX} ${paddingY + chartHeight / 2} H ${screenWidth - paddingX} M ${paddingX} ${paddingY + chartHeight} H ${screenWidth - paddingX}`}
          stroke={Theme.colors.border + "40"}
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Area fill under curve */}
        {areaPath !== "" && <Path d={areaPath} fill="url(#goldGradient)" />}

        {/* Curve stroke */}
        {linePath !== "" && (
          <Path
            d={linePath}
            stroke={Theme.colors.gold}
            strokeWidth="2"
            fill="none"
          />
        )}

        {/* Data points */}
        {points.map((p, idx) => (
          <Circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r="4"
            fill={Theme.colors.gold}
            stroke={Theme.colors.background}
            strokeWidth="1.5"
          />
        ))}
      </Svg>

      {/* X Axis Labels */}
      <View style={styles.labelsContainer}>
        {labels.map((lbl, idx) => (
          <Text key={idx} style={styles.labelText}>
            {lbl}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  labelsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginTop: Theme.spacing.sm,
  },
  labelText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
});
