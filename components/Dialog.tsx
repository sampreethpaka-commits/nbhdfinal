import React from "react";
import { StyleSheet, View, Modal, Text } from "react-native";
import Theme from "@/theme";
import Button from "./Button";

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  variant?: "info" | "danger" | "success";
  children?: React.ReactNode;
}

export default function Dialog({
  visible,
  onClose,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  variant = "info",
  children,
}: DialogProps) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          {children}
          <View style={styles.buttonRow}>
            <Button
              label="Cancel"
              variant="outline"
              onPress={onClose}
              style={styles.button}
              size="sm"
            />
            {onConfirm && (
              <Button
                label={confirmLabel}
                variant={variant === "danger" ? "danger" : "primary"}
                onPress={() => {
                  onConfirm();
                  onClose();
                }}
                style={styles.button}
                size="sm"
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    padding: Theme.spacing.xxl,
  },
  dialog: {
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.xl,
    width: "100%",
    maxWidth: 320,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    alignItems: "center",
  },
  title: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.sm,
    textAlign: "center",
  },
  description: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: Theme.spacing.xl,
    lineHeight: 18,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: Theme.spacing.md,
  },
  button: {
    flex: 1,
  },
});
