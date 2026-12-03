/**
 * Architectural Ledger — CNI institutional palette
 *
 * PRIMARY (mantener):
 * #252A58  button navy   — botones, CTAs, ancla principal
 * #24436B  navy          — zonas oscuras, autoridad
 *
 * VERDES INSTITUCIONALES:
 * #29AB85  green sea      — acento principal en hero y títulos
 * #0E7A7C  green deep     — estructura, profundidad, tarjetas
 * #35A963  green mid      — líneas, badges, dots, métricas
 * #8DC046  green lime     — acentos claros, hovers, gradientes
 *
 * NEUTROS:
 * #B6C2D3  mist           — bordes, líneas suaves
 * #00ADEE  sky            — acento puntual en oscuro (secundario)
 */

export const architecturalLedger = {
  colors: {
    buttonNavy: "#252A58",
    navy: "#24436B",
    greenSea: "#29AB85",
    greenDeep: "#0E7A7C",
    greenMid: "#35A963",
    greenLime: "#8DC046",
    mist: "#B6C2D3",
    sky: "#00ADEE",

    surface: "#f8f9ff",
    surfaceContainerLowest: "#ffffff",
    surfaceContainerLow: "#eff4ff",
    surfaceContainer: "#e5eeff",
    onSurface: "#252A58",
    onSurfaceVariant: "#0E7A7C",
    onBackground: "#252A58",
    background: "#f8f9ff",

    primary: "#252A58",
    onPrimary: "#ffffff",
    primaryContainer: "#24436B",
    onPrimaryContainer: "#B6C2D3",

    outline: "#B6C2D3",
    outlineVariant: "#dce9ff",

    error: "#ba1a1a",
    onError: "#ffffff",
    errorContainer: "#ffdad6",
    onErrorContainer: "#93000a",
  },

  gradients: {
    accentLine: "linear-gradient(90deg, #0E7A7C 0%, #29AB85 50%, #8DC046 100%)",
    navy: "linear-gradient(135deg, #252A58 0%, #24436B 100%)",
    institutional: "linear-gradient(135deg, #0E7A7C 0%, #252A58 55%, #24436B 100%)",
    hero: "linear-gradient(120deg, #29AB85 0%, #0E7A7C 38%, #252A58 72%, #24436B 100%)",
    surface: "linear-gradient(180deg, #f8f9ff 0%, #e5eeff 100%)",
  },

  spacing: {
    base: 4,
    unit: 8,
    xs: 8,
    sm: 16,
    md: 24,
    lg: 40,
    xl: 64,
    gutter: 24,
    containerMax: 1440,
    marginDesktop: 48,
    marginTablet: 32,
    marginMobile: 20,
  },

  radius: {
    sm: "0.25rem",
    DEFAULT: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    full: "9999px",
  },

  shadow: {
    ambient: "0 10px 30px rgba(37, 42, 88, 0.1)",
    cardHover: "0 10px 30px rgba(37, 42, 88, 0.1)",
  },

  typography: {
    display: "var(--font-aptos), system-ui, sans-serif",
    body: "var(--font-montserrat), system-ui, sans-serif",
  },
} as const;

export const ledgerChartStops = {
  buttonNavy: "#252A58",
  navy: "#24436B",
  greenDeep: "#0E7A7C",
  greenSea: "#29AB85",
  greenMid: "#35A963",
  greenLime: "#8DC046",
  mist: "#B6C2D3",
  sky: "#00ADEE",
  /** Colores con contraste sobre fondo azul oscuro (#252A58) — sin navy en barras/líneas */
  onDark: {
    sea: "#29AB85",
    sky: "#00ADEE",
    lime: "#8DC046",
    mid: "#35A963",
    mist: "#B6C2D3",
    light: "#E8F5FF",
  },
} as const;

export function ledgerChartPalette() {
  const c = ledgerChartStops;
  const d = c.onDark;
  return {
    clima: {
      labels: ["2022", "2023", "2024"],
      datasets: [
        { label: "Panamá", data: [35, 27, 39], color: d.light, backgroundColor: "rgba(232, 245, 255, 0.88)" },
        { label: "Guatemala", data: [36, 37, 44], color: d.mid, backgroundColor: "rgba(53, 169, 99, 0.88)" },
        { label: "El Salvador", data: [44, 44, 50], color: d.mist, backgroundColor: "rgba(182, 194, 211, 0.92)" },
        { label: "Costa Rica", data: [45, 45, 51], color: d.sea, backgroundColor: "rgba(41, 171, 133, 0.88)" },
        { label: "Nicaragua", data: [18, 26, 53], color: d.sky, backgroundColor: "rgba(0, 173, 238, 0.88)" },
        { label: "Honduras", data: [47, 47, 60], color: d.lime, backgroundColor: "rgba(141, 192, 70, 0.92)" },
      ],
    },
  };
}
