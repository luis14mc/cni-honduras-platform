"""Correos de «Postula tu proyecto».

Replica las tres notificaciones que el CNI tenía en WordPress:

1. **Interna** al equipo del CNI (``PROJECT_NOTIFY_TO``), con todos los datos y
   ``Reply-To`` al inversionista.
2. **Confirmación** al inversionista cuando el monto es menor a USD 10 millones.
3. **Invitación a reunión** (enlace ``PROJECT_MEETING_URL``) cuando el monto es de
   USD 10 millones o más.

Los correos se envían después de confirmar la transacción y nunca rompen el envío del
formulario: un fallo de SMTP se registra en el log y la postulación queda guardada.
"""

from __future__ import annotations

import logging
import threading
from html import escape

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import close_old_connections

from .models import MEETING_INVESTMENT_RANGES, ProjectApplication

logger = logging.getLogger(__name__)

SIGNATURE = "CNI Honduras · Consejo Nacional de Inversiones"

INVESTOR_COPY = {
    "es": {
        "received_subject": "Hemos recibido su proyecto de inversión",
        "received_body": [
            "Gracias por registrar su proyecto de inversión en el Consejo Nacional de Inversiones (CNI).",
            "Nuestro equipo técnico revisará la información proporcionada y se pondrá en contacto con usted "
            "para dar seguimiento a su iniciativa.",
            "Agradecemos su interés en invertir en Honduras.",
        ],
        "meeting_subject": "Invitación a reunión inicial - Proyecto de inversión CNI",
        "meeting_body": [
            "Gracias por registrar su proyecto de inversión en el Consejo Nacional de Inversiones (CNI).",
            "Debido a la naturaleza de su iniciativa, le invitamos a programar una reunión inicial con nuestro "
            "equipo para conocer más detalles de su proyecto.",
            "Por favor seleccione el horario disponible en el siguiente enlace:",
            "{meeting_url}",
            "La reunión permitirá evaluar las oportunidades de acompañamiento institucional para su inversión "
            "en Honduras.",
        ],
        "greeting": "Estimado(a) {name}:",
        "reference": "Referencia: {reference}",
    },
    "en": {
        "received_subject": "We have received your investment project",
        "received_body": [
            "Thank you for registering your investment project with the National Investment Council (CNI).",
            "Our technical team will review the information provided and will contact you to follow up on "
            "your initiative.",
            "We appreciate your interest in investing in Honduras.",
        ],
        "meeting_subject": "Invitation to an initial meeting - CNI investment project",
        "meeting_body": [
            "Thank you for registering your investment project with the National Investment Council (CNI).",
            "Given the nature of your initiative, we invite you to schedule an initial meeting with our team "
            "to learn more about your project.",
            "Please select an available time at the following link:",
            "{meeting_url}",
            "The meeting will allow us to assess institutional support opportunities for your investment in "
            "Honduras.",
        ],
        "greeting": "Dear {name}:",
        "reference": "Reference: {reference}",
    },
}


def _html(paragraphs: list[str], link: str | None = None) -> str:
    parts = []
    for paragraph in paragraphs:
        if link and paragraph == link:
            safe = escape(link)
            parts.append(f'<p><a href="{safe}" style="color:#16744F;font-weight:600">{safe}</a></p>')
        else:
            parts.append(f"<p>{escape(paragraph)}</p>")
    body = "\n".join(parts)
    return (
        '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#252A58">'
        f"{body}<p style=\"color:#6b7085;font-size:13px\">{escape(SIGNATURE)}</p></div>"
    )


def _send(subject: str, paragraphs: list[str], to: list[str], *, reply_to: list[str] | None = None,
          link: str | None = None) -> None:
    text = "\n\n".join([*paragraphs, SIGNATURE])
    message = EmailMultiAlternatives(
        subject=subject,
        body=text,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=to,
        reply_to=reply_to or None,
    )
    message.attach_alternative(_html(paragraphs, link), "text/html")
    message.send(fail_silently=False)


def build_internal_message(app: ProjectApplication) -> tuple[str, list[str]]:
    subject = (
        f"[Postulación CNI] {app.company or '—'} | {app.sector_ref.name if app.sector_ref_id else app.sector or '—'}"
        f" | {app.get_investment_range_display() or '—'} | {app.country or '—'}"
    )
    location = app.department_ref.name if app.department_ref_id else app.department
    if app.municipality_id:
        location = f"{app.municipality.name}, {location}"
    lines = [
        "Se ha recibido una nueva postulación de proyecto de inversión:",
        f"Referencia: {app.reference_code}",
        f"Nombre completo: {app.full_name}",
        f"Empresa: {app.company}",
        f"Correo: {app.email}",
        f"Teléfono: {app.phone}",
        f"Sitio web: {app.website or '—'}",
        f"País de origen: {app.country}",
        f"Proyecto: {app.project_name}",
        f"Sector estratégico: {app.sector_ref.name if app.sector_ref_id else app.sector}",
        f"Monto de inversión: {app.get_investment_range_display()}",
        f"Empleos estimados: {app.expected_jobs if app.expected_jobs is not None else '—'}",
        f"Ubicación: {location or '—'}",
        "Descripción del proyecto:",
        app.details or "—",
        "Ver y gestionar en el administrador: /admin/forms_app/projectapplication/",
    ]
    return subject, lines


def build_investor_message(app: ProjectApplication, locale: str) -> tuple[str, list[str], str | None]:
    copy = INVESTOR_COPY.get(locale, INVESTOR_COPY["es"])
    meeting = app.investment_range in MEETING_INVESTMENT_RANGES
    url = settings.PROJECT_MEETING_URL
    body = [line.format(meeting_url=url) for line in copy["meeting_body" if meeting else "received_body"]]
    paragraphs = [copy["greeting"].format(name=app.full_name), *body, copy["reference"].format(reference=app.reference_code)]
    return copy["meeting_subject" if meeting else "received_subject"], paragraphs, (url if meeting else None)


def send_project_application_emails(application_id: int, locale: str = "es") -> None:
    if not settings.PROJECT_EMAILS_ENABLED:
        return
    app = (
        ProjectApplication.objects.select_related("sector_ref", "department_ref", "municipality")
        .filter(pk=application_id)
        .first()
    )
    if app is None:
        return

    recipients = [addr for addr in settings.PROJECT_NOTIFY_TO if addr]
    if recipients:
        try:
            subject, lines = build_internal_message(app)
            _send(subject, lines, recipients, reply_to=[app.email])
        except Exception:  # noqa: BLE001 - el formulario no debe fallar por el correo
            logger.exception("No se pudo enviar la notificación interna de la postulación %s", app.reference_code)

    try:
        subject, paragraphs, link = build_investor_message(app, locale)
        _send(subject, paragraphs, [app.email], reply_to=recipients[:1] or None, link=link)
    except Exception:  # noqa: BLE001
        logger.exception("No se pudo enviar la respuesta al inversionista de la postulación %s", app.reference_code)


def send_project_application_emails_async(application_id: int, locale: str = "es") -> None:
    """Envía los correos en un hilo aparte para no demorar la respuesta del formulario."""
    if getattr(settings, "PROJECT_EMAILS_SYNC", False):
        send_project_application_emails(application_id, locale)
        return

    def run() -> None:
        try:
            send_project_application_emails(application_id, locale)
        finally:
            close_old_connections()

    threading.Thread(target=run, name=f"project-emails-{application_id}", daemon=True).start()
