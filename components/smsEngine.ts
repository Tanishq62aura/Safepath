// components/smsEngine.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SMS from "expo-sms";

// Load saved contacts
export async function getEmergencyContacts() {
  const json = await AsyncStorage.getItem("emergencyContacts");
  return json ? JSON.parse(json) : [];
}

// Send SMS to all contacts
export async function sendEmergencySMS(message: string) {
  const contacts = await getEmergencyContacts();

  if (contacts.length === 0) {
    console.log("⚠ No emergency contacts saved");
    return;
  }

  const isAvailable = await SMS.isAvailableAsync();
  if (!isAvailable) {
    console.log("🚫 SMS not available on this device");
    return;
  }

  for (const c of contacts) {
    try {
      await SMS.sendSMSAsync([c.number], message);
      console.log("📨 Sent SMS to:", c.number);
    } catch (err) {
      console.log("❌ SMS failed:", err);
    }
  }
}
