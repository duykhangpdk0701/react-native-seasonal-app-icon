# react-native-seasonal-app-icon

A React Native library to dynamically change the app icon on iOS and Android based on seasonal events. Supports both **bare React Native (CLI)** and **Expo** projects.

Automatically switch your app icon for Christmas, Halloween, Black Friday, or any custom event — with built-in dark mode support.

## Features

- Change app icon at runtime on both **iOS** and **Android**
- **Seasonal auto-switch** — define date ranges and the library picks the right icon automatically
- **Dark / Light mode** variants — provide separate icons for each appearance
- **Expo** config plugin support
- Built with the **New Architecture** (TurboModules)
- Low-level API available for manual icon switching

## Table of Contents

- [Installation](#installation)
- [Native Setup (CLI)](#native-setup-cli)
  - [iOS Setup](#ios-setup)
  - [Android Setup](#android-setup)
- [Expo Setup](#expo-setup)
- [Usage](#usage)
  - [Quick Start — Seasonal Auto-Switch](#quick-start--seasonal-auto-switch)
  - [Manual Icon Switching](#manual-icon-switching)
  - [Low-Level API](#low-level-api)
- [API Reference](#api-reference)
  - [SeasonalAppIconManager](#seasonalappiconmanager)
  - [SeasonalIcon](#seasonalicon)
  - [IconChangeResult](#iconchangeresult)
  - [Standalone Functions](#standalone-functions)
- [Example App](#example-app)
- [Contributing](#contributing)
- [License](#license)

---

## Installation

```sh
# npm
npm install react-native-seasonal-app-icon

# yarn
yarn add react-native-seasonal-app-icon
```

### iOS

```sh
cd ios && pod install
```

---

## Native Setup (CLI)

Before you can switch icons at runtime you need to register your alternate icons with each platform.

### iOS Setup

#### 1. Add icon assets

Place your alternate icon image files (e.g. `christmas@2x.png`, `christmas@3x.png`) inside your Xcode project. You can put them in a group like `AlternateIcons/`.

> **Note:** Alternate icons on iOS must **NOT** be placed inside an Asset Catalog (`.xcassets`). They must be loose PNG files added to the Xcode project.

#### 2. Declare in Info.plist

Add the `CFBundleIcons` key to your `Info.plist`:

```xml
<key>CFBundleIcons</key>
<dict>
    <key>CFBundlePrimaryIcon</key>
    <dict>
        <key>CFBundleIconFiles</key>
        <array>
            <string>AppIcon60x60</string>
        </array>
        <key>UIPrerenderedIcon</key>
        <false/>
    </dict>
    <key>CFBundleAlternateIcons</key>
    <dict>
        <!-- Each key must match the iconName you use in JS -->
        <key>christmas</key>
        <dict>
            <key>CFBundleIconFiles</key>
            <array>
                <string>christmas</string>
            </array>
            <key>UIPrerenderedIcon</key>
            <false/>
        </dict>
        <key>christmas_dark</key>
        <dict>
            <key>CFBundleIconFiles</key>
            <array>
                <string>christmas_dark</string>
            </array>
            <key>UIPrerenderedIcon</key>
            <false/>
        </dict>
        <key>halloween</key>
        <dict>
            <key>CFBundleIconFiles</key>
            <array>
                <string>halloween</string>
            </array>
            <key>UIPrerenderedIcon</key>
            <false/>
        </dict>
    </dict>
</dict>
```

### Android Setup

#### 1. Add icon drawables

Place your alternate icon drawables in the appropriate `res/mipmap-*` folders:

```
android/app/src/main/res/
├── mipmap-hdpi/
│   ├── ic_launcher.webp          (default)
│   ├── ic_christmas.webp
│   └── ic_halloween.webp
├── mipmap-xhdpi/
│   └── ...
├── mipmap-xxhdpi/
│   └── ...
└── mipmap-xxxhdpi/
    └── ...
```

#### 2. Declare activity-aliases in AndroidManifest.xml

Add `<activity-alias>` entries **inside** the `<application>` tag. Each alias must:
- Have `android:targetActivity` pointing to your `MainActivity`
- Have a **unique** `android:name` suffix that matches the `iconName` in JS
- Be initially **disabled** (`android:enabled="false"`)

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
      android:name=".MainApplication"
      android:label="@string/app_name"
      android:icon="@mipmap/ic_launcher"
      android:roundIcon="@mipmap/ic_launcher_round"
      android:allowBackup="false"
      android:theme="@style/AppTheme"
      android:supportsRtl="true">

      <activity
        android:name=".MainActivity"
        android:label="@string/app_name"
        android:configChanges="keyboard|keyboardHidden|orientation|screenLayout|screenSize|smallestScreenSize|uiMode"
        android:launchMode="singleTask"
        android:windowSoftInputMode="adjustResize"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
      </activity>

      <!-- Alternate icons (activity-alias) -->
      <activity-alias
        android:name=".christmas"
        android:label="@string/app_name"
        android:icon="@mipmap/ic_christmas"
        android:roundIcon="@mipmap/ic_christmas_round"
        android:targetActivity=".MainActivity"
        android:enabled="false"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
      </activity-alias>

      <activity-alias
        android:name=".halloween"
        android:label="@string/app_name"
        android:icon="@mipmap/ic_halloween"
        android:roundIcon="@mipmap/ic_halloween_round"
        android:targetActivity=".MainActivity"
        android:enabled="false"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
      </activity-alias>

    </application>
</manifest>
```

> **Important:** The suffix after the last `.` in `android:name` (e.g. `christmas`) must match the `iconName` used in your JavaScript code.

---

## Expo Setup

### 1. Install the library

```sh
npx expo install react-native-seasonal-app-icon
```

### 2. Add the config plugin

In your `app.json` or `app.config.js`:

```json
{
  "expo": {
    "plugins": ["react-native-seasonal-app-icon"]
  }
}
```

### 3. Configure alternate icons

Since Expo uses **prebuild** to generate native projects, you need to configure your alternate icons in the native projects after running prebuild:

```sh
npx expo prebuild
```

After prebuild, follow the same native setup steps as the CLI:

- **iOS:** Add alternate icon PNGs to the Xcode project and declare them in `Info.plist` under `CFBundleAlternateIcons` (see [iOS Setup](#ios-setup))
- **Android:** Add icon drawables and declare `<activity-alias>` entries in `AndroidManifest.xml` (see [Android Setup](#android-setup))

### 4. Rebuild

```sh
npx expo run:ios
npx expo run:android
```

> **Note:** Alternate icons require a **development build** — they will not work in Expo Go because Expo Go does not include your custom native icon assets.

---

## Usage

### Quick Start — Seasonal Auto-Switch

The recommended way to use this library. Configure your seasonal icons once, then call `applySeasonalIcon()` — it automatically picks the right icon based on the current date and dark mode setting.

```ts
import {
  seasonalAppIcon,
  SeasonalIcon,
} from 'react-native-seasonal-app-icon';

// 1. Configure seasonal icons (do this once, e.g. in your app entry point)
seasonalAppIcon.configure([
  new SeasonalIcon({
    iconName: 'christmas',
    eventName: 'Christmas',
    startDate: new Date(2025, 11, 20), // Dec 20
    endDate:   new Date(2025, 11, 26), // Dec 26
    darkIconName: 'christmas_dark',    // optional dark variant
  }),
  new SeasonalIcon({
    iconName: 'halloween',
    eventName: 'Halloween',
    startDate: new Date(2025, 9, 25),  // Oct 25
    endDate:   new Date(2025, 9, 31),  // Oct 31
  }),
  new SeasonalIcon({
    iconName: 'blackfriday',
    eventName: 'Black Friday',
    startDate: new Date(2025, 10, 24), // Nov 24
    endDate:   new Date(2025, 10, 30), // Nov 30
  }),
]);

// 2. Apply the correct icon (call on app launch or AppState change)
const result = await seasonalAppIcon.applySeasonalIcon();

if (result.success) {
  console.log('Icon applied:', result.iconName ?? 'default');
} else {
  console.warn('Icon change failed:', result.errorMessage);
}
```

`applySeasonalIcon()` will:
- Check if any configured seasonal icon is active today
- If active, apply it (choosing the dark/light variant based on the system appearance)
- If no icon is active, reset to the default icon

You can also override dark mode detection:

```ts
// Force dark mode icon
await seasonalAppIcon.applySeasonalIcon(true);

// Force light mode icon
await seasonalAppIcon.applySeasonalIcon(false);
```

### Manual Icon Switching

Set or reset the icon manually without date-range logic:

```ts
import { seasonalAppIcon } from 'react-native-seasonal-app-icon';

// Set a specific icon
const result = await seasonalAppIcon.setIcon('christmas');
console.log(result.success); // true

// Reset to default
await seasonalAppIcon.resetToDefaultIcon();

// Check current icon
const current = await seasonalAppIcon.getCurrentIcon();
console.log(current); // 'christmas' or null (default)

// List all available alternate icons in the build
const icons = await seasonalAppIcon.getAvailableIcons();
console.log(icons); // ['christmas', 'christmas_dark', 'halloween', ...]

// Check if alternate icons are supported
const supported = seasonalAppIcon.supportsAlternateIcons();
console.log(supported); // true
```

### Low-Level API

If you don't need the seasonal manager, you can use the standalone functions directly:

```ts
import {
  setIcon,
  getCurrentIcon,
  supportsAlternateIcons,
  getAvailableIcons,
} from 'react-native-seasonal-app-icon';

// Change icon
await setIcon('halloween');

// Reset to default
await setIcon(null);

// Get current icon name (null = default)
const name = await getCurrentIcon();

// Check support
const supported = supportsAlternateIcons();

// List available icons
const icons = await getAvailableIcons();
```

---

## API Reference

### SeasonalAppIconManager

The main manager class. Use the singleton `seasonalAppIcon` or create your own instance.

| Method | Return Type | Description |
|--------|-------------|-------------|
| `configure(icons)` | `void` | Register the list of seasonal icons |
| `applySeasonalIcon(isDarkMode?)` | `Promise<IconChangeResult>` | Auto-apply the correct icon for today's date and appearance |
| `setIcon(iconName)` | `Promise<IconChangeResult>` | Manually set a specific alternate icon |
| `resetToDefaultIcon()` | `Promise<IconChangeResult>` | Reset to the default app icon |
| `getCurrentIcon()` | `Promise<string \| null>` | Get the name of the current alternate icon (`null` = default) |
| `supportsAlternateIcons()` | `boolean` | Whether the platform supports alternate icons |
| `getAvailableIcons()` | `Promise<string[]>` | List all alternate icon names declared in the build |
| `getActiveSeasonalIcon()` | `SeasonalIcon \| null` | Get the seasonal icon active today |
| `getActiveSeasonalIconOn(date)` | `SeasonalIcon \| null` | Get the seasonal icon active on a specific date |
| `icons` | `ReadonlyArray<SeasonalIcon>` | The configured list of seasonal icons |

### SeasonalIcon

Represents a single seasonal icon configuration.

```ts
new SeasonalIcon({
  iconName: string;        // Must match the native icon identifier
  eventName: string;       // Human-readable event name, e.g. "Christmas"
  startDate: Date;         // Icon becomes active from this date (inclusive)
  endDate: Date;           // Icon stops being active after this date (inclusive)
  lightIconName?: string;  // Optional: icon name for light mode
  darkIconName?: string;   // Optional: icon name for dark mode
})
```

| Property / Method | Type | Description |
|-------------------|------|-------------|
| `iconName` | `string` | The icon identifier matching the native config |
| `eventName` | `string` | Human-readable event name |
| `startDate` | `Date` | Start of the active range (inclusive) |
| `endDate` | `Date` | End of the active range (inclusive) |
| `lightIconName` | `string \| undefined` | Light mode icon variant |
| `darkIconName` | `string \| undefined` | Dark mode icon variant |
| `isActive` | `boolean` | Whether the icon is active today |
| `isActiveOn(date)` | `boolean` | Whether the icon would be active on the given date |
| `getIconForBrightness(isDark)` | `string` | Returns the appropriate icon name for the brightness mode |

### IconChangeResult

Result of an icon change operation.

| Property | Type | Description |
|----------|------|-------------|
| `success` | `boolean` | Whether the operation succeeded |
| `iconName` | `string \| undefined` | The icon name that was set (`undefined` when reset to default or on failure) |
| `errorMessage` | `string \| undefined` | Error description when `success` is `false` |

Static factories:

```ts
IconChangeResult.success(iconName?)   // Create a success result
IconChangeResult.failure(message)     // Create a failure result
```

### Standalone Functions

These wrap the native module directly, without date-range or dark-mode logic:

| Function | Return Type | Description |
|----------|-------------|-------------|
| `setIcon(iconName \| null)` | `Promise<SetIconResult>` | Set alternate icon or `null` to reset |
| `getCurrentIcon()` | `Promise<string \| null>` | Get the current alternate icon name |
| `supportsAlternateIcons()` | `boolean` | Check platform support |
| `getAvailableIcons()` | `Promise<string[]>` | List declared alternate icons |

---

## Example App

The repository includes a full example app in the [`example/`](example/) folder. To run it:

```sh
# Install dependencies
yarn install

# iOS
cd example/ios && pod install && cd ../..
yarn example ios

# Android
yarn example android
```

---

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
