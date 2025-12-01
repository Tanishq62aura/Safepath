// routesStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export type MovementPoint = {
  lat: number;
  lon: number;
  speed?: number;
  timestamp: number;
};

export type SavedRoute = {
  id: string;
  name: string;
  createdAt: number;
  points: MovementPoint[];
};

const ROUTES_KEY = "allRoutes";
const ACTIVE_KEY = "activeRouteId";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------
// GET ALL ROUTES
// ---------------------------------------------------------
export async function getAllRoutes(): Promise<SavedRoute[]> {
  try {
    const json = await AsyncStorage.getItem(ROUTES_KEY);
    return json ? JSON.parse(json) : [];
  } catch (err) {
    console.log("❌ Error reading routes:", err);
    return [];
  }
}

// ---------------------------------------------------------
// SAVE ROUTE
// ---------------------------------------------------------
export async function saveRoute(name: string, points: MovementPoint[]) {
  try {
    const existing = await getAllRoutes();

    const route: SavedRoute = {
      id: generateId(),
      name,
      createdAt: Date.now(),
      points,
    };

    await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify([...existing, route]));

    // Set active route automatically
    await setActiveRoute(route.id);

    return route;
  } catch (err) {
    console.log("❌ Error saving route:", err);
    return null;
  }
}

// ---------------------------------------------------------
// DELETE ROUTE
// ---------------------------------------------------------
export async function deleteRoute(id: string) {
  try {
    const routes = await getAllRoutes();
    const updated = routes.filter((r) => r.id !== id);

    await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(updated));

    const activeId = await AsyncStorage.getItem(ACTIVE_KEY);

    if (activeId === id) {
      // if this route was active, unset or pick another
      if (updated.length > 0) {
        await setActiveRoute(updated[0].id);
      } else {
        await AsyncStorage.removeItem(ACTIVE_KEY);
      }
    }

    return updated;
  } catch (err) {
    console.log("❌ Error deleting route:", err);
    return null;
  }
}

// ---------------------------------------------------------
// SET ACTIVE ROUTE
// ---------------------------------------------------------
export async function setActiveRoute(id: string) {
  try {
    await AsyncStorage.setItem(ACTIVE_KEY, id);
  } catch (err) {
    console.log("❌ Error setting active route:", err);
  }
}

// ---------------------------------------------------------
// GET ACTIVE ROUTE ID
// ---------------------------------------------------------
export async function getActiveRouteId() {
  return await AsyncStorage.getItem(ACTIVE_KEY);
}

// ---------------------------------------------------------
// GET ACTIVE ROUTE FULL DATA
// ---------------------------------------------------------
export async function getActiveRoute() {
  try {
    const id = await getActiveRouteId();
    if (!id) return null;

    const routes = await getAllRoutes();
    return routes.find((r) => r.id === id) || null;
  } catch (err) {
    console.log("❌ Error getting active route:", err);
    return null;
  }
}

// ---------------------------------------------------------
// GET ONLY ACTIVE ROUTE POINTS (needed by safetyEngine)
// ---------------------------------------------------------
export async function getActiveRoutePoints(): Promise<MovementPoint[]> {
  const route = await getActiveRoute();
  return route ? route.points : [];
}

// ---------------------------------------------------------
// RENAME ROUTE
// ---------------------------------------------------------
export async function renameRoute(id: string, newName: string) {
  try {
    const routes = await getAllRoutes();
    const updated = routes.map((r) =>
      r.id === id ? { ...r, name: newName } : r
    );

    await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(updated));

    return updated;
  } catch (err) {
    console.log("❌ Error renaming route:", err);
    return null;
  }
}
