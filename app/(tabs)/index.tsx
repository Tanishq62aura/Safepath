// HomeScreen.tsx

import { Image } from "expo-image";
import { useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View, Text, Alert } from "react-native";
import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Link } from "expo-router";

import { startSafetyEngine, stopSafetyEngine, cancelSafetyAlert } from "@/safetyEngine";

import { startRouteRecording, stopRouteRecording } from "@/routeRecorder";
import AsyncStorage from "@react-native-async-storage/async-storage";

type MovementPoint = {
  lat: number;
  lon: number;
  speed: number;
  timestamp: number;
};

export default function HomeScreen() {
  const [running, setRunning] = useState(false);     // SafetyEngine state
  const [recording, setRecording] = useState(false); // Route recording state

  const recordedRef = useRef<MovementPoint[]>([]);

  // ------------------------------
  // START RECORDING ROUTE
  // ------------------------------
  async function handleStartRecording() {
    recordedRef.current = []; 

    try {
      await startRouteRecording((point: MovementPoint) => {
        const last = recordedRef.current[recordedRef.current.length - 1];

        // avoid too many points (small movement filtering)
        if (!last) {
          recordedRef.current.push(point);
        } else {
          const dLat = Math.abs(last.lat - point.lat);
          const dLon = Math.abs(last.lon - point.lon);

          if (dLat > 0.00002 || dLon > 0.00002) {
            recordedRef.current.push(point);
          }
        }
        console.log("Recording:", recordedRef.current.length);
      });

      setRecording(true);
      Alert.alert("Recording started", "Walk on your normal route now.");
      
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Location permission required.");
    }
  }

  // ------------------------------
  // STOP & SAVE ROUTE
  // ------------------------------
  async function handleStopAndSaveRecording() {
    await stopRouteRecording();
    setRecording(false);

    const route = recordedRef.current;
    if (!route || route.length === 0) {
      Alert.alert("Nothing recorded", "Walk a bit before stopping.");
      return;
    }

    await AsyncStorage.setItem("usualRoute", JSON.stringify(route));

    Alert.alert("Route Saved", `Saved ${route.length} points.`);
    console.log("✔ Route saved:", route.length);
  }

  // ------------------------------
  // CLEAR SAVED ROUTE
  // ------------------------------
  async function clearSavedRoute() {
    await AsyncStorage.removeItem("usualRoute");
    Alert.alert("Cleared", "Saved route removed.");
  }

  // ------------------------------
  // START SAFETY ENGINE
  // ------------------------------
  async function handleStartTracking() {
    try {
      await startSafetyEngine((point: MovementPoint) => {
        console.log("Live point:", point);
      });
      setRunning(true);
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Could not start tracking.");
    }
  }

  // ------------------------------
  // STOP SAFETY ENGINE
  // ------------------------------
  async function handleStopTracking() {
    await stopSafetyEngine();
    setRunning(false);
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >

      {/* Title */}
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">SafePath AI</ThemedText>
        <HelloWave />
      </ThemedView>

      {/* Set Destination Button */}
      <ThemedView style={styles.stepContainer}>
        <Link href="/setDestination">
          <Link.Trigger>
            <ThemedText type="subtitle">📍 Set Your Destination</ThemedText>
          </Link.Trigger>
        </Link>

        <ThemedText>
          Choose where you want to go. Your safe route will be generated.
        </ThemedText>
      </ThemedView>

      {/* -------- ROUTE RECORDING SECTION -------- */}
      <ThemedView style={styles.stepContainer}>
        {!recording ? (
          <TouchableOpacity style={styles.btnStart} onPress={handleStartRecording}>
            <ThemedText style={styles.btnText}>START RECORDING ROUTE</ThemedText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.btnStop} onPress={handleStopAndSaveRecording}>
            <ThemedText style={styles.btnText}>STOP & SAVE ROUTE</ThemedText>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.btnDanger} onPress={clearSavedRoute}>
          <ThemedText style={styles.btnText}>CLEAR SAVED ROUTE</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {/* -------- SAFETY ENGINE -------- */}
      <ThemedView style={styles.stepContainer}>
        {!running ? (
          <TouchableOpacity style={styles.btnStart} onPress={handleStartTracking}>
            <ThemedText style={styles.btnText}>START TRACKING</ThemedText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.btnStop} onPress={handleStopTracking}>
            <ThemedText style={styles.btnText}>STOP TRACKING</ThemedText>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.safeBtn} onPress={cancelSafetyAlert}>
          <ThemedText style={styles.btnText}>I AM SAFE</ThemedText>
        </TouchableOpacity>
      </ThemedView>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepContainer: { gap: 8, marginBottom: 18 },
  btnStart: { backgroundColor: "#4CAF50", padding: 15, borderRadius: 10 },
  btnStop: { backgroundColor: "#F44336", padding: 15, borderRadius: 10 },
  btnDanger: { backgroundColor: "#FF6B6B", padding: 12, borderRadius: 10 },
  safeBtn: { backgroundColor: "#2196F3", padding: 15, borderRadius: 10 },
  btnText: {
    color: "white",
    fontSize: 18,
    textAlign: "center",
    fontWeight: "bold",
  },
  reactLogo: { height: 178, width: 290, bottom: 0, left: 0, position: "absolute" },
});
