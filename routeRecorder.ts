// routeRecorder.ts
import * as Location from "expo-location";

export type MovementPoint = {
  lat: number;
  lon: number;
  speed: number;
  timestamp: number;
};

let recorderWatcher: Location.LocationSubscription | null = null;
let isRecording = false;

// Minimum movement required to accept a point
const MIN_MOVE_METERS = 3;

// Haversine formula for distance calculation
function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ------------------------------------------------------------
// START ROUTE RECORDING
// ------------------------------------------------------------
export async function startRouteRecording(
  onPoint: (p: MovementPoint) => void
) {
  if (isRecording) {
    console.log("⚠ Recorder already active");
    return;
  }

  console.log("🟢 Starting route recording...");
  isRecording = true;

  // Request permissions
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== "granted") {
    isRecording = false;
    throw new Error("Foreground permission denied");
  }

  await Location.requestBackgroundPermissionsAsync(); // Android only

  // Clean existing watcher
  if (recorderWatcher) {
    recorderWatcher.remove();
    recorderWatcher = null;
  }

  let last: MovementPoint | null = null;

  recorderWatcher = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 1000,
      distanceInterval: 1,
      mayShowUserSettingsDialog: true,
    },
    (loc) => {
      if (!loc?.coords) return;

      const point: MovementPoint = {
        lat: loc.coords.latitude,
        lon: loc.coords.longitude,
        speed: loc.coords.speed ?? 0,
        timestamp: Date.now(),
      };

      // Ignore jitter
      if (last) {
        const d = distanceMeters(last.lat, last.lon, point.lat, point.lon);
        if (d < MIN_MOVE_METERS) return;
      }

      last = point;
      onPoint(point);
    }
  );

  console.log("🟢 Recorder started");
}

// ------------------------------------------------------------
// STOP ROUTE RECORDING
// ------------------------------------------------------------
export async function stopRouteRecording() {
  console.log("🔴 Stopping recorder...");

  if (recorderWatcher) {
    recorderWatcher.remove();
    recorderWatcher = null;
  }

  isRecording = false;

  console.log("🛑 Recorder stopped");
}
