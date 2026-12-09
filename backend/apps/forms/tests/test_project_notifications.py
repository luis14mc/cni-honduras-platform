from unittest.mock import patch

from django.contrib.gis.geos import MultiPolygon, Polygon
from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from apps.geo.models import Department
from apps.investment.models import Sector


@override_settings(
    PROJECT_NOTIFY_TO=["inversiones@cni.hn"],
    PROJECT_MEETING_URL="https://meetings.example.com/cni",
    PROJECT_EMAILS_ENABLED=True,
    PROJECT_EMAILS_SYNC=True,
    DEFAULT_FROM_EMAIL="CNI Honduras <no-reply@cni.hn>",
)
@patch("apps.forms.viewsets.enqueue_project_application_webhook")
class ProjectApplicationEmailTests(APITestCase):
    url = "/api/v1/forms/project-application/"

    @classmethod
    def setUpTestData(cls):
        geometry = MultiPolygon(Polygon(((0, 0), (0, 1), (1, 1), (0, 0))))
        cls.sector = Sector.objects.create(name="Energía", slug="energia")
        cls.department = Department.objects.create(name="Cortés", slug="cortes", geometry=geometry)

    def setUp(self):
        cache.clear()

    def post(self, **changes):
        data = {
            "contact_name": "Ana López",
            "email": "ana@example.com",
            "phone": "+504 9999-9999",
            "country": "Guatemala",
            "company_name": "Empresa Uno",
            "project_name": "Proyecto Solar",
            "sector": self.sector.slug,
            "project_description": "Parque de generación solar en Cortés.",
            "investment_range": "2m_10m",
            "department": self.department.slug,
            "consent": True,
        }
        data.update(changes)
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post(self.url, data, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        return response

    def test_under_10m_sends_internal_and_confirmation(self, _enqueue):
        response = self.post()
        self.assertEqual(len(mail.outbox), 2)
        internal, investor = mail.outbox

        self.assertEqual(internal.to, ["inversiones@cni.hn"])
        self.assertEqual(internal.reply_to, ["ana@example.com"])
        self.assertTrue(internal.subject.startswith("[Postulación CNI] Empresa Uno | Energía"))
        self.assertIn("Guatemala", internal.subject)
        self.assertIn(response.data["reference_code"], internal.body)

        self.assertEqual(investor.to, ["ana@example.com"])
        self.assertEqual(investor.subject, "Hemos recibido su proyecto de inversión")
        self.assertNotIn("meetings.example.com", investor.body)

    def test_10m_or_more_sends_meeting_invitation(self, _enqueue):
        for value in ("10m_50m", "50m_100m", "over_100m"):
            mail.outbox.clear()
            self.post(investment_range=value)
            investor = mail.outbox[1]
            self.assertEqual(investor.subject, "Invitación a reunión inicial - Proyecto de inversión CNI")
            self.assertIn("https://meetings.example.com/cni", investor.body)
            self.assertIn("https://meetings.example.com/cni", investor.alternatives[0][0])

    def test_english_locale(self, _enqueue):
        self.post(locale="en", investment_range="over_100m")
        self.assertEqual(mail.outbox[1].subject, "Invitation to an initial meeting - CNI investment project")

    def test_legacy_under_10m_is_rejected(self, _enqueue):
        response = self.client.post(
            self.url,
            {"contact_name": "x", "email": "a@b.co", "investment_range": "under_10m", "consent": True},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("investment_range", response.data)

    def test_smtp_failure_does_not_break_submission(self, _enqueue):
        with patch("apps.forms.notifications.EmailMultiAlternatives.send", side_effect=OSError("smtp down")):
            response = self.post()
        self.assertTrue(response.data["reference_code"])

    @override_settings(PROJECT_EMAILS_ENABLED=False)
    def test_disabled(self, _enqueue):
        self.post()
        self.assertEqual(mail.outbox, [])
