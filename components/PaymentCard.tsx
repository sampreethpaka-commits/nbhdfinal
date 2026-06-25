import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { CreditCard, CalendarCheck, AlertCircle } from "lucide-react-native";
import Theme from "@/theme";
import Card from "./Card";
import Badge from "./Badge";
import Button from "./Button";
import { Invoice } from "@/types";
import { fmtMoney } from "@/utils/format";

interface PaymentCardProps {
  invoice: Invoice;
  onPay?: () => void;
}

export default function PaymentCard({ invoice, onPay }: PaymentCardProps) {
  const isPaid = invoice.status === "paid";

  return (
    <Card variant="outlined" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleWrapper}>
          <CreditCard size={18} color={Theme.colors.gold} style={styles.icon} />
          <View>
            <Text style={styles.title}>{invoice.title}</Text>
            <Text style={styles.flat}>{invoice.flat}</Text>
          </View>
        </View>
        <Badge
          label={invoice.status}
          variant={isPaid ? "success" : "error"}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.amountRow}>
        <View>
          <Text style={styles.amountLabel}>Total Amount</Text>
          <Text style={styles.amount}>{fmtMoney(invoice.amount)}</Text>
        </View>
        <View style={styles.dueCol}>
          <Text style={styles.dueLabel}>{isPaid ? "Paid On" : "Due Date"}</Text>
          <View style={styles.dateRow}>
            {isPaid ? (
              <CalendarCheck size={14} color={Theme.colors.success} />
            ) : (
              <AlertCircle size={14} color={Theme.colors.error} />
            )}
            <Text style={[styles.date, isPaid ? styles.paidText : styles.dueText]}>
              {new Date(isPaid ? invoice.paidAt! : invoice.dueOn).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>
      </View>

      {!isPaid && onPay && (
        <Button
          label="Pay Bill"
          variant="primary"
          size="sm"
          onPress={onPay}
          style={styles.payBtn}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  icon: {
    marginRight: Theme.spacing.md,
  },
  title: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  flat: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.border,
    opacity: 0.5,
    marginVertical: Theme.spacing.md,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.xs,
  },
  amountLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  amount: {
    fontFamily: Theme.fonts.sans,
    fontSize: 18,
    fontWeight: "800",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  dueCol: {
    alignItems: "flex-end",
  },
  dueLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  date: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    fontWeight: "600",
  },
  paidText: {
    color: Theme.colors.success,
  },
  dueText: {
    color: Theme.colors.error,
  },
  payBtn: {
    marginTop: Theme.spacing.lg,
    width: "100%",
  },
});
