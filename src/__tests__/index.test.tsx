import {
  setIcon,
  getCurrentIcon,
  supportsAlternateIcons,
  getAvailableIcons,
  SeasonalIcon,
  IconChangeResult,
  seasonalAppIcon,
  SeasonalAppIconManager,
} from '../index';

// ── Mock native module ────────────────────────────────────────────────────────

jest.mock('../NativeSeasonalAppIcon', () => ({
  __esModule: true,
  default: {
    setIcon: jest.fn(),
    getCurrentIcon: jest.fn(),
    supportsAlternateIcons: jest.fn(),
    getAvailableIcons: jest.fn(),
  },
}));

const mockNative = require('../NativeSeasonalAppIcon').default as {
  setIcon: jest.Mock;
  getCurrentIcon: jest.Mock;
  supportsAlternateIcons: jest.Mock;
  getAvailableIcons: jest.Mock;
};

beforeEach(() => jest.clearAllMocks());

// ── SeasonalIcon model ────────────────────────────────────────────────────────

describe('SeasonalIcon', () => {
  const yesterday = new Date(Date.now() - 86_400_000);
  const tomorrow = new Date(Date.now() + 86_400_000);
  const past = new Date(2000, 0, 1);
  const pastEnd = new Date(2000, 0, 10);

  test('isActive is true when today is within the date range', () => {
    const icon = new SeasonalIcon({
      iconName: 'christmas',
      eventName: 'Christmas',
      startDate: yesterday,
      endDate: tomorrow,
    });
    expect(icon.isActive).toBe(true);
  });

  test('isActive is false when today is outside the date range', () => {
    const icon = new SeasonalIcon({
      iconName: 'christmas',
      eventName: 'Christmas',
      startDate: past,
      endDate: pastEnd,
    });
    expect(icon.isActive).toBe(false);
  });

  test('isActiveOn returns true for a date within range', () => {
    const icon = new SeasonalIcon({
      iconName: 'halloween',
      eventName: 'Halloween',
      startDate: new Date(2024, 9, 25),
      endDate: new Date(2024, 9, 31),
    });
    expect(icon.isActiveOn(new Date(2024, 9, 28))).toBe(true);
    expect(icon.isActiveOn(new Date(2024, 9, 25))).toBe(true); // inclusive start
    expect(icon.isActiveOn(new Date(2024, 9, 31))).toBe(true); // inclusive end
    expect(icon.isActiveOn(new Date(2024, 10, 1))).toBe(false);
  });

  test('getIconForBrightness returns darkIconName in dark mode', () => {
    const icon = new SeasonalIcon({
      iconName: 'christmas',
      eventName: 'Christmas',
      startDate: yesterday,
      endDate: tomorrow,
      darkIconName: 'christmas_dark',
      lightIconName: 'christmas_light',
    });
    expect(icon.getIconForBrightness(true)).toBe('christmas_dark');
    expect(icon.getIconForBrightness(false)).toBe('christmas_light');
  });

  test('getIconForBrightness falls back to iconName when variants missing', () => {
    const icon = new SeasonalIcon({
      iconName: 'halloween',
      eventName: 'Halloween',
      startDate: yesterday,
      endDate: tomorrow,
    });
    expect(icon.getIconForBrightness(true)).toBe('halloween');
    expect(icon.getIconForBrightness(false)).toBe('halloween');
  });
});

// ── IconChangeResult model ────────────────────────────────────────────────────

describe('IconChangeResult', () => {
  test('success factory', () => {
    const r = IconChangeResult.success('christmas');
    expect(r.success).toBe(true);
    expect(r.iconName).toBe('christmas');
    expect(r.errorMessage).toBeUndefined();
  });

  test('failure factory', () => {
    const r = IconChangeResult.failure('Not supported');
    expect(r.success).toBe(false);
    expect(r.iconName).toBeUndefined();
    expect(r.errorMessage).toBe('Not supported');
  });

  test('fromNativeResult maps success', () => {
    const r = IconChangeResult.fromNativeResult({
      success: true,
      iconName: 'halloween',
    });
    expect(r.success).toBe(true);
    expect(r.iconName).toBe('halloween');
  });

  test('fromNativeResult maps failure', () => {
    const r = IconChangeResult.fromNativeResult({
      success: false,
      error: 'boom',
    });
    expect(r.success).toBe(false);
    expect(r.errorMessage).toBe('boom');
  });
});

// ── SeasonalAppIconManager ────────────────────────────────────────────────────

describe('SeasonalAppIconManager', () => {
  const yesterday = new Date(Date.now() - 86_400_000);
  const tomorrow = new Date(Date.now() + 86_400_000);
  const past = new Date(2000, 0, 1);
  const pastEnd = new Date(2000, 0, 10);

  const christmasIcon = new SeasonalIcon({
    iconName: 'christmas',
    eventName: 'Christmas',
    startDate: yesterday,
    endDate: tomorrow,
    darkIconName: 'christmas_dark',
  });

  const pastIcon = new SeasonalIcon({
    iconName: 'halloween',
    eventName: 'Halloween',
    startDate: past,
    endDate: pastEnd,
  });

  let manager: SeasonalAppIconManager;

  beforeEach(() => {
    manager = new SeasonalAppIconManager();
  });

  test('configure stores icons', () => {
    manager.configure([christmasIcon, pastIcon]);
    expect(manager.icons).toHaveLength(2);
  });

  test('getActiveSeasonalIcon returns active icon', () => {
    manager.configure([pastIcon, christmasIcon]);
    expect(manager.getActiveSeasonalIcon()).toBe(christmasIcon);
  });

  test('getActiveSeasonalIcon returns null when none active', () => {
    manager.configure([pastIcon]);
    expect(manager.getActiveSeasonalIcon()).toBeNull();
  });

  test('applySeasonalIcon applies active icon', async () => {
    mockNative.setIcon.mockResolvedValue({
      success: true,
      iconName: 'christmas_dark',
    });
    manager.configure([christmasIcon]);
    const result = await manager.applySeasonalIcon(true /* isDarkMode */);
    expect(mockNative.setIcon).toHaveBeenCalledWith('christmas_dark');
    expect(result.success).toBe(true);
  });

  test('applySeasonalIcon resets to default when no active icon', async () => {
    mockNative.setIcon.mockResolvedValue({ success: true });
    manager.configure([pastIcon]);
    await manager.applySeasonalIcon();
    expect(mockNative.setIcon).toHaveBeenCalledWith(null);
  });

  test('setIcon delegates to native', async () => {
    mockNative.setIcon.mockResolvedValue({
      success: true,
      iconName: 'halloween',
    });
    const result = await manager.setIcon('halloween');
    expect(mockNative.setIcon).toHaveBeenCalledWith('halloween');
    expect(result.iconName).toBe('halloween');
  });

  test('resetToDefaultIcon calls native with null', async () => {
    mockNative.setIcon.mockResolvedValue({ success: true });
    await manager.resetToDefaultIcon();
    expect(mockNative.setIcon).toHaveBeenCalledWith(null);
  });

  test('getCurrentIcon delegates to native', async () => {
    mockNative.getCurrentIcon.mockResolvedValue('christmas');
    expect(await manager.getCurrentIcon()).toBe('christmas');
  });

  test('supportsAlternateIcons delegates to native', () => {
    mockNative.supportsAlternateIcons.mockReturnValue(true);
    expect(manager.supportsAlternateIcons()).toBe(true);
  });

  test('getAvailableIcons delegates to native', async () => {
    mockNative.getAvailableIcons.mockResolvedValue(['christmas', 'halloween']);
    expect(await manager.getAvailableIcons()).toEqual([
      'christmas',
      'halloween',
    ]);
  });
});

// ── Low-level exports ─────────────────────────────────────────────────────────

describe('low-level exports', () => {
  test('setIcon', async () => {
    mockNative.setIcon.mockResolvedValue({
      success: true,
      iconName: 'christmas',
    });
    const result = await setIcon('christmas');
    expect(mockNative.setIcon).toHaveBeenCalledWith('christmas');
    expect(result).toEqual({ success: true, iconName: 'christmas' });
  });

  test('setIcon(null)', async () => {
    mockNative.setIcon.mockResolvedValue({ success: true });
    await setIcon(null);
    expect(mockNative.setIcon).toHaveBeenCalledWith(null);
  });

  test('getCurrentIcon', async () => {
    mockNative.getCurrentIcon.mockResolvedValue('halloween');
    expect(await getCurrentIcon()).toBe('halloween');
  });

  test('supportsAlternateIcons', () => {
    mockNative.supportsAlternateIcons.mockReturnValue(false);
    expect(supportsAlternateIcons()).toBe(false);
  });

  test('getAvailableIcons', async () => {
    mockNative.getAvailableIcons.mockResolvedValue(['christmas', 'halloween']);
    expect(await getAvailableIcons()).toEqual(['christmas', 'halloween']);
  });
});

// ── singleton ─────────────────────────────────────────────────────────────────

test('seasonalAppIcon singleton is a SeasonalAppIconManager', () => {
  expect(seasonalAppIcon).toBeInstanceOf(SeasonalAppIconManager);
});
