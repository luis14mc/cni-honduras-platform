"""Confirmed institutional link seed data for idempotent CMS imports."""

HOME_LINKS = [
    (
        "guia",
        "Guía Invierte en Honduras",
        "Invest in Honduras Guide",
        "https://online.flippingbook.com/view/972979540/",
        "#29AB85",
    ),
    (
        "memoria",
        "Memoria Institucional",
        "Institutional Report",
        "https://online.flippingbook.com/view/975450084/",
        "#24436B",
    ),
    (
        "pdi",
        "Portal Digital de Inversiones",
        "Digital Investment Portal",
        "https://pdihonduras.gob.hn/consulta",
        "#0E7A7C",
    ),
    (
        "estudios",
        "Vista de Estudios CNI",
        "CNI Studies View",
        "https://cni.hn/recursos/estudios",
        "#35A963",
    ),
]

FOOTER_LINKS = [
    ("presidencia", "Presidencia", "Presidency", "https://www.presidencia.gob.hn"),
    ("cohep", "COHEP", "COHEP", "https://cohep.com"),
    ("bch", "BCH", "BCH", "https://www.bch.hn"),
    ("ine", "INE", "INE", "https://www.ine.gob.hn"),
    ("aduanas", "Aduanas", "Customs", "https://www.aduanas.gob.hn"),
    ("fedecamaras", "Fedecamaras", "Fedecamaras", "https://www.fedecamaras.com"),
    ("sde", "SDE", "SDE", "https://sde.gob.hn"),
    ("serna", "SERNA", "SERNA", "https://www.miambiente.gob.hn"),
    ("sefin", "SEFIN", "SEFIN", "https://www.sefin.gob.hn"),
    ("waipa", "WAIPA", "WAIPA", "https://waipa.org"),
]

# Enlaces retirados del footer: el import los desactiva si existen.
RETIRED_FOOTER_LINKS = ("andi",)
