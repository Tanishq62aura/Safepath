// backgroundTask.ts

import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { analyzeMovement } from "./components/ui/aiDetectors";   // FIXED IMPORT
import { sendEmergencySMS } from "./components/smsEngine";       // FIXED IMPORT
import { getActiveRoute } from "./routesStorage";                // FIXED IMPORT

export const BACKGROUND_LOCATION_TASK = "background-location-task";

// Cooldown (prevents SMS spam)
let lastAlertTime = 0;
const COOLDOWN_MS = 2 * 60 * 1000; // 2 min

TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.log("[BG TASK ERROR]:", error);
    return;
  }

  const locations = (data as any)?.locations;
  if (!locations || locations.length === 0) return;

  const loc = locations[0];

  const point = {
    lat: loc.coords.latitude,
    lon: loc.coords.longitude,
    speed: loc.coords.speed ?? 0,
    timestamp: Date.now(),
  };

  // Save background point
  await AsyncStorage.setItem("backgroundPoint", JSON.stringify(point));

  // Load active route
  const active = await getActiveRoute();
  if (!active || !active.points) {
    console.log("[BG] No active route set");
    return;
  }

  const route = active.points;

  // AI analysis
  const result = analyzeMovement(point, route);

  if (!result.valid) {
    const now = Date.now();

    // Check cooldown
    if (now - lastAlertTime < COOLDOWN_MS) {
      console.log("[BG AI] Alert ignored (cooldown)");
      return;
    }

    lastAlertTime = now;

    console.log("[BG AI] ALERT:", result.alerts);

    // Save alert for UI
    await AsyncStorage.setItem(
      "latestAlert",
      JSON.stringify({ alerts: result.alerts, point })
    );

    const msg = `⚠️ Danger detected (Background Mode)!\nAlerts: ${result.alerts.join(
      ", "
    )}`;
    
    await sendEmergencySMS(msg);
    console.log("📩 BACKGROUND SMS SENT");
    return;
  }

  console.log("[BG] Location OK:", point);
});
