from typing import NamedTuple


class SectorDefaults(NamedTuple):
    name_es: str
    name_en: str
    order: int
    color_hex: str
    logo_file: str


OFFICIAL_SECTORS = {
    "agroindustria": SectorDefaults("Agroindustria", "Agroindustry", 1, "#93C01F", "agroindustria.png"),
    "manufactura": SectorDefaults("Manufactura", "Manufacturing", 2, "#7C25A8", "manufactura.png"),
    "turismo": SectorDefaults("Turismo", "Tourism", 3, "#57D0E1", "turismo.png"),
    "energia": SectorDefaults("Energía", "Energy", 4, "#F7BF06", "energia.png"),
    "infraestructura": SectorDefaults("Infraestructura", "Infrastructure", 5, "#F98639", "infraestructura.png"),
    "logistica": SectorDefaults("Logística y Transporte", "Logistics and Transport", 6, "#2EB29C", "logistica.png"),
}
