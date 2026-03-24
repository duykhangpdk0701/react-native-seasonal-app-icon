import type { ConfigPlugin } from '@expo/config-plugins';

/**
 * Expo config plugin entry point for react-native-seasonal-app-icon.
 * Currently a pass-through; reserved for future native config mutations.
 *
 * @param config - The Expo app configuration object to modify.
 * @returns The (unmodified) Expo config object.
 */
const withSeasonalAppIcon: ConfigPlugin = (config) => {
  return config;
};

export default withSeasonalAppIcon;
