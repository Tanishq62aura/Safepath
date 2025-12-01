import { StyleSheet, Text, View } from "react-native";

export default function RecordRoute() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Record Route</Text>
      <Text style={styles.subtitle}>
        This screen is currently not used, but required for Expo Router.
      </Text>
      <Text style={styles.subtitle}>Your build will now work.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
  },
});
