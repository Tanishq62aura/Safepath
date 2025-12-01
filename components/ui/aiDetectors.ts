// aiDetectors.ts

export type MovementPoint = {
  lat: number;
  lon: number;
  speed: number;        // m/s from GPS
  timestamp: number;
};

export type RoutePoint = {
  lat: number;
  lon: number;
};

export type AIResult = {
  valid: boolean;
  alerts: string[];
  point: MovementPoint;
};

// -------------------------------------------------------------
// Haversine Distance (meters)
// -------------------------------------------------------------
function distanceMeters(a: RoutePoint | MovementPoint, b: RoutePoint | MovementPoint) {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);

  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const aVal =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) *
      Math.sin(dLon / 2) *
      Math.cos(lat1) *
      Math.cos(lat2);

  return R * 2 * Math.atan2(Math.sqrt(aVal), Math.sqrt(1 - aVal));
}

// -------------------------------------------------------------
// Find the closest point on the expected route
// -------------------------------------------------------------
function nearestRoutePoint(point: MovementPoint, route: RoutePoint[]) {
  let minDist = Infinity;
  let minIndex = -1;

  for (let i = 0; i < route.length; i++) {
    const d = distanceMeters(point, route[i]);
    if (d < minDist) {
      minDist = d;
      minIndex = i;
    }
  }

  return { index: minIndex, distance: minDist };
}

// -------------------------------------------------------------
// MAIN AI MOVEMENT ANALYSIS
// -------------------------------------------------------------
export function analyzeMovement(
  point: MovementPoint,
  route: RoutePoint[]
): AIResult {
  const alerts: string[] = [];

  // ---------------------------------------------------------
  // 1. Speed anomaly (m/s → m/s)
  // ---------------------------------------------------------
  if (point.speed > 6) {  // 6 m/s ≈ 21 km/h
    alerts.push("High speed – possible vehicle movement");
  }

  // ---------------------------------------------------------
  // 2. Stopped for too long (speed < 0.5 m/s)
  // ---------------------------------------------------------
  if (point.speed < 0.5) {
    alerts.push("User appears stopped");
  }

  // ---------------------------------------------------------
  // 3. Deviation detection with safe threshold
  // ---------------------------------------------------------
  if (route.length > 2) {
    const { index, distance } = nearestRoutePoint(point, route);

    if (index !== -1) {
      if (distance > 60) {  // give user buffer for GPS drift
        alerts.push("User deviated from the path");
      }
    }
  }

  return {
    valid: alerts.length === 0,
    alerts,
    point,
  };
}
