import type { Locale } from "@/src/i18n/config";

export type HomeCopy = {
  hero: {
    badge: string;
    titleLine1: string;
    titleGrow: string;
    titleLine2: string;
    subtitle: string;
    ctaExplore: string;
    ctaGrow: string;
    ctaProject: string;
    imageAlt: string;
    imageCaption: string;
  };
  bento: {
    port: { title: string; text: string };
    talent: { title: string; text: string; rank: string };
    export: { label: string; value: string; hint: string };
    maquila: { label: string; value: string; hint: string };
  };
  enlacesRapidos: {
    sectionEyebrow: string;
    sectionTitle: string;
    guia: string;
    memoria: string;
    portal: string;
    estudios: string;
    empty: string;
    error: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    ctaFeatured: string;
    empty: string;
    error: string;
  };
  facilidadesMigratorias: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    logoAlt: string;
  };
  postulacion: {
    eyebrow: string;
    title: string;
    description: string;
    bullets: [string, string, string];
    labels: { name: string; company: string; email: string; sector: string; summary: string };
    sectors: [string, string, string, string, string, string, string];
    submit: string;
    fullForm: string;
  };
  porque: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    prev: string;
    next: string;
    cards: ReadonlyArray<{
      title: string;
      value: string;
      label: string;
      text: string;
      /** Tarjeta del carrusel del home (solo cifras ya presentes en `text`). */
      kicker: string;
      summary: string;
      tag: string;
      chips?: ReadonlyArray<{ value: string; label: string }>;
      footer: ReadonlyArray<{ value: string; label: string; accent?: boolean }>;
    }>;
  };
  graficos: {
    title: string;
    ied: { label: string; value: string; desc: string };
    negocios: { label: string; value: string; desc: string };
    pib: { label: string; value: string; desc: string };
  };
  clima: {
    eyebrow: string;
    title: string;
    description: string;
    orientative: string;
    iedTitle: string;
    iedHint: string;
    factorsTitle: string;
    factorsHint: string;
    factors: ReadonlyArray<{ name: string; hint: string }>;
  };
  figures: {
    heading: string;
    cards: ReadonlyArray<{ value: string; label: string; backText: string }>;
  };
  mapaTerritorial: {
    titleLine1: string;
    titleLine2: string;
    description: string;
    cortesTitle: string;
    cortesSubtitle: string;
    stats: { projects: string; fdi: string; growth: string };
    mapAlt: string;
  };
  sectores: {
    title: string;
    description: string;
    cta: string;
    teasers: ReadonlyArray<{ name: string; tagline: string }>;
    more: string;
  };
  mapaGeo: {
    cluster: string;
    energy: string;
    fm: string;
    cortes: string;
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    mapAlt: string;
  };
  aliados: { eyebrow: string; title: string; description: string; items: ReadonlyArray<{ name: string; role: string }> };
  prensa: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    readMore: string;
    empty: string;
    error: string;
  };
  newsletter: { title: string; description: string; placeholder: string; button: string };
  actionCards?: {
    investTitle: string;
    investDesc: string;
    growTitle: string;
    growDesc: string;
    moreInfo: string;
  };
  postulacionExtra?: {
    advisoryTitle: string;
    advisoryDesc: string;
    ctaProject: string;
  };
  partnership: {
    titleStart: string;
    titleAccent: string;
    titleEnd: string;
    cta: string;
    pillars: readonly [string, string, string, string, string, string, string];
  };
  investmentClimate: {
    eyebrow: string;
    title: string;
    description: string;
    sourcesBadge: string;
    sourceLabel: string;
    indicators: ReadonlyArray<{
      id: "business" | "fdi" | "english";
      title: string;
      value: string;
      description: string;
      source: string;
      badge: string;
      subtitle: string;
      /** Textos del panel visual de cada tarjeta. */
      panel: Record<string, string>;
    }>;
  };
};

// Dato oficial CNI/BCH, corte I sem. 2026
const ACCUMULATED_FDI_USD_MILLIONS = 5688;
const formattedAccumulatedFdi = new Intl.NumberFormat("es-HN").format(ACCUMULATED_FDI_USD_MILLIONS);

// Pendiente de confirmación del PO sobre su ubicación en Clima de Inversión.
export const gdpGrowthProjection = {
  es: {
    title: "Proyección de crecimiento económico",
    value: "3.0 – 4.0%",
    description: "Crecimiento del PIB real de Honduras 2026–2027",
    source: "BCH",
  },
  en: {
    title: "Economic growth projection",
    value: "3.0 – 4.0%",
    description: "Real GDP growth in Honduras 2026–2027",
    source: "BCH",
  },
} satisfies Record<Locale, { title: string; value: string; description: string; source: string }>;

export const homeCopy: Record<Locale, HomeCopy> = {
  es: {
    hero: {
      badge: "Destino Global de Inversión",
      titleLine1: "HONDURAS: UN PAÍS PARA",
      titleGrow: "INVERTIR, CRECER Y VIVIR",
      titleLine2: "",
      subtitle:
        "Facilitamos su entrada al mercado de mayor crecimiento en Centroamérica con transparencia, seguridad jurídica y talento excepcional.",
      ctaExplore: "Invertir",
      ctaGrow: "Crecer",
      ctaProject: "Postular proyecto",
      imageAlt: "Costa hondureña al atardecer — panorama de inversión y desarrollo.",
      imageCaption: "Perspectiva de inversión",
    },
    bento: {
      port: {
        title: "Eficiencia Portuaria Estratégica",
        text: "Puerto Cortés se posiciona como el más eficiente del Mar Caribe, manejando el 78.6% del movimiento nacional con una carga de 12,548 TM en 2024.",
      },
      talent: {
        title: "Capital Humano Bilingüe",
        text: "Líderes en Centroamérica y 3º en LatAm en dominio del inglés (EF EPI 2024), con más de 824 centros de educación bilingüe.",
        rank: "En Centroamérica",
      },
      export: {
        label: "Exportación de Manufactura",
        value: "USD 4,212.7 M",
        hint: "Cifras destacadas a Noviembre 2024",
      },
      maquila: {
        label: "Maquila y Bienes",
        value: "USD 5,014.1 M",
        hint: "Liderazgo regional indiscutible",
      },
    },
    enlacesRapidos: {
      sectionEyebrow: "Recursos institucionales",
      sectionTitle: "Enlaces de Interés",
      guia: "Guía Invierte en Honduras",
      memoria: "Memoria Institucional",
      portal: "Portal Digital de Inversiones",
      estudios: "Vista de Estudios CNI",
      empty: "No hay enlaces institucionales publicados en este momento.",
      error: "No pudimos cargar los enlaces de interés. Intente de nuevo más tarde.",
    },
    testimonials: {
      eyebrow: "Voces del ecosistema",
      title: "Casos de Éxito",
      description:
        "Testimonios de inversionistas globales y líderes locales que confiaron en Honduras para hacer crecer sus proyectos.",
      cta: "Ver todos los casos",
      ctaFeatured: "Ver caso completo",
      empty: "Próximamente publicaremos casos de éxito destacados.",
      error: "No pudimos cargar los casos de éxito. Intente de nuevo más tarde.",
    },
    facilidadesMigratorias: {
      eyebrow: "Despacho de Promoción de Inversiones",
      title: "Facilidades Migratorias",
      description:
        "Residencia, visas de trabajo y trámites migratorios para inversionistas, ejecutivos y personal clave vinculado a proyectos en Honduras.",
      cta: "Ver facilidades migratorias",
      logoAlt: "Escudo y logotipo del Despacho de Promoción de Inversiones de Honduras",
    },
    postulacion: {
      eyebrow: "Ventanilla de proyectos",
      title: "¿TIENES UN PROYECTO DE INVERSIÓN?",
      description:
        "Un proyecto de inversión es una iniciativa lista para desarrollarse, que ya cuenta con estudios técnicos, financieros y de mercado, y que permite a un inversionista conocer con claridad qué se va a ejecutar, cuánto debe invertir y qué beneficios puede esperar.",
      bullets: [
        "Prefactibilidad y encaje sectorial",
        "Articulación con ambiente, energía y municipalidades",
        "Seguimiento institucional hasta operación",
      ],
      labels: {
        name: "Nombre completo",
        company: "Empresa",
        email: "Correo profesional",
        sector: "Sector",
        summary: "Resumen del proyecto (CAPEX estimado, ubicación, plazo)",
      },
      sectors: [
        "Agroindustria",
        "Manufactura",
        "Turismo",
        "Energía",
        "Infraestructura",
        "Logística y Transporte",
        "Otro",
      ],
      submit: "Enviar postulación",
      fullForm: "Formulario completo en Asesoría",
    },
    porque: {
      eyebrow: "Ventajas competitivas · CNI Honduras",
      title: "Razones para invertir en Honduras",
      description: "Seis pilares estratégicos que consolidan al país como plataforma logística, productiva y de talento competitivo en las Américas.",
      cta: "Conoce más",
      prev: "Razón anterior",
      next: "Razón siguiente",
      cards: [
        {
          title: "Plataforma estratégica para acceder a mercados internacionales",
          value: "41",
          label: "mercados con acceso preferencial",
          text: "En el corazón de Centroamérica, con salida al Caribe y al Pacífico. Conecta con Norteamérica, Centroamérica, Europa y Asia, con acceso preferencial a **41 mercados** que suman más de **1,249 millones** de habitantes.",
          kicker: "Posición geográfica",
          summary: "En el corazón de Centroamérica, con salida al Caribe y al Pacífico; conecta con Norteamérica, Centroamérica, Europa y Asia.",
          tag: "Caribe y Pacífico",
          footer: [{ value: "41", label: "mercados" }, { value: "+1,249 M", label: "habitantes", accent: true }],
        },
        {
          title: "Conectividad logística y portuaria para producir y exportar",
          value: "6",
          label: "puertos marítimos principales",
          text: "**7 corredores viales, 6 puertos marítimos principales, 4 aeropuertos internacionales y 1 nacional**, que conectan los centros productivos con mercados regionales e internacionales.",
          kicker: "Red intermodal",
          summary: "Red que conecta los centros productivos con mercados regionales e internacionales.",
          tag: "Red logística nacional",
          chips: [{ value: "7", label: "Viales" }, { value: "6", label: "Puertos" }, { value: "4", label: "Aerop. int." }, { value: "1", label: "Nacional" }],
          footer: [{ value: "7", label: "corredores viales" }, { value: "6", label: "puertos", accent: true }],
        },
        {
          title: "Puerto Cortés: activo estratégico para el comercio regional",
          value: "14 m",
          label: "de profundidad en Puerto Cortés",
          text: "Principal puerto de Honduras: grúas Súper Post Panamax, **14 m** de profundidad, certificación de megapuerto y Aduana integrada con EE. UU. En **2025** fue el principal puerto de arribo de buques en Centroamérica.",
          kicker: "Puerto Cortés",
          summary: "Principal puerto de Honduras, con grúas Súper Post Panamax, certificación de megapuerto y Aduana integrada con EE. UU.",
          tag: "Aduana integrada con EE. UU.",
          footer: [{ value: "14 m", label: "profundidad", accent: true }, { value: "#1 CA", label: "arribo de buques 2025" }],
        },
        {
          title: "Estabilidad macroeconómica y resiliencia externa",
          value: "3.8%",
          label: "crecimiento del PIB real en 2025",
          text: "En 2025 el PIB real creció **3.8%**, las reservas internacionales alcanzaron **US$10,219.1 millones** y las remesas **US$12,212.0 millones** (**30.8% del PIB**), con inflación dentro del rango del Banco Central.",
          kicker: "Macroeconomía",
          summary: "Inflación dentro del rango del Banco Central y remesas equivalentes al 30.8% del PIB.",
          tag: "PIB real 2025",
          footer: [{ value: "US$10,219.1 M", label: "reservas" }, { value: "US$12,212.0 M", label: "remesas", accent: true }],
        },
        {
          title: "Talento joven, competitivo y con dominio del inglés",
          value: "+10 M",
          label: "habitantes, talento joven y bilingüe",
          text: "Más de **10 millones** de habitantes y crecimiento poblacional de **1.5%** anual. Entre los principales países de América Latina en el **EF English Proficiency Index 2025**.",
          kicker: "Capital humano",
          summary: "Población joven en crecimiento y entre los principales países de América Latina en el EF English Proficiency Index 2025.",
          tag: "EF EPI 2025",
          footer: [{ value: "1.5%", label: "crecimiento poblacional anual" }, { value: "+10 M", label: "habitantes", accent: true }],
        },
        {
          title: "Incentivos, facilitación y sectores con alto potencial",
          value: "Zonas Libres",
          label: "y regímenes de incentivo a la inversión",
          text: "Zonas Libres, Régimen de Importación Temporal, BPOs y fomento sectorial como turismo. Oportunidades en agroalimentos, manufactura, turismo, energía, infraestructura y logística.",
          kicker: "Incentivos",
          summary: "Zonas Libres, Régimen de Importación Temporal y BPOs, con oportunidades en agroalimentos, manufactura, turismo, energía e infraestructura.",
          tag: "Regímenes de incentivo",
          footer: [{ value: "ZOLI", label: "Zonas Libres", accent: true }, { value: "RIT", label: "importación temporal" }],
        },
      ],
    },
    graficos: {
      title: "Desempeño y Clima de Negocios",
      ied: { label: "Flujo IED", value: "$1.24B", desc: "Atracción de Inversión Extranjera Directa constante en sectores estratégicos." },
      negocios: { label: "Facilidad Negocios", value: "Mejora", desc: "Optimización de procesos gubernamentales y ventanillas únicas operativas." },
      pib: { label: "Crecimiento PIB", value: "3.8%", desc: "Expansión económica respaldada por exportaciones y consumo interno." },
    },
    clima: {
      eyebrow: "Analítica",
      title: "Clima de inversión",
      description:
        "Visualización ilustrativa de tendencias y percepción del entorno para inversión (referencia de mercado; no constituye pronóstico oficial del BCH).",
      orientative: "Datos orientativos",
      iedTitle: "IED anual (referencia, USD)",
      iedHint: "Escala relativa; valores etiquetados en miles de millones.",
      factorsTitle: "Factores del clima de inversión",
      factorsHint: "Índice ilustrativo 0–100 por dimensión.",
      factors: [
        { name: "Estabilidad macro", hint: "Inflación, tipo de cambio y finanzas públicas" },
        { name: "Marco regulatorio", hint: "LPPI, ZOLI y ventanilla única" },
        { name: "Infraestructura", hint: "Puertos, carreteras y energía" },
        { name: "Talento disponible", hint: "Educación técnica y bilingüismo" },
      ],
    },
    figures: {
      heading: "en cifras",
      cards: [
        {
          value: "112,777",
          label: "Km² de extensión territorial",
          backText: "Honduras se destaca como el segundo país más grande de Centroamérica, con una ubicación estratégica y recursos naturales.",
        },
        {
          value: "Más de 10.19 M",
          label: "de habitantes (est. 2026), fuerza laboral joven y dinámica",
          backText: "El 33.6% de la población tiene entre 19 y 35 años.",
        },
        {
          value: "Más de 23,911 egresados",
          label: "de educación superior en 2025",
          backText: "Las instituciones de educación superior forman talento en disciplinas como ingeniería, tecnología y ciencias de la salud.",
        },
        {
          value: "Más del 56.48%",
          label: "de la capacidad instalada proviene de fuentes renovables (2025)",
          backText: "La capacidad instalada total de Honduras fue de 3,577.04 MW en 2025.",
        },
        {
          value: "USD 3,207 MM",
          label: "en prendas de vestir, principal producto de exportación (2025)",
          backText: "Las prendas de vestir encabezaron las exportaciones de Honduras en 2025.",
        },
        {
          value: "11 tratados de libre comercio",
          label: "con acceso preferencial a 41 mercados",
          backText: "Los tratados facilitan el acceso de las exportaciones hondureñas a mercados internacionales.",
        },
      ],
    },
    mapaTerritorial: {
      titleLine1: "Visualización de Departamentos",
      titleLine2: "",
      description: "Interactúe con los 18 departamentos para ver data específica.",
      cortesTitle: "Región de Cortés",
      cortesSubtitle: "Potencia Industrial",
      stats: { projects: "Proyectos Activos", fdi: "Flujo IED (2023)", growth: "Índice de Crecimiento" },
      mapAlt: "Mapa topográfico estilizado de las regiones de Honduras",
    },
    sectores: {
      title: "Sectores Estratégicos",
      description:
        "Seis motores priorizados por el CNI para canalizar capital extranjero con respaldo legal LPPI y ZOLI.",
      cta: "Ficha sectorial completa →",
      teasers: [
        { name: "Agroindustria", tagline: "Café, cacao y tabaco premium." },
        { name: "Manufactura", tagline: "Nearshoring con beneficios Zero-Duty." },
        { name: "Turismo", tagline: "Islas de la Bahía y arqueología Maya." },
        { name: "Energía", tagline: "Solar, eólica e hidroeléctrica." },
        { name: "Infraestructura", tagline: "Puertos, carreteras y conectividad." },
        { name: "Logística y Transporte", tagline: "Nodo multimodal continental." },
      ],
      more: "Saber más",
    },
    mapaGeo: {
      cluster: "Clúster Tecnológico",
      energy: "Red Energética",
      fm: "Francisco Morazán",
      cortes: "Región de Cortés",
      eyebrow: "Mapa Geoespacial interactivo",
      title: "Inteligencia territorial en tiempo real",
      description:
        "Datos institucionales sobre conectividad, densidad de inversión y disponibilidad logística en los 18 departamentos. Optimice su cadena de suministro con precisión.",
      cta: "Abrir mapa",
      mapAlt: "Mapa interactivo de Honduras",
    },
    aliados: {
      eyebrow: "Ecosistema",
      title: "Aliados estratégicos",
      description:
        "El CNI articula esfuerzos con organismos públicos, multilaterales y gremios para acelerar la inversión y la transparencia.",
      items: [
        { name: "Banco Central de Honduras (BCH)", role: "Estadística oficial, política monetaria y estabilidad financiera." },
        { name: "Unión Europea", role: "Plan Maestro de Inversión Privada y cooperación técnica con el CNI." },
        { name: "BID y Banco Mundial", role: "Financiamiento y proyectos de infraestructura sostenible." },
        { name: "Cámaras empresariales", role: "CCIC, ANDI y redes sectoriales para articulación público-privada." },
        { name: "WAIPA", role: "Red mundial de agencias de promoción de inversiones." },
        { name: "Portal Digital de Inversiones (PDI)", role: "Ventanilla estatal para trazabilidad de trámites." },
      ],
    },
    prensa: {
      eyebrow: "Prensa",
      title: "CNI al día",
      description: "Las últimas noticias, eventos y comunicados del Consejo Nacional de Inversiones.",
      cta: "Ver sala de prensa",
      readMore: "Leer más",
      empty: "Próximamente publicaremos noticias y comunicados oficiales.",
      error: "No pudimos cargar las noticias. Intente de nuevo más tarde.",
    },
    newsletter: {
      title: "Manténgase a la vanguardia",
      description:
        "Suscríbase a nuestras perspectivas de inversión trimestrales y actualizaciones de políticas del CNI.",
      placeholder: "Dirección de correo profesional",
      button: "Unirse a la Red",
    },
    actionCards: {
      investTitle: "Invertir en Honduras",
      investDesc: "Forma parte de nuestra red de inversionista",
      growTitle: "Crecer en Honduras",
      growDesc: "Conoce las oportunidades y proyectos de inversión para expandir tus operaciones en Honduras",
      moreInfo: "Más información",
    },
    postulacionExtra: {
      advisoryTitle: "Asesoría Técnica",
      advisoryDesc: "Conoce las oportunidades y proyectos de inversión para expandir tus operaciones en Honduras",
      ctaProject: "Postular Mi Proyecto",
    },
    partnership: {
      titleStart: "CNI tu socio estratégico para",
      titleAccent: "invertir y crecer",
      titleEnd: "en Honduras",
      cta: "Conocer la CNI",
      pillars: [
        "Punto de contacto único",
        "Incidencia en el clima de inversión",
        "Acompañamiento integral",
        "Conexiones estratégicas",
        "Promoción de oferta exportable",
        "Respaldo gubernamental",
        "Posicionamiento país",
      ],
    },
    investmentClimate: {
      eyebrow: "Indicadores clave",
      title: "Clima de Inversión",
      description: "Tres indicadores estratégicos que reflejan la competitividad operativa, el respaldo de capital extranjero y el talento bilingüe de Honduras.",
      sourcesBadge: "Datos oficiales: TMF Group · BCH · EF EPI",
      sourceLabel: "Fuente",
      indicators: [
        {
          id: "business",
          title: "Facilidad para hacer negocios",
          value: "#1 en Centroamérica",
          description: "País menos complejo de la región para hacer negocios: puesto 65 de 81 jurisdicciones en el GCBI (en este índice, una posición más baja indica menor complejidad).",
          source: "TMF Group, Global Business Complexity Index",
          badge: "GCBI · 65 / 81",
          subtitle: "Menor complejidad regulatoria y operativa de la región",
          panel: { title: "Posición global GCBI", position: "Puesto 65 de 81", start: "1 · Mayor complejidad", end: "81 · Menor complejidad", marker: "Honduras · Puesto 65" },
        },
        {
          id: "fdi",
          title: "IED acumulada a la fecha",
          value: `USD ${formattedAccumulatedFdi} millones`,
          description: "Acumulado en Honduras · actualizado al I semestre 2026",
          source: "BCH",
          badge: "I Sem. 2026",
          subtitle: "Inversión Extranjera Directa acumulada en Honduras",
          panel: { title: "IED acumulada", cut: "Corte: I semestre 2026", marker: "USD 5,688 M" },
        },
        {
          id: "english",
          title: "Dominio del inglés",
          value: "#2 en Centroamérica",
          description: "Más de 830 centros educativos bilingües con una matrícula promedio anual de 14 mil estudiantes.",
          source: "EF English Proficiency Index 2025",
          badge: "EF EPI 2025",
          subtitle: "Capital humano bilingüe en Centroamérica",
          panel: { title: "Capacidad bilingüe nacional", rank: "Top 2 regional", ring: "C.A.", centers: "+830 centros educativos", centersHint: "Red nacional bilingüe", students: "14 mil estudiantes / año", studentsHint: "Matrícula promedio anual" },
        },
      ],
    },
  },
  en: {
    hero: {
      badge: "Global investment destination",
      titleLine1: "HONDURAS: A COUNTRY TO",
      titleGrow: "INVEST, GROW AND LIVE",
      titleLine2: "",
      subtitle:
        "We facilitate your entry into Central America's fastest-growing market with transparency, legal certainty, and exceptional talent.",
      ctaExplore: "Invest",
      ctaGrow: "Grow",
      ctaProject: "Submit a project",
      imageAlt: "Honduran coastline at sunset — investment and development panorama.",
      imageCaption: "Investment outlook",
    },
    bento: {
      port: {
        title: "Strategic port efficiency",
        text: "Puerto Cortés ranks as the Caribbean's most efficient port, handling 78.6% of national traffic with 12,548 TM in 2024.",
      },
      talent: {
        title: "Bilingual human capital",
        text: "Leaders in Central America and 3rd in Latin America in English proficiency (EF EPI 2024), with 824+ bilingual education centers.",
        rank: "In Central America",
      },
      export: {
        label: "Manufacturing exports",
        value: "USD 4,212.7 M",
        hint: "Figures through November 2024",
      },
      maquila: {
        label: "Maquila & goods",
        value: "USD 5,014.1 M",
        hint: "Undisputed regional leadership",
      },
    },
    enlacesRapidos: {
      sectionEyebrow: "Institutional resources",
      sectionTitle: "Links of Interest",
      guia: "Invest in Honduras Guide",
      memoria: "Institutional Report",
      portal: "Digital Investment Portal",
      estudios: "CNI Studies View",
      empty: "No institutional links are published at this time.",
      error: "We could not load the links of interest. Please try again later.",
    },
    testimonials: {
      eyebrow: "Ecosystem voices",
      title: "Success stories",
      description:
        "Voices of global investors and local leaders who trusted Honduras to grow their projects.",
      cta: "View all cases",
      ctaFeatured: "Read full case",
      empty: "Featured success stories will be published here soon.",
      error: "We could not load success stories right now. Please try again later.",
    },
    facilidadesMigratorias: {
      eyebrow: "Investment Promotion Office",
      title: "Migratory Facilities",
      description:
        "Residency, work visas, and immigration procedures for investors, executives, and key personnel linked to projects in Honduras.",
      cta: "View migratory facilities",
      logoAlt: "Coat of arms and logo of the Honduras Investment Promotion Office",
    },
    postulacion: {
      eyebrow: "Project Desk",
      title: "DO YOU HAVE AN INVESTMENT PROJECT?",
      description:
        "Register your initiative so a CNI executive can assess it, guide you on LPPI or ZOLI incentives, and coordinate with government agencies. Free advisory across the Investor Journey.",
      bullets: [
        "Prefeasibility and sector fit",
        "Coordination with environment, energy, and municipalities",
        "Institutional follow-through to operations",
      ],
      labels: {
        name: "Full name",
        company: "Company",
        email: "Work email",
        sector: "Sector",
        summary: "Project summary (estimated CAPEX, location, timeline)",
      },
      sectors: [
        "Agroindustry",
        "Manufacturing",
        "Tourism",
        "Energy",
        "Infrastructure",
        "Logistics and transport",
        "Other",
      ],
      submit: "Send application",
      fullForm: "Full form on Advisory",
    },
    porque: {
      eyebrow: "Competitive advantages · CNI Honduras",
      title: "Reasons to invest in Honduras",
      description: "Six strategic pillars that make the country a logistics, production and competitive-talent platform in the Americas.",
      cta: "Learn more",
      prev: "Previous reason",
      next: "Next reason",
      cards: [
        {
          title: "Strategic platform to reach international markets",
          value: "41",
          label: "markets with preferential access",
          text: "In the heart of Central America, with access to the Caribbean and the Pacific. Connected to North America, Central America, Europe and Asia, with preferential access to **41 markets** totaling over **1.249 billion** people.",
          kicker: "Geographic position",
          summary: "In the heart of Central America, with access to the Caribbean and the Pacific; connected to North America, Central America, Europe and Asia.",
          tag: "Caribbean & Pacific",
          footer: [{ value: "41", label: "markets" }, { value: "+1,249 M", label: "people", accent: true }],
        },
        {
          title: "Logistics and port connectivity to produce and export",
          value: "6",
          label: "main seaports",
          text: "**7 road corridors, 6 main seaports, 4 international airports and 1 national airport**, linking production hubs with regional and international markets.",
          kicker: "Intermodal network",
          summary: "A network linking production hubs with regional and international markets.",
          tag: "National logistics network",
          chips: [{ value: "7", label: "Roads" }, { value: "6", label: "Ports" }, { value: "4", label: "Intl. airports" }, { value: "1", label: "National" }],
          footer: [{ value: "7", label: "road corridors" }, { value: "6", label: "ports", accent: true }],
        },
        {
          title: "Puerto Cortés: a strategic asset for regional trade",
          value: "14 m",
          label: "depth at Puerto Cortés",
          text: "Honduras' main port: Super Post Panamax cranes, **14 m** depth, megaport certification and customs integrated with the U.S. In **2025** it was Central America's leading port for vessel arrivals.",
          kicker: "Puerto Cortés",
          summary: "Honduras' main port, with Super Post Panamax cranes, megaport certification and customs integrated with the U.S.",
          tag: "Customs integrated with the U.S.",
          footer: [{ value: "14 m", label: "depth", accent: true }, { value: "#1 CA", label: "vessel arrivals 2025" }],
        },
        {
          title: "Macroeconomic stability and external resilience",
          value: "3.8%",
          label: "real GDP growth in 2025",
          text: "In 2025 real GDP grew **3.8%**, international reserves reached **US$10,219.1 million** and remittances **US$12,212.0 million** (**30.8% of GDP**), with inflation within the Central Bank's target range.",
          kicker: "Macroeconomy",
          summary: "Inflation within the Central Bank's target range and remittances equal to 30.8% of GDP.",
          tag: "Real GDP 2025",
          footer: [{ value: "US$10,219.1 M", label: "reserves" }, { value: "US$12,212.0 M", label: "remittances", accent: true }],
        },
        {
          title: "Young, competitive, English-speaking talent",
          value: "+10 M",
          label: "people, young bilingual talent",
          text: "Over **10 million** people and **1.5%** annual population growth. Among Latin America's leading countries in the **EF English Proficiency Index 2025**.",
          kicker: "Human capital",
          summary: "A young, growing population, among Latin America's leading countries in the EF English Proficiency Index 2025.",
          tag: "EF EPI 2025",
          footer: [{ value: "1.5%", label: "annual population growth" }, { value: "+10 M", label: "people", accent: true }],
        },
        {
          title: "Incentives, facilitation and high-potential sectors",
          value: "Free Zones",
          label: "and investment incentive regimes",
          text: "Free Zones, Temporary Import Regime, BPOs and sector incentives such as tourism. Opportunities in agrifood, manufacturing, tourism, energy, infrastructure and logistics.",
          kicker: "Incentives",
          summary: "Free Zones, Temporary Import Regime and BPOs, with opportunities in agrifood, manufacturing, tourism, energy and infrastructure.",
          tag: "Incentive regimes",
          footer: [{ value: "ZOLI", label: "Free Zones", accent: true }, { value: "RIT", label: "temporary import" }],
        },
      ],
    },
    graficos: {
      title: "Performance & Business Climate",
      ied: { label: "FDI Flow", value: "$1.24B", desc: "Constant Foreign Direct Investment attraction in strategic sectors." },
      negocios: { label: "Ease of Doing Business", value: "Improved", desc: "Optimization of government processes and operational single windows." },
      pib: { label: "GDP Growth", value: "3.8%", desc: "Economic expansion supported by exports and domestic consumption." },
    },
    clima: {
      eyebrow: "Analytics",
      title: "Investment climate",
      description:
        "Illustrative view of trends and perceptions of the investment environment (market reference; not an official BCH forecast).",
      orientative: "Indicative data",
      iedTitle: "Annual FDI (reference, USD)",
      iedHint: "Relative scale; values labeled in billions.",
      factorsTitle: "Investment climate factors",
      factorsHint: "Illustrative 0–100 index by dimension.",
      factors: [
        { name: "Macro stability", hint: "Inflation, exchange rate, and public finances" },
        { name: "Regulatory framework", hint: "LPPI, ZOLI, and one-stop shop" },
        { name: "Infrastructure", hint: "Ports, roads, and power" },
        { name: "Available talent", hint: "Technical education and bilingual skills" },
      ],
    },
    figures: {
      heading: "in figures",
      cards: [
        {
          value: "112,777",
          label: "km² of territory",
          backText: "Honduras is the second-largest country in Central America, with a strategic location and natural resources.",
        },
        {
          value: "Over 10.19 M",
          label: "inhabitants (2026 est.), a young and dynamic workforce",
          backText: "People aged 19–35 account for 33.6% of the population.",
        },
        {
          value: "Over 23,911 graduates",
          label: "in higher education in 2025",
          backText: "Higher education institutions train graduates in fields such as engineering, technology and health sciences.",
        },
        {
          value: "Over 56.48%",
          label: "of installed capacity is renewable (2025)",
          backText: "Total installed capacity in Honduras was 3,577.04 MW in 2025.",
        },
        {
          value: "USD 3,207 M",
          label: "in apparel, the leading export product (2025)",
          backText: "Apparel led Honduran exports in 2025.",
        },
        {
          value: "11 free trade agreements",
          label: "preferential access to 41 markets",
          backText: "The agreements give Honduran exports access to international markets.",
        },
      ],
    },
    mapaTerritorial: {
      titleLine1: "Territorial richness",
      titleLine2: "& strategy",
      description:
        "Honduras is organized into strategic zones suited to specific industries—from San Pedro Sula industrial parks to Comayagua’s logistics hub.",
      cortesTitle: "Cortés region",
      cortesSubtitle: "Industrial powerhouse",
      stats: { projects: "Active projects", fdi: "FDI flow (2023)", growth: "Growth index" },
      mapAlt: "Stylized topographic map of Honduras regions",
    },
    sectores: {
      title: "Strategic sectors",
      description:
        "Six priority engines promoted by the CNI to channel foreign capital with LPPI and ZOLI legal backing.",
      cta: "Full sector brief →",
      teasers: [
        { name: "Agroindustry", tagline: "Coffee, cocoa, and premium tobacco." },
        { name: "Manufacturing", tagline: "Nearshoring with Zero-Duty benefits." },
        { name: "Tourism", tagline: "Bay Islands and Maya archaeology." },
        { name: "Energy", tagline: "Solar, wind, and hydro." },
        { name: "Infrastructure", tagline: "Ports, roads, and connectivity." },
        { name: "Logistics and Transport", tagline: "Continental multimodal hub." },
      ],
      more: "Learn more",
    },
    mapaGeo: {
      cluster: "Technology cluster",
      energy: "Power grid",
      fm: "Francisco Morazán",
      cortes: "Cortés region",
      eyebrow: "Interactive geospatial map",
      title: "Territorial intelligence in real time",
      description:
        "Institutional data on connectivity, investment density, and logistics availability across 18 departments. Optimize your supply chain with precision.",
      cta: "Open map",
      mapAlt: "Interactive map of Honduras",
    },
    aliados: {
      eyebrow: "Ecosystem",
      title: "Strategic partners",
      description:
        "The CNI coordinates with public agencies, multilateral bodies, and business associations to accelerate investment and transparency.",
      items: [
        { name: "Central Bank of Honduras (BCH)", role: "Official statistics, monetary policy, and financial stability." },
        { name: "European Union", role: "Master Plan for Private Investment and technical cooperation with the CNI." },
        { name: "IDB & World Bank", role: "Financing and sustainable infrastructure projects." },
        { name: "Chambers of commerce", role: "CCIC, ANDI, and sector networks for public-private coordination." },
        { name: "WAIPA", role: "World association of investment promotion agencies." },
        { name: "Digital Investment Portal (PDI)", role: "Government one-stop shop for procedure traceability." },
      ],
    },
    prensa: {
      eyebrow: "Press",
      title: "CNI al día",
      description: "The latest news, events, and communiqués from the National Investment Council.",
      cta: "View press room",
      readMore: "Read more",
      empty: "Official news and press releases will be published soon.",
      error: "We could not load the news right now. Please try again later.",
    },
    newsletter: {
      title: "Stay ahead",
      description: "Subscribe to our quarterly investment outlook and CNI policy updates.",
      placeholder: "Work email address",
      button: "Join the network",
    },
    actionCards: {
      investTitle: "Invest in Honduras",
      investDesc: "Join our network of investors",
      growTitle: "Grow in Honduras",
      growDesc: "Learn about opportunities and investment projects to expand your operations in Honduras",
      moreInfo: "More information",
    },
    postulacionExtra: {
      advisoryTitle: "Technical Advisory",
      advisoryDesc: "Learn about opportunities and investment projects to expand your operations in Honduras",
      ctaProject: "Submit My Project",
    },
    partnership: {
      titleStart: "CNI your strategic partner to",
      titleAccent: "invest and grow",
      titleEnd: "in Honduras",
      cta: "About CNI",
      pillars: [
        "Single point of contact",
        "Investment climate advocacy",
        "Comprehensive aftercare",
        "Strategic connections",
        "Export offer promotion",
        "Government backing",
        "Country positioning",
      ],
    },
    investmentClimate: {
      eyebrow: "Key indicators",
      title: "Investment Climate",
      description: "Three strategic indicators reflecting Honduras' operational competitiveness, foreign capital backing and bilingual talent.",
      sourcesBadge: "Official data: TMF Group · BCH · EF EPI",
      sourceLabel: "Source",
      indicators: [
        {
          id: "business",
          title: "Ease of doing business",
          value: "#1 in Central America",
          description: "Least complex country in the region to do business: ranked 65 of 81 jurisdictions in the GCBI (a lower position means less complexity).",
          source: "TMF Group, Global Business Complexity Index",
          badge: "GCBI · 65 / 81",
          subtitle: "Lowest regulatory and operational complexity in the region",
          panel: { title: "GCBI global position", position: "Ranked 65 of 81", start: "1 · Most complex", end: "81 · Least complex", marker: "Honduras · Rank 65" },
        },
        {
          id: "fdi",
          title: "Cumulative foreign direct investment",
          value: `USD ${formattedAccumulatedFdi} million`,
          description: "Cumulative in Honduras · updated to H1 2026",
          source: "BCH",
          badge: "H1 2026",
          subtitle: "Cumulative foreign direct investment in Honduras",
          panel: { title: "Cumulative FDI", cut: "As of H1 2026", marker: "USD 5,688 M" },
        },
        {
          id: "english",
          title: "English proficiency",
          value: "#2 in Central America",
          description: "Over 830 bilingual schools with an average annual enrollment of 14,000 students.",
          source: "EF English Proficiency Index 2025",
          badge: "EF EPI 2025",
          subtitle: "Bilingual human capital in Central America",
          panel: { title: "National bilingual capacity", rank: "Top 2 regional", ring: "C.A.", centers: "830+ schools", centersHint: "National bilingual network", students: "14k students / year", studentsHint: "Average annual enrollment" },
        },
      ],
    },
  },
};
