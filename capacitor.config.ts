import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.legendarystates.game',
  appName: 'Legendary States',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
