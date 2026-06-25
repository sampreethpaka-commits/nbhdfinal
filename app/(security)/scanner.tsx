import React, { useState } from "react";
import { StyleSheet, View, Text, Pressable, Keyboard } from "react-native";
import { Scan, Sparkles, CheckCircle, XCircle } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Dialog from "@/components/Dialog";
import { useVisitorStore, useResidentStore } from "@/stores/store";

export default function ScannerScreen() {
  const { visitors, setVisitorStatus } = useVisitorStore();
  const { vehicles } = useResidentStore();

  // Scan states
  const [scanCode, setScanCode] = useState("");
  const [resultTitle, setResultTitle] = useState("");
  const [resultDesc, setResultDesc] = useState("");
  const [resultType, setResultType] = useState<"success" | "error">("success");
  const [resultVisible, setResultVisible] = useState(false);

  const handleVerify = () => {
    Keyboard.dismiss();
    const cleanCode = scanCode.trim().toUpperCase();
    if (!cleanCode) return;

    // 1. Check for Visitor Pass Code
    const isPass = cleanCode.startsWith("NBHD-PASS-");
    if (isPass) {
      const visitorId = cleanCode.replace("NBHD-PASS-", "").toLowerCase();
      const visitor = visitors.find((v) => v.id.toLowerCase() === visitorId);

      if (visitor) {
        if (visitor.status === "approved" || visitor.status === "pending") {
          // Auto check in
          setVisitorStatus(visitor.id, "checked-in", "Ramesh Yadav");
          setResultType("success");
          setResultTitle("ACCESS GRANTED");
          setResultDesc(
            `Visitor: ${visitor.name}\nFlat: ${visitor.flat}\nPurpose: ${visitor.purpose}\nStatus: Checked In`
          );
        } else if (visitor.status === "checked-in") {
          // Auto check out
          setVisitorStatus(visitor.id, "checked-out", "Ramesh Yadav");
          setResultType("success");
          setResultTitle("ACCESS GRANTED");
          setResultDesc(
            `Visitor: ${visitor.name}\nFlat: ${visitor.flat}\nPurpose: ${visitor.purpose}\nStatus: Checked Out`
          );
        } else {
          setResultType("error");
          setResultTitle("ACCESS DENIED");
          setResultDesc(`Visitor: ${visitor.name}\nPass is expired or already used (Status: ${visitor.status})`);
        }
      } else {
        setResultType("error");
        setResultTitle("INVALID PASS");
        setResultDesc("The scanned pass code does not match any active society records.");
      }
      setResultVisible(true);
      setScanCode("");
      return;
    }

    // 2. Check for Resident Vehicle Plate
    // Match plates case-insensitive without spaces
    const cleanPlate = cleanCode.replace(/\s+/g, "");
    const vehicle = vehicles.find(
      (vh) => vh.plateNumber.replace(/\s+/g, "").toUpperCase() === cleanPlate
    );

    if (vehicle) {
      setResultType("success");
      setResultTitle("AUTHORIZED RESIDENT");
      setResultDesc(
        `Owner: ${vehicle.owner}\nFlat: ${vehicle.flat}\nVehicle: ${vehicle.model} (${vehicle.type})\nPlate: ${vehicle.plateNumber}`
      );
    } else {
      setResultType("error");
      setResultTitle("UNAUTHORIZED VEHICLE");
      setResultDesc(
        `Plate: ${scanCode}\nNo resident vehicle profile found. Log as guest or direct to parking queue.`
      );
    }
    setResultVisible(true);
    setScanCode("");
  };

  return (
    <View style={styles.container}>
      <Header title="Checkpoint Scanner" />

      <View style={styles.scannerBody}>
        {/* Simulated Camera Viewfinder */}
        <View style={styles.viewfinder}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />

          <Scan size={44} color={Theme.colors.gold + "50"} />
          <Text style={styles.scanLabel}>Align code or plate inside area</Text>
        </View>

        {/* Input area */}
        <Card variant="outlined" style={styles.inputCard}>
          <Input
            label="CHECKPOINT CODE / PLATE ENTRY"
            placeholder="e.g. NBHD-PASS-v1 or MH 02 AA 8888"
            autoCapitalize="characters"
            value={scanCode}
            onChangeText={setScanCode}
          />
          <Button
            label="Verify Entry"
            onPress={handleVerify}
            disabled={!scanCode}
            style={styles.verifyBtn}
          />
        </Card>
      </View>

      {/* Result feedback overlay */}
      <Dialog
        visible={resultVisible}
        onClose={() => setResultVisible(false)}
        title={resultTitle}
        description={resultDesc}
        variant={resultType === "success" ? "success" : "danger"}
        confirmLabel="OK"
        onConfirm={() => setResultVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scannerBody: {
    flex: 1,
    padding: Theme.spacing.xxl,
    justifyContent: "space-between",
    paddingBottom: Theme.spacing.xxxl,
  },
  viewfinder: {
    flex: 1,
    backgroundColor: "#1B2430",
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xl,
    position: "relative",
    borderWidth: 1,
    borderColor: "#FFFFFF15",
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: Theme.colors.gold,
  },
  topLeft: {
    top: 24,
    left: 24,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 6,
  },
  topRight: {
    top: 24,
    right: 24,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 6,
  },
  bottomLeft: {
    bottom: 24,
    left: 24,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 6,
  },
  bottomRight: {
    bottom: 24,
    right: 24,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 6,
  },
  scanLabel: {
    fontFamily: Theme.fonts.sans,
    color: "#FFFFFF",
    opacity: 0.6,
    fontSize: 12,
    marginTop: Theme.spacing.md,
    letterSpacing: 0.5,
  },
  inputCard: {
    padding: Theme.spacing.lg,
  },
  verifyBtn: {
    width: "100%",
  },
});
