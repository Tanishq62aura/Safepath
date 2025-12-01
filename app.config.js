export default {
  expo: {
    name: "safepath",
    slug: "safepath",
    owner: "tan62bh",          // REQUIRED by EAS
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "safepath",
    userInterfaceStyle: "automatic",

    extra: {
      eas: {
        projectId: "d8bed3a2-9735-446b-9a28-931cc483d560"   // REQUIRED FIX
      }
    },

    android: {
      package: "com.tan628h.safepath",

      permissions: [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "FOREGROUND_SERVICE",
        "FOREGROUND_SERVICE_LOCATION",
        "ACCESS_MOCK_LOCATION"
      ],

      foregroundServiceType: "location",

      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png"
      }
    },

    ios: {
      supportsTablet: true,

      infoPlist: {
        UIBackgroundModes: ["location"],
        NSLocationAlwaysAndWhenInUseUsageDescription:
          "SafePath needs background location to monitor your safety.",
        NSLocationAlwaysUsageDescription:
          "SafePath tracks your path even when the app is closed.",
        NSLocationWhenInUseUsageDescription:
          "SafePath uses your location to track your movement safely."
      }
    },

    plugins: [
      "expo-router",

      [
        "expo-location",
        {
          isForegroundEnabled: true,
          isBackgroundEnabled: true,
          locationAlwaysAndWhenInUsePermission:
            "SafePath needs background location access for safety monitoring.",
          foregroundService: {
            notificationTitle: "SafePath AI Running",
            notificationText: "Your movement is being monitored for safety."
          }
        }
      ],

      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: { backgroundColor: "#000000" }
        }
      ]
    ]
  }
};
