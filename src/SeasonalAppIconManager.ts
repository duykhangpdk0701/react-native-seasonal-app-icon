import { Appearance } from 'react-native';
import NativeSeasonalAppIcon from './NativeSeasonalAppIcon';
import { SeasonalIcon } from './models/SeasonalIcon';
import { IconChangeResult } from './models/IconChangeResult';

/**
 * Manager for seasonal app icons.
 *
 * This is the React Native equivalent of the Flutter `SeasonalAppIcon` class.
 * It wraps the low-level native calls with date-range logic and dark-mode
 * awareness so you never have to call the native module directly.
 *
 * ## Quick start
 *
 * ```ts
 * import { seasonalAppIcon, SeasonalIcon } from 'react-native-seasonal-app-icon';
 *
 * // 1. Configure once, e.g. in your app's entry point.
 * seasonalAppIcon.configure([
 *   new SeasonalIcon({
 *     iconName: 'christmas',
 *     eventName: 'Christmas',
 *     startDate: new Date(2024, 11, 20), // Dec 20
 *     endDate:   new Date(2024, 11, 26), // Dec 26
 *     darkIconName: 'christmas_dark',
 *   }),
 *   new SeasonalIcon({
 *     iconName: 'halloween',
 *     eventName: 'Halloween',
 *     startDate: new Date(2024, 9, 25), // Oct 25
 *     endDate:   new Date(2024, 9, 31), // Oct 31
 *   }),
 * ]);
 *
 * // 2. Apply the correct icon (call this on app launch / AppState change).
 * const result = await seasonalAppIcon.applySeasonalIcon();
 * if (!result.success) console.warn(result.errorMessage);
 * ```
 */
export class SeasonalAppIconManager {
  private _icons: SeasonalIcon[] = [];

  // ── Configuration ─────────────────────────────────────────────────────────

  /**
   * Replaces the current list of seasonal icons with the provided array.
   * Call this once during app startup before calling `applySeasonalIcon`.
   *
   * @param icons - The array of SeasonalIcon configurations to store.
   */
  configure(icons: SeasonalIcon[]): void {
    this._icons = [...icons];
  }

  /**
   * Returns the configured list of seasonal icons.
   *
   * @returns A read-only array of the configured SeasonalIcon instances.
   */
  get icons(): ReadonlyArray<SeasonalIcon> {
    return this._icons;
  }

  // ── Date-range helpers ────────────────────────────────────────────────────

  /**
   * Returns the first configured `SeasonalIcon` that is active today, or
   * `null` if no icon is currently within its date range.
   *
   * @returns The active SeasonalIcon, or `null`.
   */
  getActiveSeasonalIcon(): SeasonalIcon | null {
    return this._icons.find((icon) => icon.isActive) ?? null;
  }

  /**
   * Returns the first configured `SeasonalIcon` that would be active on the
   * given date, or `null` if none match.
   *
   * @param date - The date to check icon activity against.
   * @returns The matching SeasonalIcon, or `null`.
   */
  getActiveSeasonalIconOn(date: Date): SeasonalIcon | null {
    return this._icons.find((icon) => icon.isActiveOn(date)) ?? null;
  }

  // ── Icon switching ────────────────────────────────────────────────────────

  /**
   * Automatically applies the correct icon for the current date and
   * optionally the current brightness mode.
   *
   * - If a seasonal icon is active today it will be applied, choosing the
   *   dark/light variant if available.
   * - If no seasonal icon is active the app resets to the default icon.
   *
   * @param isDarkMode - Override the system dark-mode detection. When
   *   omitted the value is read from `Appearance.getColorScheme()`.
   * @returns A promise resolving to the result of the icon change operation.
   */
  async applySeasonalIcon(isDarkMode?: boolean): Promise<IconChangeResult> {
    const activeIcon = this.getActiveSeasonalIcon();

    if (activeIcon == null) {
      return this.resetToDefaultIcon();
    }

    const dark = isDarkMode ?? this._getSystemDarkMode();
    const iconName = activeIcon.getIconForBrightness(dark);
    return this.setIcon(iconName);
  }

  /**
   * Switches the app icon to the given `iconName`.
   *
   * The name must match an `<activity-alias>` (Android) or an entry in
   * `CFBundleAlternateIcons` (iOS).
   *
   * @param iconName - The alternate icon identifier to activate.
   * @returns A promise resolving to the result of the icon change.
   */
  async setIcon(iconName: string): Promise<IconChangeResult> {
    const result = await NativeSeasonalAppIcon.setIcon(iconName);
    return IconChangeResult.fromNativeResult(result);
  }

  /**
   * Resets the app icon to the default launcher icon.
   *
   * @returns A promise resolving to the result of the reset operation.
   */
  async resetToDefaultIcon(): Promise<IconChangeResult> {
    const result = await NativeSeasonalAppIcon.setIcon(null);
    return IconChangeResult.fromNativeResult(result);
  }

  // ── Native pass-throughs ──────────────────────────────────────────────────

  /**
   * Returns the name of the currently active alternate icon, or `null` when
   * the default icon is in use.
   *
   * @returns A promise resolving to the active icon name, or `null`.
   */
  getCurrentIcon(): Promise<string | null> {
    return NativeSeasonalAppIcon.getCurrentIcon();
  }

  /**
   * Synchronously returns whether the platform supports alternate icons.
   * Always `true` on Android; depends on the iOS device/OS version.
   *
   * @returns `true` if alternate icons are supported; `false` otherwise.
   */
  supportsAlternateIcons(): boolean {
    return NativeSeasonalAppIcon.supportsAlternateIcons();
  }

  /**
   * Returns the list of alternate icon names available in the current build:
   * - Android: activity-alias name suffixes from AndroidManifest.xml
   * - iOS: keys from CFBundleAlternateIcons in Info.plist
   *
   * @returns A promise resolving to an array of icon name strings.
   */
  getAvailableIcons(): Promise<string[]> {
    return NativeSeasonalAppIcon.getAvailableIcons();
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  /**
   * Reads the current colour scheme from the React Native Appearance API.
   *
   * @returns `true` if the system is in dark mode; `false` otherwise or
   *   if the Appearance API is unavailable.
   */
  private _getSystemDarkMode(): boolean {
    try {
      return Appearance.getColorScheme() === 'dark';
    } catch {
      return false;
    }
  }
}

/**
 * Singleton instance — import and use this directly in most cases.
 *
 * @example
 * import { seasonalAppIcon } from 'react-native-seasonal-app-icon';
 * await seasonalAppIcon.applySeasonalIcon();
 */
export const seasonalAppIcon = new SeasonalAppIconManager();
