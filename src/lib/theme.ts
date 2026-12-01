/**
 * Shared color palette for WebGL / Three.js scenes so every 3D canvas matches
 * the CSS variables in src/index.css.
 */
export const THEME = {
  bg: "#101216",
  shaftBg: "#191b20",
  foreground: "#f5f4f0",
  muted: "#b7bbc3",
  primary: "#a1a6b0",
  primarySoft: "#d9dce2",
  accentGlow: "#b7bbc3",
  secondary: "#797e89",
  keyLight: "#e4e6eb",
  clouds: {
    front: "#d3d5db",
    mid: "#b7bbc3",
    side: "#969ba5",
    deep: "#797e89",
  },
  footerGround: "#a1a6b0",
} as const;
