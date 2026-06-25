import React, { useState } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Text,
  TextInputProps,
  ViewStyle,
  TextStyle,
  StyleProp,
} from "react-native";
import Theme from "@/theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export default function Input({
  label,
  error,
  containerStyle,
  inputStyle,
  icon,
  rightIcon,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error
              ? Theme.colors.error
              : isFocused
              ? Theme.colors.gold
              : Theme.colors.border,
            backgroundColor: isFocused ? "#FFFFFF" : Theme.colors.surface,
          },
        ]}
      >
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <TextInput
          placeholderTextColor={Theme.colors.textSecondary + "90"}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[styles.input, inputStyle]}
          {...props}
        />
        {rightIcon && <View style={styles.rightIconContainer}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.spacing.lg,
    width: "100%",
  },
  label: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: Theme.radius.md,
    height: 50,
    paddingHorizontal: Theme.spacing.md,
  },
  iconContainer: {
    marginRight: Theme.spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    color: Theme.colors.textPrimary,
    height: "100%",
  },
  errorText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.error,
    marginTop: Theme.spacing.xs,
  },
  rightIconContainer: {
    marginLeft: Theme.spacing.sm,
  },
});
