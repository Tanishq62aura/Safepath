import polyline from "@mapbox/polyline";

const ORS_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjA5NDdiZDM2ZmE1YjQ2NWU5M2M2MjM4NzYzNjc4NjcyIiwiaCI6Im11cm11cjY0In0=";

export async function getDecodedRoute(origin: string, destination: string) {
  try {
    console.log("➡️ Fetching ORS route...");
    console.log("ORIGIN:", origin);
    console.log("DEST:", destination);

    const url = "https://api.openrouteservice.org/v2/directions/foot-walking";

    const body = {
      coordinates: [
        [
          parseFloat(origin.split(",")[1]),   // lon
          parseFloat(origin.split(",")[0]),   // lat
        ],
        [
          parseFloat(destination.split(",")[1]), // lon
          parseFloat(destination.split(",")[0]), // lat
        ],
      ],
      instructions: false, // Allowed
    };

    console.log("➡️ Request body:", body);

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: ORS_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const json = await res.json();
    console.log("⬅️ ORS Response:", json);

    if (json.error || json.message) {
      console.log("❌ ORS API ERROR:", json);
      return [];
    }

    if (!json.routes || !json.routes[0]) {
      console.log("❌ ORS: No route found", json);
      return [];
    }

    const encoded = json.routes[0].geometry; // polyline5

    if (!encoded) {
      console.log("❌ ORS: Missing geometry", json);
      return [];
    }

    // decode polyline correctly
    const decoded = polyline.decode(encoded);

    console.log("✅ Decoded route points:", decoded.length);

    return decoded.map(([lat, lon]: [number, number]) => ({
      lat,
      lon,
    }));

  } catch (err) {
    console.log("🔥 Route Error:", err);
    return [];
  }
}
