import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import {
  IconChangeResult,
  SeasonalIcon,
  seasonalAppIcon,
} from 'react-native-seasonal-app-icon';

// ── Configure seasonal icons once (do this in your app entry point) ───────────
seasonalAppIcon.configure([
  new SeasonalIcon({
    iconName: 'christmas',
    eventName: 'Christmas',
    startDate: new Date(new Date().getFullYear(), 11, 20), // Dec 20
    endDate: new Date(new Date().getFullYear(), 11, 26), // Dec 26
    darkIconName: 'christmas_dark',
  }),
  new SeasonalIcon({
    iconName: 'halloween',
    eventName: 'Halloween',
    startDate: new Date(new Date().getFullYear(), 9, 25), // Oct 25
    endDate: new Date(new Date().getFullYear(), 9, 31), // Oct 31
  }),
  new SeasonalIcon({
    iconName: 'blackfriday',
    eventName: 'Black Friday',
    startDate: new Date(new Date().getFullYear(), 10, 24), // Nov 24
    endDate: new Date(new Date().getFullYear(), 10, 30), // Nov 30
  }),
]);

/**
 * Root application screen demonstrating seasonal icon switching.
 * Renders controls to apply, change, and reset the app icon.
 *
 * @returns A ScrollView with icon management UI.
 */
export default function App() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [supported] = useState<boolean>(() =>
    seasonalAppIcon.supportsAlternateIcons()
  );
  const [currentIcon, setCurrentIcon] = useState<string | null>(null);
  const [availableIcons, setAvailableIcons] = useState<string[]>([]);
  const [activeEvent, setActiveEvent] = useState<SeasonalIcon | null>(null);
  const [result, setResult] = useState<IconChangeResult | null>(null);
  const [loading, setLoading] = useState(false);

  /**
   * Fetches and refreshes the current icon, available icons, and active
   * seasonal event from the native module.
   *
   * @returns A promise that resolves when all state has been updated.
   */
  const refresh = useCallback(async () => {
    const [icon, icons] = await Promise.all([
      seasonalAppIcon.getCurrentIcon(),
      seasonalAppIcon.getAvailableIcons(),
    ]);
    setCurrentIcon(icon);
    setAvailableIcons(icons);
    setActiveEvent(seasonalAppIcon.getActiveSeasonalIcon());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /**
   * Applies the automatic seasonal icon for the current date and
   * colour-scheme, then refreshes displayed state.
   *
   * @returns A promise that resolves when the icon change is complete.
   */
  const handleApplySeasonal = async () => {
    setLoading(true);
    const res = await seasonalAppIcon.applySeasonalIcon(isDark);
    setResult(res);
    await refresh();
    setLoading(false);
  };

  /**
   * Sets the app icon to the given name and refreshes displayed state.
   *
   * @param iconName - The alternate icon identifier to activate.
   * @returns A promise that resolves when the icon change is complete.
   */
  const handleSetIcon = async (iconName: string) => {
    setLoading(true);
    const res = await seasonalAppIcon.setIcon(iconName);
    setResult(res);
    await refresh();
    setLoading(false);
  };

  /**
   * Resets the app icon to the default launcher icon and refreshes state.
   *
   * @returns A promise that resolves when the reset is complete.
   */
  const handleReset = async () => {
    setLoading(true);
    const res = await seasonalAppIcon.resetToDefaultIcon();
    setResult(res);
    await refresh();
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Seasonal App Icon</Text>

      {/* Status row */}
      <View style={styles.card}>
        <Row
          label="Alternate icons supported"
          value={supported ? 'Yes ✅' : 'No ❌'}
        />
        <Row label="Dark mode" value={isDark ? 'Yes 🌙' : 'No ☀️'} />
        <Row label="Current icon" value={currentIcon ?? '(default)'} />
        <Row
          label="Active seasonal event"
          value={activeEvent ? `${activeEvent.eventName} 🎉` : 'None'}
        />
      </View>

      {/* Apply seasonal */}
      <Text style={styles.section}>Smart apply</Text>
      <Button
        title="Apply seasonal icon (auto date + dark mode)"
        onPress={handleApplySeasonal}
        disabled={!supported}
      />

      {/* Configured seasons */}
      <Text style={styles.section}>Configured seasons</Text>
      {seasonalAppIcon.icons.map((icon) => (
        <View key={icon.iconName} style={styles.seasonRow}>
          <Text style={styles.seasonName}>
            {icon.eventName}
            {icon.isActive ? '  🟢 active' : ''}
          </Text>
          <Text style={styles.seasonDate}>
            {icon.startDate.toLocaleDateString()} –{' '}
            {icon.endDate.toLocaleDateString()}
          </Text>
        </View>
      ))}

      {/* Available icons in the build */}
      <Text style={styles.section}>Available icons in build</Text>
      {availableIcons.length === 0 ? (
        <Text style={styles.hint}>
          No alternate icons found in this build.{'\n'}Declare activity-aliases
          (Android) or CFBundleAlternateIcons (iOS).
        </Text>
      ) : (
        availableIcons.map((name) => (
          <Button
            key={name}
            title={`Set icon: ${name}`}
            onPress={() => handleSetIcon(name)}
            disabled={!supported}
          />
        ))
      )}

      {/* Reset */}
      <Text style={styles.section}>Reset</Text>
      <Button
        title="Reset to default icon"
        onPress={handleReset}
        disabled={!supported}
      />

      {loading && <ActivityIndicator style={styles.loader} />}

      {result && (
        <Text
          style={[
            styles.status,
            result.success ? styles.success : styles.error,
          ]}
        >
          {result.toString()}
        </Text>
      )}
    </ScrollView>
  );
}

/**
 * Renders a horizontal label/value row inside a card.
 *
 * @param label - The descriptive left-hand label text.
 * @param value - The right-hand value text to display.
 * @returns A View containing styled label and value Text elements.
 */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  section: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  card: {
    borderRadius: 10,
    backgroundColor: '#f2f2f7',
    padding: 12,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rowLabel: { fontSize: 14, color: '#555' },
  rowValue: { fontSize: 14, fontWeight: '600' },
  seasonRow: {
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  seasonName: { fontSize: 15, fontWeight: '600' },
  seasonDate: { fontSize: 12, color: '#888' },
  hint: { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 20 },
  loader: { marginTop: 8, alignSelf: 'center' },
  status: { fontSize: 13, marginTop: 8, textAlign: 'center' },
  success: { color: 'green' },
  error: { color: 'red' },
});
