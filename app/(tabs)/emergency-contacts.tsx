import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Contact = {
  id: number;
  name: string;
  number: string;
};

export default function EmergencyContacts() {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    loadContacts();
  }, []);

  async function loadContacts() {
    const json = await AsyncStorage.getItem("emergencyContacts");
    setContacts(json ? JSON.parse(json) : []);
  }

  async function addContact() {
    if (!name || !number) return;

    const newContact: Contact = {
      id: Date.now(),
      name,
      number,
    };

    const updated = [...contacts, newContact];
    await AsyncStorage.setItem(
      "emergencyContacts",
      JSON.stringify(updated)
    );

    setContacts(updated);
    setName("");
    setNumber("");
  }

  async function deleteContact(id: number) {
    const updated = contacts.filter((c) => c.id !== id);
    await AsyncStorage.setItem(
      "emergencyContacts",
      JSON.stringify(updated)
    );
    setContacts(updated);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Emergency Contacts</Text>

      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={number}
        keyboardType="phone-pad"
        onChangeText={setNumber}
      />

      <TouchableOpacity style={styles.addBtn} onPress={addContact}>
        <Text style={styles.addBtnText}>Add Contact</Text>
      </TouchableOpacity>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.contactRow}>
            <Text style={styles.contactText}>
              {item.name} — {item.number}
            </Text>
            <TouchableOpacity onPress={() => deleteContact(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  addBtn: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 8,
    marginBottom: 20,
  },
  addBtnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  contactText: { fontSize: 16 },
  deleteText: { color: "red", fontWeight: "bold" },
});
