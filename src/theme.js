// Mobile-only overrides of the shared tokens (the web app keeps @shared/theme).
// Source: the Figma "Mobile" page.
import { C as shared } from '@shared/theme';
export * from '@shared/theme';

export const C = {
  ...shared,
  rose:          '#904848',   // primary buttons
  primary:       '#5E648D',   // periwinkle, replaces the old blue
  roseDark:      '#904848',
  coral:         '#904848',
  roseLight:     '#ECECF5',   // selected / subtle fills
  plum:          '#6E5266',   // active states, avatars
  pinkTint:      '#D29C9C3D',
  text:          '#2B2528',
  muted:         '#71656B',
  mutedLight:    '#71656B',
  border:        '#E2E2E2',
  sage:          '#54744F',
  peach:         '#8A6126',
  lavender:      '#5E648D',   // secondary actions
  lavenderLight: '#ECECF5',
  // color-warning, defined in index.css. Background only, with C.text on top.
  // It is a CSS variable, so don't append a hex alpha to it.
  warning:       'var(--color-warning)',
};

// Cards are outlined, not shadowed.
export const CARD_SHADOW    = '0 0 0 1px #E2E2E2';
export const CARD_SHADOW_SM = CARD_SHADOW;
