import { BUILTIN_THEMES } from './themes.js';

const CUSTOM_THEMES_KEY = 'novincode:custom-themes:v1';

export function loadCustomThemes() {
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomThemes(themes) {
  try {
    localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(themes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createCustomThemeDraft(baseThemeId = 'novin-beige', customThemes = []) {
  const base =
    customThemes.find((t) => t.id === baseThemeId) ||
    BUILTIN_THEMES[baseThemeId] ||
    BUILTIN_THEMES['novin-beige'];
  const id = `custom-${Date.now().toString(36)}`;
  return {
    id,
    name: `${base.name} Personalizado`,
    isLight: Boolean(base.isLight),
    isCustom: true,
    colors: { ...base.colors }
  };
}
