import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import { getDecodedRoute } from "@/routeServices";

export default function SetDestination() {
  const [marker, setMarker] = useState<{ latitude: number; longitude: number } | null>(null);

  function pickDestination(e: any) {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setMarker({ latitude, longitude });
  }

  async function saveRoute() {
    try {
      // Get current location
      const loc = await Location.getCurrentPositionAsync({});
      const originLat = loc.coords.latitude;
      const originLon = loc.coords.longitude;

      if (!marker) {
        Alert.alert("Error", "Tap on the map to choose a destination");
        return;
      }

      const destLat = marker.latitude;
      const destLon = marker.longitude;

      // ORS requires "lat,lon" string format for our service
      const origin = `${originLat},${originLon}`;
      const dest = `${destLat},${destLon}`;

      console.log("📍 ORIGIN:", origin);
      console.log("📍 DEST:", dest);

      const decoded = await getDecodedRoute(origin, dest);

      if (!decoded || decoded.length === 0) {
        console.log("❌ ORS failed to return route");
        Alert.alert("Error", "Unable to generate route");
        return;
      }

      await AsyncStorage.setItem("usualRoute", JSON.stringify(decoded));

      console.log("✅ Route saved:", decoded.length, "points");
      Alert.alert("Saved", "Your safe route has been stored!");
    } catch (err) {
      console.log("❌ Save Route Error:", err);
      Alert.alert("Error", "Failed to save route");
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        onPress={pickDestination}
        initialRegion={{
          latitude: 23.2599,
          longitude: 77.4126,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {marker && <Marker coordinate={marker} />}
      </MapView>

      <TouchableOpacity style={styles.btn} onPress={saveRoute}>
        <Text style={styles.btnText}>Save Destination</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: "#2196F3",
    padding: 15,
    margin: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
// ---------------------------------------------------------
// START TRACKING
// ---------------------------------------------------------  
