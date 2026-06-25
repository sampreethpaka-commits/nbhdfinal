import React from "react";
import { Tabs } from "expo-router";
import { AreaChart, ClipboardList, Settings } from "lucide-react-native";
import Theme from "@/theme";

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Theme.colors.gold,
        tabBarInactiveTintColor: Theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Theme.colors.background,
          borderTopColor: Theme.colors.border,
          borderTopWidth: 1.5,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: Theme.fonts.sans,
          fontSize: 10,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Executive",
          tabBarIcon: ({ color }) => <AreaChart size={22} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="audits"
        options={{
          title: "Audits",
          tabBarIcon: ({ color }) => <ClipboardList size={22} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <Settings size={22} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
