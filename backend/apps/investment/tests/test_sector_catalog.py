from io import StringIO
from tempfile import TemporaryDirectory

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIRequestFactory

from apps.investment.models import InvestmentOpportunity, InvestmentProject, Sector, SuccessStory
from apps.investment.sector_catalog import OFFICIAL_SECTORS
from apps.investment.serializers import SectorLiteSerializer, SectorSerializer


class SectorCatalogTests(TestCase):
    def test_seed_preserves_editorial_visuals_and_fixes_only_requested_fields(self):
        energy = Sector.objects.create(
            name="Energia anterior", name_en="Old Energy", slug="energia",
            color_hex="#123456", logo="sectors/2026/11/editor.png", order=19,
        )
        other = Sector.objects.create(name="Sector de prueba", slug="sector-nuevo")
        with TemporaryDirectory() as directory, override_settings(MEDIA_ROOT=directory):
            output = StringIO()
            call_command("seed_sectors", stdout=output)
            energy.refresh_from_db()
            self.assertEqual(energy.order, 19)
            self.assertIn("Sector no oficial: sector-nuevo (activo)", output.getvalue())
            call_command("seed_sectors", "--fix-names", stdout=StringIO())
            official = Sector.objects.exclude(pk=other.pk).order_by("order")
            self.assertEqual(list(official.values_list("slug", flat=True)), list(OFFICIAL_SECTORS))
            energy.refresh_from_db()
            self.assertEqual((energy.name_es, energy.name_en, energy.order), ("Energía", "Energy", 4))
            self.assertEqual((energy.color_hex, energy.logo.name), ("#123456", "sectors/2026/11/editor.png"))
            tourism = official.get(slug="turismo")
            self.assertTrue(tourism.logo.storage.exists(tourism.logo.name))
            self.assertEqual(tourism.color_hex, OFFICIAL_SECTORS["turismo"].color_hex)

    def test_merge_reassigns_investment_relations_and_disables_old_slug(self):
        target = Sector.objects.create(name="Energía", slug="energia")
        source = Sector.objects.create(name="Energía renovable", slug="energia-renovable")
        related = [
            InvestmentProject.objects.create(title="Proyecto", slug="test-project", sector=source),
            InvestmentOpportunity.objects.create(title="Oportunidad", slug="test-opp", sector=source),
            SuccessStory.objects.create(title="Caso", slug="test-story", sector=source),
        ]
        with TemporaryDirectory() as directory, override_settings(MEDIA_ROOT=directory):
            call_command("seed_sectors", "--merge", "energia-renovable=energia", stdout=StringIO())
        source.refresh_from_db()
        self.assertFalse(source.is_active)
        for record in related:
            record.refresh_from_db()
            self.assertEqual(record.sector_id, target.id)

    def test_sector_serializers_return_an_absolute_logo(self):
        sector = Sector(name="Energía", slug="energia", logo="sectors/2026/11/energia.png", order=4)
        request = APIRequestFactory().get("/api/v1/investment/sectors/")
        for serializer in (SectorSerializer, SectorLiteSerializer):
            data = serializer(sector, context={"request": request}).data
            self.assertEqual(data["logo"], "http://testserver/media/sectors/2026/11/energia.png")
            self.assertEqual(data["order"], 4)

    def test_color_requires_six_hexadecimal_digits_or_blank(self):
        field = Sector._meta.get_field("color_hex")
        for value in ("", "#13abFF"):
            self.assertEqual(field.clean(value, None), value)
        for value in ("#abc", "112233", "#GG2233"):
            with self.subTest(value=value), self.assertRaises(ValidationError):
                field.clean(value, None)
