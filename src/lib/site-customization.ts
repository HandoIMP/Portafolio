export const VISUAL_SECTIONS = [
  'team',
  'services',
  'footer-cta',
  'blog',
  'promo',
] as const;

export const VISUAL_ELEMENTS = ['button', 'card', 'heading', 'background'] as const;

export type VisualSection = (typeof VISUAL_SECTIONS)[number];
export type VisualElement = (typeof VISUAL_ELEMENTS)[number];

export interface VisualControl {
  color: string;
  opacity: number;
  noise: number;
}

export type VisualSettings = Partial<Record<VisualElement, VisualControl>>;

export function getVisualSettings(settings: Record<string, string>, section: VisualSection): VisualSettings {
  try {
    const parsed: unknown = JSON.parse(settings[`visual:${section}`] || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const result: VisualSettings = {};
    for (const element of VISUAL_ELEMENTS) {
      const value = (parsed as Record<string, unknown>)[element];
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const control = value as Record<string, unknown>;
      if (typeof control.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(control.color)) continue;
      if (typeof control.opacity !== 'number' || !Number.isFinite(control.opacity)) continue;
      if (typeof control.noise !== 'number' || !Number.isFinite(control.noise)) continue;
      result[element] = {
        color: control.color,
        opacity: Math.max(0, Math.min(100, control.opacity)),
        noise: Math.max(0, Math.min(100, control.noise)),
      };
    }
    return result;
  } catch {
    return {};
  }
}

export function getVisualStyle(
  settings: Record<string, string>,
  section: VisualSection,
  element: VisualElement
): string | undefined {
  const control = getVisualSettings(settings, section)[element];
  if (!control) return undefined;
  return `--cms-color:${control.color};--cms-opacity:${control.opacity}%;--cms-noise:${control.noise}%`;
}

export const CURSOR_STICKER_IMAGES = [
  '/assets-general/stickers/sector1.svg',
  '/assets-general/stickers/sector2.svg',
  '/assets-general/stickers/sector3.svg',
  '/assets-general/stickers/sector4.svg',
  '/assets-general/stickers/sector5.svg',
  '/assets-general/stickers/sector6.svg',
];

export const DEFAULT_CURSOR_IMAGES = CURSOR_STICKER_IMAGES;

export function getCursorImages(settings: Record<string, string>, key: 'hero_cursor_images' | 'cta_cursor_images') {
  try {
    const parsed: unknown = JSON.parse(settings[key] || '');
    if (!Array.isArray(parsed)) return DEFAULT_CURSOR_IMAGES;
    const urls = parsed.filter(
      (value): value is string =>
        typeof value === 'string' &&
        (value.startsWith('/assets-general/') || value.startsWith('/api/media/cursor-trails/'))
    );
    return urls.slice(0, 30);
  } catch {
    return DEFAULT_CURSOR_IMAGES;
  }
}

export function parseVisualSettings(value: unknown): VisualSettings | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const settings: VisualSettings = {};

  for (const [key, raw] of Object.entries(input)) {
    if (!VISUAL_ELEMENTS.includes(key as VisualElement)) return null;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const control = raw as Record<string, unknown>;
    if (
      typeof control.color !== 'string' ||
      !/^#[0-9a-f]{6}$/i.test(control.color) ||
      typeof control.opacity !== 'number' ||
      !Number.isInteger(control.opacity) ||
      control.opacity < 0 ||
      control.opacity > 100 ||
      typeof control.noise !== 'number' ||
      !Number.isInteger(control.noise) ||
      control.noise < 0 ||
      control.noise > 100
    ) {
      return null;
    }
    settings[key as VisualElement] = {
      color: control.color.toUpperCase(),
      opacity: control.opacity,
      noise: control.noise,
    };
  }
  return settings;
}
