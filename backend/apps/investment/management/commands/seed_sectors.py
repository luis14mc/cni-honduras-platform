from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.investment.models import InvestmentOpportunity, InvestmentProject, Sector, SuccessStory
from apps.investment.sector_catalog import OFFICIAL_SECTORS

LOGOS = Path(__file__).resolve().parents[2] / "data" / "sector_logos"


class Command(BaseCommand):
    help = "Crea los sectores oficiales y rellena los datos visuales vacíos."

    def add_arguments(self, parser):
        parser.add_argument("--fix-names", action="store_true", help="Aplica nombres ES/EN y orden oficiales.")
        parser.add_argument("--merge", action="append", default=[], metavar="OLD=NEW",
                            help="Reasigna relaciones al slug oficial y desactiva el sector anterior.")

    @transaction.atomic
    def handle(self, *args, **options):
        sectors = {sector.slug: sector for sector in Sector.objects.select_for_update().all()}
        merges = {}
        for item in options["merge"]:
            old, separator, new = item.partition("=")
            if not separator or old not in sectors or old in OFFICIAL_SECTORS or new not in OFFICIAL_SECTORS or old in merges:
                raise CommandError(f"Fusión inválida: {item}. Use un sector no oficial existente y un destino oficial.")
            merges[old] = new

        for slug, defaults in OFFICIAL_SECTORS.items():
            sector = sectors.get(slug)
            new = sector is None
            if new:
                sector = Sector(slug=slug, name=defaults.name_es, order=defaults.order)
            changed = []
            for field in ("name_es", "name_en", "order", "color_hex"):
                force = options["fix_names"] and field != "color_hex"
                current = getattr(sector, field)
                empty = current == 0 if field == "order" else not (current or "").strip()
                value = getattr(defaults, field)
                if (new or force or empty) and value != current:
                    setattr(sector, field, value)
                    changed.append(field)
            if not sector.logo:
                with (LOGOS / defaults.logo_file).open("rb") as image:
                    sector.logo.save(defaults.logo_file, File(image), save=False)
                changed.append("logo")
            if new:
                sector.save()
            elif changed:
                sector.save(update_fields=[*changed, "updated_at"])
            sectors[slug] = sector
            self.stdout.write(f"{slug}: {'creado' if new else ', '.join(changed) or 'sin cambios'}")

        for old, new in merges.items():
            source, target = sectors[old], sectors[new]
            counts = [model.objects.filter(sector=source).update(sector=target)
                      for model in (InvestmentProject, InvestmentOpportunity, SuccessStory)]
            source.is_active = False
            source.save(update_fields=["is_active", "updated_at"])
            self.stdout.write(f"{old} -> {new}: {counts[0]} proyectos, {counts[1]} oportunidades, {counts[2]} casos")

        for slug in sorted(sectors.keys() - OFFICIAL_SECTORS.keys()):
            state = "activo" if sectors[slug].is_active else "inactivo"
            self.stdout.write(f"Sector no oficial: {slug} ({state})")
