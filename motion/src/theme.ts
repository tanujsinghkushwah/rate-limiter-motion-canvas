import {
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
} from '@motion-canvas/core';

/**
 * Shared visual theme for the Backend Engineering explainer series.
 * Uses a dark slate background, a 5-color semantic palette, a single sans-serif
 * font family, and standard durations/easings for motion consistency.
 */
export const THEME = {
  colors: {
    bg: '#0B1020',
    surface: '#131B2E',
    surfaceElevated: '#1A2540',
    border: '#2A395E',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    primary: '#38BDF8', // Sky cyan: clients, requests, neutral highlights
    accent: '#818CF8', // Indigo: rate limiter, tokens
    success: '#34D399', // Emerald: 200 OK, healthy server
    warning: '#FBBF24', // Amber: elevated CPU / warning
    danger: '#F87171', // Coral red: 429 rejection, overload
  },
  font: "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontSize: {
    hero: 72,
    title: 52,
    subtitle: 30,
    label: 28,
    body: 24,
    badge: 22,
    small: 18,
  },
  radius: {
    card: 20,
    pill: 999,
    token: 10,
  },
  durations: {
    fast: 0.35 as number,
    normal: 0.6 as number,
    slow: 0.9 as number,
    packet: 0.65 as number,
  },
  easing: {
    inOut: easeInOutCubic,
    out: easeOutCubic,
    in: easeInCubic,
    pop: easeOutBack,
  },
} as const;
