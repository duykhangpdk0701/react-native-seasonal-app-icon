package com.seasonalappicon

import android.content.ComponentName
import android.content.pm.PackageManager
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableNativeArray
import com.facebook.react.bridge.WritableNativeMap

class SeasonalAppIconModule(reactContext: ReactApplicationContext) :
  NativeSeasonalAppIconSpec(reactContext) {

  // Tracks the currently active alternate icon across calls.
  private var currentIconName: String? = null

  // ── TurboModule contract ────────────────────────────────────────────────

  /**
   * Switch the launcher icon to [iconName] (an <activity-alias> android:name
   * suffix declared in the host app's AndroidManifest.xml), or pass null to
   * restore the default icon.
   *
   * All other aliases are disabled first so exactly one component is enabled
   * at any time – this avoids the duplicate-icon behaviour seen on some
   * launchers.
   */
  override fun setIcon(iconName: String?, promise: Promise) {
    try {
      val ctx = reactApplicationContext
      val packageManager = ctx.packageManager
      val packageName = ctx.packageName
      val aliases = getActivityAliases()

      // Disable every known alias (skip silently if a component doesn't exist).
      aliases.forEach { alias ->
        try {
          val component = ComponentName(packageName, "$packageName.$alias")
          packageManager.setComponentEnabledSetting(
            component,
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
            PackageManager.DONT_KILL_APP
          )
        } catch (_: Exception) { }
      }

      val mainActivity = getMainActivityName()

      if (iconName == null) {
        // Reset to default – re-enable the main Activity.
        if (mainActivity != null) {
          packageManager.setComponentEnabledSetting(
            ComponentName(packageName, mainActivity),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
            PackageManager.DONT_KILL_APP
          )
        }
        currentIconName = null
      } else {
        // Disable the main Activity and enable the requested alias.
        if (mainActivity != null) {
          packageManager.setComponentEnabledSetting(
            ComponentName(packageName, mainActivity),
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
            PackageManager.DONT_KILL_APP
          )
        }
        packageManager.setComponentEnabledSetting(
          ComponentName(packageName, "$packageName.$iconName"),
          PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
          PackageManager.DONT_KILL_APP
        )
        currentIconName = iconName
      }

      val result = WritableNativeMap().apply {
        putBoolean("success", true)
        if (iconName != null) putString("iconName", iconName)
      }
      promise.resolve(result)
    } catch (e: Exception) {
      val result = WritableNativeMap().apply {
        putBoolean("success", false)
        putString("error", e.message ?: "Unknown error")
      }
      promise.resolve(result)
    }
  }

  /**
   * Returns the name of the currently active alternate icon, or null when
   * the default icon is in use.
   */
  override fun getCurrentIcon(promise: Promise) {
    promise.resolve(currentIconName)
  }

  /**
   * Android always supports alternate icons via activity-alias.
   */
  override fun supportsAlternateIcons(): Boolean = true

  /**
   * Returns the list of <activity-alias> name suffixes found in the manifest
   * (including disabled ones).
   */
  override fun getAvailableIcons(promise: Promise) {
    val array = WritableNativeArray()
    getActivityAliases().forEach { array.pushString(it) }
    promise.resolve(array)
  }

  // ── Helpers ────────────────────────────────────────────────────────────

  /**
   * Reads ActivityInfo entries from the package manager and returns only
   * true <activity-alias> entries.
   *
   * The reliable way to distinguish an <activity-alias> from a real <activity>
   * is ActivityInfo.targetActivity: it is non-null only for aliases.
   * This avoids accidentally touching system/RN activities like
   * DevSettingsActivity, ReactNativeActivity, etc.
   */
  private fun getActivityAliases(): List<String> {
    val aliases = mutableListOf<String>()
    try {
      val ctx = reactApplicationContext
      val flags = PackageManager.GET_ACTIVITIES or PackageManager.GET_DISABLED_COMPONENTS
      val packageInfo = ctx.packageManager.getPackageInfo(ctx.packageName, flags)
      packageInfo.activities?.forEach { info ->
        // targetActivity is only set for <activity-alias> elements.
        if (!info.targetActivity.isNullOrEmpty()) {
          val suffix = info.name.substringAfterLast(".")
          aliases.add(suffix)
        }
      }
    } catch (_: Exception) {
      // Silently return an empty list if the package manager call fails.
    }
    return aliases
  }

  /**
   * Returns the fully-qualified name of the main Activity, or null if it
   * cannot be found.
   */
  private fun getMainActivityName(): String? {
    return try {
      val ctx = reactApplicationContext
      val packageInfo = ctx.packageManager.getPackageInfo(
        ctx.packageName,
        PackageManager.GET_ACTIVITIES
      )
      packageInfo.activities?.firstOrNull { it.name.endsWith(".MainActivity") }?.name
    } catch (_: Exception) {
      null
    }
  }

  companion object {
    const val NAME = NativeSeasonalAppIconSpec.NAME
  }
}
