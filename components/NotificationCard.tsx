import React from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import {
  User,
  Package,
  CreditCard,
  Megaphone,
  Wrench,
  AlertTriangle,
  Info,
  Trash2,
} from "lucide-react-native";
import Theme from "@/theme";
import Card from "./Card";
import { AppNotification } from "@/types";
import { fmtRel } from "@/utils/format";

interface NotificationCardProps {
  notification: AppNotification;
  onPress?: () => void;
  onDelete?: () => void;
}

export default function NotificationCard({
  notification,
  onPress,
  onDelete,
}: NotificationCardProps) {
  const getIcon = () => {
    const size = 18;
    const color = Theme.colors.gold;
    switch (notification.kind) {
      case "visitor":
        return <User size={size} color={color} />;
      case "delivery":
        return <Package size={size} color={color} />;
      case "payment":
        return <CreditCard size={size} color={color} />;
      case "notice":
        return <Megaphone size={size} color={color} />;
      case "complaint":
        return <Wrench size={size} color={color} />;
      case "emergency":
        return <AlertTriangle size={size} color={Theme.colors.error} />;
      case "system":
      default:
        return <Info size={size} color={color} />;
    }
  };

  const getBackground = () => {
    if (notification.kind === "emergency") {
      return Theme.colors.error + "08";
    }
    return notification.read ? "transparent" : Theme.colors.goldSoft;
  };

  return (
    <Card
      variant="outlined"
      style={[
        styles.card,
        {
          backgroundColor: getBackground(),
          borderColor: notification.kind === "emergency" ? Theme.colors.error + "40" : Theme.colors.border,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.container}>
        <View style={styles.iconContainer}>{getIcon()}</View>
        <View style={styles.content}>
          <Text style={[styles.title, !notification.read && styles.unreadText]}>
            {notification.title}
          </Text>
          <Text style={styles.body}>{notification.body}</Text>
          <Text style={styles.time}>{fmtRel(notification.at)}</Text>
        </View>
        {onDelete && (
          <Pressable onPress={onDelete} style={styles.deleteBtn}>
            <Trash2 size={16} color={Theme.colors.textSecondary} opacity={0.6} />
          </Pressable>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  content: {
    flex: 1,
    marginRight: Theme.spacing.sm,
  },
  title: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: Theme.colors.textPrimary,
  },
  unreadText: {
    fontWeight: "700",
  },
  body: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  time: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.5,
    marginTop: 6,
  },
  deleteBtn: {
    padding: Theme.spacing.xs,
    alignSelf: "center",
  },
});
