import React from "react";
import { StyleSheet, View, Text, Pressable, ViewStyle, StyleProp } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import Theme from "@/theme";

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function Header({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  rightAction,
  style,
}: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftRow}>
        {showBack && (
          <Pressable onPress={handleBack} style={styles.backButton}>
            <ChevronLeft size={24} color={Theme.colors.textPrimary} />
          </Pressable>
        )}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightAction && <View style={styles.rightAction}>{rightAction}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.lg,
    backgroundColor: Theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border + "50",
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    marginRight: Theme.spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontFamily: Theme.fonts.display,
    fontSize: 20,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  subtitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  rightAction: {
    justifyContent: "center",
  },
});
