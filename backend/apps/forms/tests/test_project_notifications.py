from unittest.mock import patch

from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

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
        cls.sector = Sector.objects.create(name="Energía", slug="energia")

    def setUp(self):
        cache.clear()

    def post(self, **changes):
        data = {
            "first_name": "Ana",
            "last_name": "López",
            "company_name": "Empresa Uno",
            "job_title": "Gerente general",
            "email": "ana@example.com",
            "country": "Guatemala",
            "project_name": "Proyecto Solar",
            "sector": self.sector.slug,
            "honduras_presence": "no",
            "project_type": "new",
            "project_description": "Parque de generación solar en Cortés.",
            "investment_range": "2m_10m",
            "feasibility_studies": "yes",
            "project_stage": "permits",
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
        self.assertEqual(internal.subject, "[Postulación CNI] Empresa Uno | Energía | Tramitología | Guatemala")
        self.assertIn("Cargo: Gerente general", internal.body)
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
            {"email": "a@b.co", "investment_range": "under_10m", "consent": True},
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
