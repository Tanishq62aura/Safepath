// safetyEngine.ts

import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

import { BACKGROUND_LOCATION_TASK } from "./backgroundTask";
import { analyzeMovement } from "./components/ui/aiDetectors";
import { sendEmergencySMS } from "./components/smsEngine";
import { getActiveRoute } from "./routesStorage";   // ✅ FIXED IMPORT

// ---------------------------------------------------------
// GLOBAL STATE
// ---------------------------------------------------------
let foregroundWatcher: Location.LocationSubscription | null = null;
let confirmTimer: ReturnType<typeof setTimeout> | null = null;
let cooldown = false;
let bgInitialized = false;  // NEW — avoid duplicate BG tasks

const VERIFY_SECONDS = 30;
const COOLDOWN_MS = 2 * 60 * 1000;

// ---------------------------------------------------------
// LOAD ACTIVE ROUTE
// ---------------------------------------------------------
async function loadSavedRoute() {
  try {
    const active = await getActiveRoute();
    return active ? active.points : [];
  } catch (err) {
    console.log("❌ Error loading active route:", err);
    return [];
  }
}

// ---------------------------------------------------------
// START SAFETY ENGINE
// ---------------------------------------------------------
export async function startSafetyEngine(onPointCallback: any) {
  console.log("🟢 Starting Safety Engine...");

  // Ask foreground permission
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== "granted") {
    Alert.alert("Permission denied", "Enable location access.");
    throw new Error("Foreground permission denied");
  }

  // Ask background permission
  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== "granted") {
    console.log("⚠ Background permission NOT granted");
  }

  // Stop old trackers
  await stopSafetyEngine();

  // -----------------------------------------------------
  // START BACKGROUND UPDATES (single instance)
  // -----------------------------------------------------
  try {
    if (!bgInitialized) {
      await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
        accuracy: Location.Accuracy.Highest,
        timeInterval: 2000,
        distanceInterval: 1,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: "SafePath AI Running",
          notificationBody: "Monitoring your movement...",
        },
      });
      bgInitialized = true;
      console.log("🟡 Background task started");
    } else {
      console.log("⚠ Background task already running — skipped.");
    }
  } catch (err) {
    console.log("❌ Failed to start background tracking:", err);
  }

  // -----------------------------------------------------
  // START FOREGROUND WATCHER
  // -----------------------------------------------------
  try {
    foregroundWatcher = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,
        distanceInterval: 1,
      },
      async (loc) => {
        const point = {
          lat: loc.coords.latitude,
          lon: loc.coords.longitude,
          speed: loc.coords.speed ?? 0,
          timestamp: Date.now(),
        };

        onPointCallback(point);

        if (cooldown) return;

        const route = await loadSavedRoute();
        if (!route || route.length === 0) {
          console.log("⚠ No active route set");
          return;
        }

        const result = analyzeMovement(point, route);

        if (!result.valid) startVerificationFlow(result.alerts, point);
      }
    );

    console.log("🟢 Foreground tracking started");
  } catch (err) {
    console.log("❌ Foreground tracking failed:", err);
  }
}

// ---------------------------------------------------------
// START VERIFICATION FLOW
// ---------------------------------------------------------
function startVerificationFlow(alerts: string[], point: any) {
  if (cooldown) return;

  console.log("🚨 ALERT:", alerts);

  cooldown = true;

  AsyncStorage.setItem("latestAlert", JSON.stringify({ alerts, point }));

  if (confirmTimer) clearTimeout(confirmTimer);

  confirmTimer = setTimeout(async () => {
    const msg = `⚠️ Danger detected!\nAlerts: ${alerts.join(", ")}`;
    await sendEmergencySMS(msg);
    console.log("📩 Emergency SMS Sent");

    setTimeout(() => {
      cooldown = false;
    }, COOLDOWN_MS);

  }, VERIFY_SECONDS * 1000);
}

// ---------------------------------------------------------
// USER PRESSED “I AM SAFE”
// ---------------------------------------------------------
export function cancelSafetyAlert() {
  console.log("🟦 User pressed I AM SAFE");

  if (confirmTimer) clearTimeout(confirmTimer);

  confirmTimer = null;
  cooldown = false;

  AsyncStorage.removeItem("latestAlert");
}

// ---------------------------------------------------------
// STOP EVERYTHING
// ---------------------------------------------------------
export async function stopSafetyEngine() {
  console.log("🔴 Stopping Safety Engine...");

  if (foregroundWatcher) {
    foregroundWatcher.remove();
    foregroundWatcher = null;
    console.log("🛑 Foreground tracking stopped");
  }

  try {
    const running = await Location.hasStartedLocationUpdatesAsync(
      BACKGROUND_LOCATION_TASK
    );
    if (running) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      console.log("🛑 Background tracking stopped");
    }
    bgInitialized = false;
  } catch (err) {
    console.log("❌ Error stopping background task:", err);
  }

  if (confirmTimer) clearTimeout(confirmTimer);

  confirmTimer = null;
  cooldown = false;

  console.log("✔ Safety Engine Fully Stopped");
}
