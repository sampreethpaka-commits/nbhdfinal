import React from "react";
import { StyleSheet, Text, Pressable, ViewStyle, TextStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import Theme from "@/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Chip({
  label,
  selected,
  onPress,
  style,
  textStyle,
}: ChipProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? Theme.colors.textPrimary : "transparent",
          borderColor: selected ? Theme.colors.textPrimary : Theme.colors.border,
        },
        animatedStyle,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? "#FFFFFF" : Theme.colors.textSecondary,
            fontWeight: selected ? "600" : "500",
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.round,
    borderWidth: 1,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.sm,
    marginBottom: Theme.spacing.xs,
  },
  text: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
