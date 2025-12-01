import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
  getAllRoutes,
  deleteRoute,
  setActiveRoute,
  getActiveRoute,
} from "@/routesStorage";

export default function MyRoutes() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  async function load() {
    const r = await getAllRoutes();
    const a = await getActiveRoute();

    setRoutes(r);
    setActiveId(a ? a.id : null);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    Alert.alert("Delete Route", "Are you sure you want to delete this route?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteRoute(id);
          load();
        },
      },
    ]);
  }

  async function handleActivate(id: string) {
    await setActiveRoute(id);
    setActiveId(id);
    Alert.alert("Active", "This route is now active for safety engine.");
  }

  function renderItem({ item }: any) {
    const isActive = item.id === activeId;

    return (
      <View
        style={[
          styles.card,
          isActive && { borderColor: "#4CAF50", borderWidth: 2 },
        ]}
      >
        <View style={styles.row}>
          <Text style={styles.routeName}>{item.name}</Text>
          {isActive && (
            <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
          )}
        </View>

        <Text style={styles.points}>{item.points.length} points recorded</Text>

        <View style={styles.btnRow}>
          {!isActive && (
            <TouchableOpacity
              style={[styles.button, styles.activateBtn]}
              onPress={() => handleActivate(item.id)}
            >
              <Ionicons name="play" size={16} color="white" />
              <Text style={styles.btnText}>Use</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.deleteBtn]}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash" size={16} color="white" />
            <Text style={styles.btnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Saved Routes</Text>

      <FlatList
        data={routes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>No routes saved yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "white" },
  title: { fontSize: 26, fontWeight: "800", marginBottom: 20 },

  card: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  routeName: { fontSize: 18, fontWeight: "700", marginBottom: 5 },
  points: { fontSize: 14, color: "#777", marginBottom: 10 },

  btnRow: {
    flexDirection: "row",
    gap: 10,
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    gap: 6,
  },

  activateBtn: {
    backgroundColor: "#4CAF50",
  },
  deleteBtn: {
    backgroundColor: "#E53935",
  },
  btnText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },

  empty: {
    color: "#888",
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
  },
});
