export type StrategicAllyLogo = {
  src: string;
  name: string;
  /** Logo asset already prepared for the navy background. */
  whiteSrc?: `/home_index/aliados-estrategicos/blanco/${string}`;
  needsWhiteAsset?: true;
  /** Aspect ratio and percentage placement of the source image within its visible alpha bounds. */
  crop: readonly [aspectRatio: number, imageWidth: number, left: number, top: number];
};

export const strategicAllyLogoSize = {
  width: 230,
  height: 130,
} as const;

/** @deprecated Use strategicAllyLogoSize */
export const strategicAlliesLevel1Size = strategicAllyLogoSize;

/** Aliados estratégicos nivel 1 — public/home_index/aliados-estrategicos/uno/ */
export const strategicAlliesLevel1: readonly StrategicAllyLogo[] = [
  { src: "/home_index/aliados-estrategicos/uno/AHACI.png", name: "AHACI", crop: [3.465, 154.36, -27.52, -102.33] },
  { src: "/home_index/aliados-estrategicos/uno/AHER.png", name: "AHER", crop: [2.267, 169.12, -34.56, -60] },
  { src: "/home_index/aliados-estrategicos/uno/AHPEE.png", name: "AHPEE", crop: [1.89, 103.14, -1.79, 0] },
  { src: "/home_index/aliados-estrategicos/uno/AHM.png", name: "AHM", crop: [3.949, 149.35, -24.68, -117.95] },
  { src: "/home_index/aliados-estrategicos/uno/andi.png", name: "ANDI", crop: [1.712, 167.88, -34.31, -31.25] },
  { src: "/home_index/aliados-estrategicos/uno/ashda.png", name: "ASHDA", crop: [1.063, 343.28, -120.9, -52.38], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/uno/BID.png", name: "BID", crop: [2.577, 171.64, -35.82, -75] },
  { src: "/home_index/aliados-estrategicos/uno/Canaturh.png", name: "CANATURH", crop: [2.727, 153.33, -26.67, -67.27], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/uno/Chico.png", name: "Chico", crop: [1.779, 190.08, -36.36, -41.18] },
  { src: "/home_index/aliados-estrategicos/uno/cohep.png", name: "COHEP", crop: [1.4, 172.93, -36.09, -17.89], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/uno/fenagh.png", name: "FENAGH", crop: [3.064, 159.72, -30.56, -87.23] },
  { src: "/home_index/aliados-estrategicos/uno/Gobierno.png", name: "Gobierno de Honduras", crop: [1.256, 203.54, -51.33, -22.22] },
  { src: "/home_index/aliados-estrategicos/uno/Meta.png", name: "Meta", crop: [4.636, 225.49, -62.75, -245.45] },
  { src: "/home_index/aliados-estrategicos/uno/UE.png", name: "Unión Europea", crop: [1.19, 244.68, -72.34, -31.65], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/uno/Waipa.png", name: "WAIPA", crop: [2.382, 141.98, -20.99, -45.59], needsWhiteAsset: true },
];

/** Aliados estratégicos nivel 2 — public/home_index/aliados-estrategicos/dos/ */
export const strategicAlliesLevel2: readonly StrategicAllyLogo[] = [
  { src: "/home_index/aliados-estrategicos/dos/ahk.png", name: "AHK", crop: [4.833, 132.18, -16.09, -127.78], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/Abu%20Dhabi.png", name: "Abu Dhabi", crop: [1.2, 225.49, -62.75, -25.88], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/CCBHA.png", name: "CCBHA", crop: [2.258, 164.29, -32.14, -54.84], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/ccic.png", name: "CCIC", crop: [1.919, 161.97, -30.99, -37.84] },
  { src: "/home_index/aliados-estrategicos/dos/cooperacion.png", name: "Cooperación Alemana", crop: [0.933, 273.81, -86.9, -22.22] },
  { src: "/home_index/aliados-estrategicos/dos/desarrollo-economico.png", name: "Desarrollo Económico", crop: [1.18, 219.05, -60, -22.47] },
  { src: "/home_index/aliados-estrategicos/dos/fedecamara.png", name: "Fedecámaras", crop: [1.362, 244.68, -72.34, -44.93], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/investmadrid.png", name: "Invest Madrid", crop: [2.066, 182.54, -41.27, -54.1], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/municipalidad-choloma.png", name: "Municipalidad de Choloma", crop: [0.981, 225.49, -62.75, -12.5] },
  { src: "/home_index/aliados-estrategicos/dos/pro-dominicana.png", name: "Pro Dominicana", crop: [2.625, 136.9, -18.45, -53.13] },
  { src: "/home_index/aliados-estrategicos/dos/procolombia.png", name: "ProColombia", crop: [5.618, 120.42, -9.42, -138.24] },
  { src: "/home_index/aliados-estrategicos/dos/SPS_Municipalidad.png", name: "Municipalidad SPS", crop: [0.941, 359.38, -129.69, -45.59], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/swiss-contact.png", name: "Swiss Contact", crop: [3.929, 139.39, -19.39, -104.76] },
  { src: "/home_index/aliados-estrategicos/dos/uae.png", name: "UAE", crop: [0.963, 294.87, -98.72, -29.63], needsWhiteAsset: true },
  { src: "/home_index/aliados-estrategicos/dos/valle-de-sula.png", name: "Valle de Sula", crop: [1.286, 182.54, -41.27, -16.33] },
];
