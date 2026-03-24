import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface SetIconResult {
  success: boolean;
  iconName?: string;
  error?: string;
}

export interface Spec extends TurboModule {
  /**
   * Change the app icon to the given activity-alias name (Android) or
   * alternate icon name (iOS). Pass null to reset to the default icon.
   */
  setIcon(iconName: string | null): Promise<SetIconResult>;

  /**
   * Returns the name of the currently active alternate icon, or null if the
   * default icon is in use.
   */
  getCurrentIcon(): Promise<string | null>;

  /**
   * Returns true if the platform supports alternate icons.
   * Synchronous so it can be used as a guard without await.
   */
  supportsAlternateIcons(): boolean;

  /**
   * Returns the list of alternate icon names declared in the app manifest
   * (Android activity-aliases) or Info.plist (iOS CFBundleAlternateIcons).
   */
  getAvailableIcons(): Promise<string[]>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('SeasonalAppIcon');
