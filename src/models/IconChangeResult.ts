import type { SetIconResult } from '../NativeSeasonalAppIcon';

/**
 * Result of an icon change operation.
 *
 * Use the static factories to create instances:
 * - `IconChangeResult.success(iconName)`
 * - `IconChangeResult.failure(errorMessage)`
 * - `IconChangeResult.fromNativeResult(nativeResult)`
 */
export class IconChangeResult {
  /** Whether the icon change was successful. */
  readonly success: boolean;

  /** The name of the icon that was set. `undefined` on failure or when reset to default. */
  readonly iconName?: string;

  /** Error message when `success` is `false`. */
  readonly errorMessage?: string;

  private constructor(
    success: boolean,
    iconName?: string,
    errorMessage?: string
  ) {
    this.success = success;
    this.iconName = iconName;
    this.errorMessage = errorMessage;
  }

  /**
   * Creates a successful IconChangeResult for the given icon name.
   *
   * @param iconName - The name of the icon that was applied, or `undefined`
   *   when the default icon was restored.
   * @returns A successful IconChangeResult instance.
   */
  static success(iconName?: string): IconChangeResult {
    return new IconChangeResult(true, iconName);
  }

  /**
   * Creates a failed IconChangeResult with the supplied error message.
   *
   * @param errorMessage - A human-readable description of the failure.
   * @returns A failed IconChangeResult instance.
   */
  static failure(errorMessage: string): IconChangeResult {
    return new IconChangeResult(false, undefined, errorMessage);
  }

  /**
   * Converts the raw native module response into an `IconChangeResult`.
   *
   * @param result - The SetIconResult object returned by the native module.
   * @returns A success or failure IconChangeResult based on `result.success`.
   */
  static fromNativeResult(result: SetIconResult): IconChangeResult {
    if (result.success) {
      return IconChangeResult.success(result.iconName);
    }
    return IconChangeResult.failure(result.error ?? 'Unknown error');
  }

  /**
   * Returns a human-readable string representation of this result,
   * suitable for logging and debugging.
   *
   * @returns A string in the form `IconChangeResult.success(name)` or
   *   `IconChangeResult.failure(message)`.
   */
  toString(): string {
    if (this.success) {
      return `IconChangeResult.success(${this.iconName ?? 'default'})`;
    }
    return `IconChangeResult.failure(${this.errorMessage})`;
  }
}
