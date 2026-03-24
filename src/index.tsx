// ── Models ────────────────────────────────────────────────────────────────────
export { SeasonalIcon } from './models/SeasonalIcon';
export type { SeasonalIconOptions } from './models/SeasonalIcon';

export { IconChangeResult } from './models/IconChangeResult';

// ── Native result type ────────────────────────────────────────────────────────
export type { SetIconResult } from './NativeSeasonalAppIcon';

// ── Manager (main entry point) ────────────────────────────────────────────────
export {
  seasonalAppIcon,
  SeasonalAppIconManager,
} from './SeasonalAppIconManager';

// ── Low-level native wrappers ─────────────────────────────────────────────────
// These mirror the Flutter plugin's platform-channel methods and are used
// internally by SeasonalAppIconManager. You can also call them directly if
// you don't need the date-range / dark-mode logic.

import NativeSeasonalAppIcon from './NativeSeasonalAppIcon';

/**
 * Change the app icon to the named activity-alias (Android) or alternate
 * icon (iOS). Pass `null` to revert to the default icon.
 *
 * @param iconName - The alternate icon identifier, or `null` to reset.
 * @returns A promise resolving to the native SetIconResult.
 */
export function setIcon(iconName: string | null) {
  return NativeSeasonalAppIcon.setIcon(iconName);
}

/**
 * Returns the name of the currently active alternate icon, or `null` when
 * the default icon is active.
 *
 * @returns A promise resolving to the active icon name, or `null`.
 */
export function getCurrentIcon() {
  return NativeSeasonalAppIcon.getCurrentIcon();
}

/**
 * Synchronously returns whether the platform supports alternate icons.
 *
 * @returns `true` if alternate icons are supported; `false` otherwise.
 */
export function supportsAlternateIcons(): boolean {
  return NativeSeasonalAppIcon.supportsAlternateIcons();
}

/**
 * Returns the list of alternate icon names available in the app bundle.
 *
 * @returns A promise resolving to an array of icon name strings.
 */
export function getAvailableIcons() {
  return NativeSeasonalAppIcon.getAvailableIcons();
}
