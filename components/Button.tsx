import React from "react";
import {
  StyleSheet,
  Text,
  Pressable,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import Theme from "@/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "text" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: TextStyle;
  icon?: React.ReactNode;
}

export default function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  style,
  labelStyle,
  icon,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 200 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "secondary":
        return {
          bg: Theme.colors.surfaceMuted,
          text: Theme.colors.textPrimary,
          border: "transparent",
        };
      case "outline":
        return {
          bg: "transparent",
          text: Theme.colors.textPrimary,
          border: Theme.colors.border,
        };
      case "text":
        return {
          bg: "transparent",
          text: Theme.colors.gold,
          border: "transparent",
        };
      case "danger":
        return {
          bg: Theme.colors.error,
          text: "#FFFFFF",
          border: "transparent",
        };
      case "primary":
      default:
        return {
          bg: Theme.colors.indigo,
          text: "#FFFFFF",
          border: "transparent",
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return {
          paddingVertical: Theme.spacing.sm,
          paddingHorizontal: Theme.spacing.md,
          fontSize: 12,
          height: 38,
        };
      case "lg":
        return {
          paddingVertical: Theme.spacing.lg,
          paddingHorizontal: Theme.spacing.xxl,
          fontSize: 16,
          height: 56,
        };
      case "md":
      default:
        return {
          paddingVertical: Theme.spacing.md,
          paddingHorizontal: Theme.spacing.lg,
          fontSize: 14,
          height: 48,
        };
    }
  };

  const variantStyle = getVariantStyles();
  const sizeStyle = getSizeStyles();

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={disabled || loading ? undefined : onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          backgroundColor: variantStyle.bg,
          borderColor: variantStyle.border,
          borderWidth: variantStyle.border !== "transparent" ? 1 : 0,
          height: sizeStyle.height,
        },
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "danger" ? "#FFFFFF" : Theme.colors.gold}
        />
      ) : (
        <>
          {icon && <Pressable style={styles.iconContainer}>{icon}</Pressable>}
          <Text
            style={[
              styles.text,
              {
                color: variantStyle.text,
                fontSize: sizeStyle.fontSize,
              },
              labelStyle,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Theme.radius.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  text: {
    fontFamily: Theme.fonts.sans,
    fontWeight: "600",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  disabled: {
    opacity: 0.5,
  },
  iconContainer: {
    marginRight: Theme.spacing.sm,
  },
});
