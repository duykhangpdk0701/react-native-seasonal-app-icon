/**
 * Configuration options for a seasonal app icon.
 */
export interface SeasonalIconOptions {
  /**
   * Unique identifier for this seasonal icon.
   * Must match the icon name configured in native platforms:
   * - iOS: the alternate icon name in Info.plist (CFBundleAlternateIcons)
   * - Android: the activity-alias android:name suffix in AndroidManifest.xml
   */
  iconName: string;

  /** Human-readable name for the seasonal event, e.g. "Christmas". */
  eventName: string;

  /** The date from which this icon becomes active (inclusive). */
  startDate: Date;

  /** The date at which this icon stops being active (inclusive). */
  endDate: Date;

  /**
   * Optional icon name to use in light mode.
   * Falls back to `iconName` when not provided.
   */
  lightIconName?: string;

  /**
   * Optional icon name to use in dark mode.
   * Falls back to `iconName` when not provided.
   */
  darkIconName?: string;
}

/**
 * Represents a single seasonal app icon configuration.
 *
 * @example
 * const christmas = new SeasonalIcon({
 *   iconName: 'christmas',
 *   eventName: 'Christmas',
 *   startDate: new Date(2024, 11, 20), // Dec 20
 *   endDate:   new Date(2024, 11, 26), // Dec 26
 *   darkIconName: 'christmas_dark',
 * });
 */
export class SeasonalIcon {
  readonly iconName: string;
  readonly eventName: string;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly lightIconName?: string;
  readonly darkIconName?: string;

  /**
   * Creates a new SeasonalIcon from the given configuration options.
   *
   * @param options - The icon configuration including name, event name,
   *   date range, and optional dark/light icon variants.
   */
  constructor(options: SeasonalIconOptions) {
    this.iconName = options.iconName;
    this.eventName = options.eventName;
    this.startDate = options.startDate;
    this.endDate = options.endDate;
    this.lightIconName = options.lightIconName;
    this.darkIconName = options.darkIconName;
  }

  /**
   * Whether this icon is active right now based on today's date.
   *
   * @returns `true` if today falls within [startDate, endDate] inclusive.
   */
  get isActive(): boolean {
    return this.isActiveOn(new Date());
  }

  /**
   * Whether this icon is active on the given date.
   * Both boundaries are inclusive.
   *
   * @param date - The date to evaluate.
   * @returns `true` if date falls within [startDate, endDate] inclusive.
   */
  isActiveOn(date: Date): boolean {
    return date >= this.startDate && date <= this.endDate;
  }

  /**
   * Returns the appropriate icon name for the given brightness mode:
   * - Dark mode  → `darkIconName`  if set, otherwise `iconName`
   * - Light mode → `lightIconName` if set, otherwise `iconName`
   *
   * @param isDarkMode - `true` to select the dark variant; `false` for light.
   * @returns The resolved icon name string.
   */
  getIconForBrightness(isDarkMode: boolean): string {
    if (isDarkMode && this.darkIconName) {
      return this.darkIconName;
    }
    if (!isDarkMode && this.lightIconName) {
      return this.lightIconName;
    }
    return this.iconName;
  }

  /**
   * Returns a plain-object representation for debugging and serialisation.
   *
   * @returns A plain object with all icon fields and the computed `isActive` flag.
   */
  toJSON() {
    return {
      iconName: this.iconName,
      eventName: this.eventName,
      startDate: this.startDate.toISOString(),
      endDate: this.endDate.toISOString(),
      lightIconName: this.lightIconName,
      darkIconName: this.darkIconName,
      isActive: this.isActive,
    };
  }
}
