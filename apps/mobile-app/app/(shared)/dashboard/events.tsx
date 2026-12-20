import React from "react";
import { View } from "react-native";
import DashboardDock from "../../../components/dashboard/DashboardDock";
import ExploreScreen from "./explore";

export default function EventsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <ExploreScreen />
      <DashboardDock />
    </View>
  );
}
