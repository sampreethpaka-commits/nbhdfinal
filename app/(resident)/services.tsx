import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
  Alert,
} from "react-native";
import { CreditCard, CalendarRange, AlertCircle, Car, Sparkles } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Input from "@/components/Input";
import BottomSheet from "@/components/BottomSheet";
import PaymentCard from "@/components/PaymentCard";
import ComplaintCard from "@/components/ComplaintCard";
import { useResidentStore } from "@/stores/store";
import { AmenityKey } from "@/types";

type ServiceTab = "payments" | "bookings" | "complaints" | "vehicles";

export default function ServicesScreen() {
  const [activeTab, setActiveTab] = useState<ServiceTab>("payments");

  const {
    invoices,
    bookings,
    complaints,
    vehicles,
    payInvoice,
    bookAmenity,
    refreshResidentData,
  } = useResidentStore();

  // Booking Form State
  const [bookingSheetVisible, setBookingSheetVisible] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState<AmenityKey>("Clubhouse");
  const [bookingDate, setBookingDate] = useState("27 Jun 2026");
  const [bookingSlot, setBookingSlot] = useState("10:00 – 12:00");

  useEffect(() => {
    refreshResidentData();
  }, []);

  const handleCreateBooking = () => {
    try {
      bookAmenity({
        amenity: selectedAmenity,
        date: bookingDate,
        slot: bookingSlot,
        resident: "Aarav Mehta",
        flat: "A-1003",
      });
      setBookingSheetVisible(false);
    } catch (err: any) {
      Alert.alert("Booking Error", err.message || "This slot is already reserved.");
    }
  };

  const renderPayments = () => {
    const sorted = [...invoices].sort((a, b) => {
      if (a.status === "due" && b.status === "paid") return -1;
      if (a.status === "paid" && b.status === "due") return 1;
      return new Date(b.dueOn).getTime() - new Date(a.dueOn).getTime();
    });

    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Invoices & Payments</Text>
        </View>
        {sorted.length === 0 ? (
          <Text style={styles.emptyText}>No payments logged.</Text>
        ) : (
          sorted.map((inv) => (
            <PaymentCard
              key={inv.id}
              invoice={inv}
              onPay={() => payInvoice(inv.id)}
            />
          ))
        )}
      </View>
    );
  };

  const renderBookings = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Amenity Bookings</Text>
          <Button
            label="Reserve"
            variant="primary"
            size="sm"
            onPress={() => setBookingSheetVisible(true)}
            icon={<PlusIcon />}
          />
        </View>
        {bookings.length === 0 ? (
          <Text style={styles.emptyText}>No reservations yet.</Text>
        ) : (
          bookings.map((b) => (
            <Card key={b.id} variant="outlined" style={styles.bookingCard}>
              <View style={styles.bookingHeader}>
                <Text style={styles.bookingAmenity}>{b.amenity}</Text>
                <Badge label="Reserved" variant="success" />
              </View>
              <Text style={styles.bookingMeta}>Date: {b.date}</Text>
              <Text style={styles.bookingMeta}>Slot: {b.slot}</Text>
            </Card>
          ))
        )}
      </View>
    );
  };

  const renderComplaints = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Raised Complaints</Text>
        </View>
        {complaints.length === 0 ? (
          <Text style={styles.emptyText}>No complaints raised.</Text>
        ) : (
          complaints.map((c) => (
            <ComplaintCard key={c.id} complaint={c} showTimeline />
          ))
        )}
      </View>
    );
  };

  const renderVehicles = () => {
    const flatVehicles = vehicles.filter((v) => v.flat === "A-1003");

    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Registered Vehicles</Text>
        </View>
        {flatVehicles.length === 0 ? (
          <Text style={styles.emptyText}>No vehicles registered.</Text>
        ) : (
          flatVehicles.map((v) => (
            <Card key={v.id} variant="outlined" style={styles.vehicleCard}>
              <View style={styles.vehicleHeader}>
                <Text style={styles.vehicleModel}>{v.model}</Text>
                <Badge label={v.type} variant="info" />
              </View>
              <Text style={styles.plate}>{v.plateNumber}</Text>
            </Card>
          ))
        )}
      </View>
    );
  };

  const PlusIcon = () => (
    <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 16 }}>+</Text>
  );

  return (
    <View style={styles.container}>
      <Header title="OS Services" />

      {/* Custom tab segments */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tabItem, activeTab === "payments" && styles.activeTab]}
          onPress={() => setActiveTab("payments")}
        >
          <CreditCard size={16} color={activeTab === "payments" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "payments" && styles.activeLabel]}>Bills</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "bookings" && styles.activeTab]}
          onPress={() => setActiveTab("bookings")}
        >
          <CalendarRange size={16} color={activeTab === "bookings" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "bookings" && styles.activeLabel]}>Bookings</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "complaints" && styles.activeTab]}
          onPress={() => setActiveTab("complaints")}
        >
          <AlertCircle size={16} color={activeTab === "complaints" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "complaints" && styles.activeLabel]}>Issues</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "vehicles" && styles.activeTab]}
          onPress={() => setActiveTab("vehicles")}
        >
          <Car size={16} color={activeTab === "vehicles" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "vehicles" && styles.activeLabel]}>Vehicles</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {activeTab === "payments" && renderPayments()}
        {activeTab === "bookings" && renderBookings()}
        {activeTab === "complaints" && renderComplaints()}
        {activeTab === "vehicles" && renderVehicles()}
      </ScrollView>

      {/* Reservation BottomSheet */}
      <BottomSheet
        visible={bookingSheetVisible}
        onClose={() => setBookingSheetVisible(false)}
        title="Reserve Amenity Slot"
      >
        <Input
          label="AMENITY NAME"
          placeholder="e.g. Clubhouse, Pool, Gym, Banquet"
          value={selectedAmenity}
          onChangeText={(txt) => setSelectedAmenity(txt as AmenityKey)}
        />
        <Input
          label="RESERVATION DATE"
          placeholder="e.g. 27 Jun 2026"
          value={bookingDate}
          onChangeText={setBookingDate}
        />
        <Input
          label="SLOT TIME"
          placeholder="e.g. 10:00 – 12:00"
          value={bookingSlot}
          onChangeText={setBookingSlot}
        />
        <Button
          label="Confirm Booking"
          onPress={handleCreateBooking}
          style={styles.formBtn}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Theme.colors.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: Theme.colors.border,
    paddingHorizontal: Theme.spacing.md,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: Theme.colors.gold,
  },
  tabLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  activeLabel: {
    color: Theme.colors.textPrimary,
  },
  scrollContainer: {
    paddingHorizontal: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  tabContent: {
    width: "100%",
  },
  tabHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },
  tabTitle: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  emptyText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: 40,
  },
  bookingCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  bookingAmenity: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  bookingMeta: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  vehicleCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  vehicleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.xs,
  },
  vehicleModel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  plate: {
    fontFamily: Theme.fonts.display,
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.gold,
    letterSpacing: 1.5,
  },
  formBtn: {
    marginTop: Theme.spacing.md,
    width: "100%",
  },
});
