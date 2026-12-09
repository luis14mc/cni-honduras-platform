import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class SubmissionStatus(models.TextChoices):
    NEW = "new", "Nuevo"
    IN_REVIEW = "in_review", "En revisión"
    CONTACTED = "contacted", "Contactado"
    CLOSED = "closed", "Cerrado"
    SPAM = "spam", "Spam"


class ProjectApplicationStatus(models.TextChoices):
    NEW = "new", "Nuevo"
    REVIEWING = "reviewing", "En revisión"
    CONTACTED = "contacted", "Contactado"
    QUALIFIED = "qualified", "Calificado"
    REJECTED = "rejected", "Rechazado"
    CONVERTED = "converted", "Convertido"


class InvestmentRange(models.TextChoices):
    FROM_2M_TO_10M = "2m_10m", "De 2 a 10 millones de dólares"
    # Opción anterior; se conserva para registros existentes, el formulario ya no la ofrece.
    UNDER_10M = "under_10m", "Menos de USD 10 millones"
    FROM_10M_TO_50M = "10m_50m", "De 10 a 50 millones de dólares"
    FROM_50M_TO_100M = "50m_100m", "De 50 a 100 millones de dólares"
    OVER_100M = "over_100m", "Mayor de 100 millones de dólares"


class HondurasPresence(models.TextChoices):
    YES = "yes", "Sí"
    NO = "no", "No"
    EVALUATING = "evaluating", "En evaluación"


class ProjectType(models.TextChoices):
    NEW = "new", "Nuevo proyecto"
    EXPANSION = "expansion", "Expansión"


class FeasibilityStudies(models.TextChoices):
    YES = "yes", "Sí"
    IN_PROGRESS = "in_progress", "En proceso"
    NO = "no", "No"


class ProjectStage(models.TextChoices):
    PLANNING = "planning", "Estructura de planificación"
    PERMITS = "permits", "Tramitología"
    EXECUTION = "execution", "Ejecución y monitoreo"
    OPERATING = "operating", "Empresa en operación (expansión)"


#: Montos que reciben la invitación a reunión (USD 10 millones o más).
MEETING_INVESTMENT_RANGES = frozenset(
    {InvestmentRange.FROM_10M_TO_50M, InvestmentRange.FROM_50M_TO_100M, InvestmentRange.OVER_100M}
)


def generate_project_reference() -> str:
    return f"CNI-PROJ-{timezone.now().year}-{uuid.uuid4().hex[:8].upper()}"


class BaseSubmission(models.Model):
    full_name = models.CharField(max_length=200, verbose_name="Nombre completo")
    email = models.EmailField(verbose_name="Correo electrónico")
    phone = models.CharField(max_length=50, blank=True, default="", verbose_name="Teléfono")
    company = models.CharField(max_length=200, blank=True, default="", verbose_name="Empresa")
    country = models.CharField(max_length=120, blank=True, default="", verbose_name="País")

    source = models.CharField(max_length=120, blank=True, default="", db_index=True, verbose_name="Origen")
    status = models.CharField(
        max_length=16,
        choices=SubmissionStatus.choices,
        default=SubmissionStatus.NEW,
        db_index=True,
        verbose_name="Estado",
    )

    crm_synced = models.BooleanField(default=False, db_index=True, verbose_name="Sincronizado con CRM")
    crm_record_id = models.CharField(
        max_length=120, blank=True, default="", verbose_name="ID en CRM"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ("-created_at", "-id")

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}>"


class ContactSubmission(BaseSubmission):
    message = models.TextField(blank=True, default="", verbose_name="Mensaje")

    class Meta(BaseSubmission.Meta):
        abstract = False
        verbose_name = "Mensaje de contacto"
        verbose_name_plural = "Mensajes de contacto"


class ProjectApplication(BaseSubmission):
    reference_code = models.CharField(
        max_length=23,
        unique=True,
        db_index=True,
        editable=False,
        default=generate_project_reference,
        verbose_name="Código de referencia",
    )
    website = models.URLField(blank=True, default="", verbose_name="Sitio web")
    job_title = models.CharField(max_length=150, blank=True, default="", verbose_name="Cargo")
    honduras_presence = models.CharField(
        max_length=12, choices=HondurasPresence.choices, blank=True, default="",
        verbose_name="¿Tiene presencia en Honduras?",
    )
    project_type = models.CharField(
        max_length=12, choices=ProjectType.choices, blank=True, default="", verbose_name="Tipo de proyecto"
    )
    feasibility_studies = models.CharField(
        max_length=12, choices=FeasibilityStudies.choices, blank=True, default="",
        verbose_name="¿Tiene estudios de factibilidad?",
    )
    project_stage = models.CharField(
        max_length=12, choices=ProjectStage.choices, blank=True, default="", db_index=True,
        verbose_name="Etapa del proyecto",
    )
    sector_ref = models.ForeignKey(
        "investment.Sector",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="project_submissions",
        verbose_name="Sector canónico",
    )
    department_ref = models.ForeignKey(
        "geo.Department",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="project_submissions",
        verbose_name="Departamento canónico",
    )
    municipality = models.ForeignKey(
        "geo.Municipality",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="project_submissions",
        verbose_name="Municipio",
    )
    status = models.CharField(
        max_length=16,
        choices=ProjectApplicationStatus.choices,
        default=ProjectApplicationStatus.NEW,
        db_index=True,
        verbose_name="Estado",
    )
    project_name = models.CharField(
        max_length=255, blank=True, default="", verbose_name="Nombre del proyecto"
    )
    details = models.TextField(blank=True, default="", verbose_name="Detalles del proyecto")
    message = models.TextField(blank=True, default="", verbose_name="Mensaje adicional")
    sector = models.CharField(max_length=150, blank=True, default="", verbose_name="Sector")
    department = models.CharField(max_length=150, blank=True, default="", verbose_name="Departamento")
    project_location = models.CharField(
        max_length=255, blank=True, default="", verbose_name="Ubicación del proyecto"
    )
    investment_range = models.CharField(
        max_length=20,
        choices=InvestmentRange.choices,
        blank=True,
        default="",
        verbose_name="Rango de inversión",
    )
    estimated_investment = models.DecimalField(
        max_digits=18, decimal_places=2, null=True, blank=True, verbose_name="Inversión estimada"
    )
    expected_jobs = models.PositiveIntegerField(
        null=True, blank=True, verbose_name="Empleos esperados"
    )
    consent = models.BooleanField(default=False, verbose_name="Consentimiento de contacto")
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_project_applications",
        verbose_name="Responsable interno",
    )

    class Meta(BaseSubmission.Meta):
        abstract = False
        verbose_name = "Postulación de proyecto"
        verbose_name_plural = "Postulaciones de proyectos"


class ProjectApplicationHistoryEventType(models.TextChoices):
    STATUS_CHANGED = "status_changed", "Cambio de estado"
    ASSIGNED = "assigned", "Asignado"
    REASSIGNED = "reassigned", "Reasignado"
    UNASSIGNED = "unassigned", "Sin asignar"
    NOTE_ADDED = "note_added", "Nota agregada"


class ProjectApplicationNote(models.Model):
    application = models.ForeignKey(
        ProjectApplication,
        on_delete=models.CASCADE,
        related_name="notes",
        verbose_name="Postulación",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="project_application_notes",
        verbose_name="Autor",
    )
    body = models.TextField(max_length=5000, verbose_name="Contenido")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at", "-id")
        verbose_name = "Nota interna de postulación"
        verbose_name_plural = "Notas internas de postulaciones"

    def __str__(self) -> str:
        return f"Nota #{self.pk} — {self.application.reference_code}"


class ProjectApplicationHistory(models.Model):
    application = models.ForeignKey(
        ProjectApplication,
        on_delete=models.CASCADE,
        related_name="history_entries",
        verbose_name="Postulación",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="project_application_history_actions",
        verbose_name="Actor",
    )
    event_type = models.CharField(
        max_length=32,
        choices=ProjectApplicationHistoryEventType.choices,
        db_index=True,
        verbose_name="Tipo de evento",
    )
    from_status = models.CharField(max_length=16, blank=True, default="", verbose_name="Estado anterior")
    to_status = models.CharField(max_length=16, blank=True, default="", verbose_name="Estado nuevo")
    from_assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
        verbose_name="Responsable anterior",
    )
    to_assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
        verbose_name="Responsable nuevo",
    )
    metadata = models.JSONField(default=dict, blank=True, verbose_name="Metadatos")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ("-created_at", "-id")
        verbose_name = "Historial de postulación"
        verbose_name_plural = "Historial de postulaciones"

    def __str__(self) -> str:
        return f"{self.application.reference_code} — {self.event_type}"


class AdvisoryRequest(BaseSubmission):
    message = models.TextField(blank=True, default="", verbose_name="Mensaje")
    advisory_type = models.CharField(
        max_length=150, blank=True, default="", verbose_name="Tipo de asesoría"
    )
    sector = models.CharField(max_length=150, blank=True, default="", verbose_name="Sector")

    class Meta(BaseSubmission.Meta):
        abstract = False
        verbose_name = "Solicitud de asesoría"
        verbose_name_plural = "Solicitudes de asesoría"


class ResourceDownloadLead(BaseSubmission):
    strapi_document_id = models.CharField(max_length=64, blank=True, default="")
    resource_locale = models.CharField(max_length=2, blank=True, default="")
    consented_at = models.DateTimeField(null=True, blank=True)

    resource_name = models.CharField(
        max_length=255, blank=True, default="", verbose_name="Recurso solicitado"
    )
    document = models.ForeignKey(
        "cms.Document",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="download_leads",
        verbose_name="Documento",
    )
    details = models.TextField(blank=True, default="", verbose_name="Detalles")

    class Meta(BaseSubmission.Meta):
        abstract = False
        verbose_name = "Lead de descarga de recurso"
        verbose_name_plural = "Leads de descarga de recursos"
