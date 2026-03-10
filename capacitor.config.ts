/// <reference types="@capacitor/local-notifications" />

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "de.glotzetv.app",
  appName: "GlotzeTV",
  webDir: "dist",
  bundledWebRuntime: false,
  backgroundColor: "#10213a",
  server: {
    androidScheme: "https",
  },
  plugins: {
    LocalNotifications: {
      iconColor: "#ff9f67",
    },
  },
};

export default config;
