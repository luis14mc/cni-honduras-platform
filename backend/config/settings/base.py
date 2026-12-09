"""
Base Django settings shared by all environments.

Environment variables are loaded with django-environ from ``backend/.env`` when present,
so Docker and local installs stay aligned with ``.env.example``.
"""

from pathlib import Path

import environ


BASE_DIR = Path(__file__).resolve().parent.parent.parent

env = environ.Env()

_env_file = BASE_DIR / ".env"
if _env_file.exists():
    environ.Env.read_env(_env_file)

DEFAULT_SECRET_KEY = "unsafe-dev-only-change-me-in-.env"
SECRET_KEY = env("DJANGO_SECRET_KEY", default=DEFAULT_SECRET_KEY)
DEBUG = env.bool("DJANGO_DEBUG", default=False)

ALLOWED_HOSTS = env.list(
    "DJANGO_ALLOWED_HOSTS",
    default=["localhost", "127.0.0.1"],
)

ENABLE_GIS = env.bool("DJANGO_ENABLE_GIS", default=True)

INSTALLED_APPS = [
    "modeltranslation",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    *(["django.contrib.gis"] if ENABLE_GIS else []),
    # Third party
    "rest_framework",
    "corsheaders",
    # Local
    "apps.core",
    "apps.users",
    "apps.cms",
    "apps.geo",
    "apps.investment",
    "apps.media_library",
    "apps.forms",
    "apps.integrations",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

# PostGIS is the target DB. If Geo stack isn't ready on Windows yet, a TEMPORARY
# fallback is allowed for development by setting DJANGO_ENABLE_GIS=False.
DATABASES = {
    "default": env.db(
        "DATABASE_URL",
        engine=(
            "django.contrib.gis.db.backends.postgis"
            if ENABLE_GIS
            else "django.db.backends.postgresql"
        ),
    )
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = env("DJANGO_LANGUAGE_CODE", default="es")
LANGUAGES = [("es", "Español"), ("en", "English")]
MODELTRANSLATION_DEFAULT_LANGUAGE = "es"
MODELTRANSLATION_FALLBACK_LANGUAGES = ("es",)
TIME_ZONE = env("DJANGO_TIME_ZONE", default="America/Tegucigalpa")
USE_I18N = True
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

STATIC_URL = env("DJANGO_STATIC_URL", default="/static/")
STATIC_ROOT = BASE_DIR / env.path("DJANGO_STATIC_ROOT_REL", default="staticfiles")

_static_dir = BASE_DIR / "static"
STATICFILES_DIRS = [_static_dir] if _static_dir.is_dir() else []

MEDIA_URL = env("DJANGO_MEDIA_URL", default="/media/")
MEDIA_ROOT = BASE_DIR / env.path("DJANGO_MEDIA_ROOT_REL", default="media")

# --- Correo (Microsoft 365 en producción; ver docs/deployment/railway.md) ---
EMAIL_BACKEND = env("EMAIL_BACKEND", default="django.core.mail.backends.smtp.EmailBackend")
EMAIL_HOST = env("EMAIL_HOST", default="smtp.office365.com")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_USE_TLS = env.bool("EMAIL_USE_TLS", default=True)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")
EMAIL_TIMEOUT = env.int("EMAIL_TIMEOUT", default=15)
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", default="CNI Honduras <no-reply@cni.hn>")

# Notificaciones de «Postula tu proyecto»
PROJECT_NOTIFY_TO = env.list("PROJECT_NOTIFY_TO", default=["asandoval@cni.hn"])
PROJECT_MEETING_URL = env("PROJECT_MEETING_URL", default="https://meetings.hubspot.com/aida-sandoval")
PROJECT_EMAILS_ENABLED = env.bool("PROJECT_EMAILS_ENABLED", default=True)

from config.settings.storage import configure_media_storage  # noqa: E402

_media_storage = configure_media_storage(env, BASE_DIR)
STORAGES = _media_storage["STORAGES"]
MEDIA_ROOT = _media_storage["MEDIA_ROOT"]
MEDIA_URL = _media_storage["MEDIA_URL"]

# GeoDjango on Windows/OSGeo: set DLL paths (optional — Linux/Docker normally find GDAL/GEOS in PATH).
_gdal_lib = env.str("DJANGO_GDAL_LIBRARY_PATH", default="").strip()
if _gdal_lib:
    GDAL_LIBRARY_PATH = _gdal_lib
_geos_lib = env.str("DJANGO_GEOS_LIBRARY_PATH", default="").strip()
if _geos_lib:
    GEOS_LIBRARY_PATH = _geos_lib

CSRF_TRUSTED_ORIGINS = env.list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    default=["http://localhost:3000", "http://127.0.0.1:3000"],
)

CORS_ALLOWED_ORIGINS = env.list(
    "CORS_ALLOWED_ORIGINS",
    default=["http://localhost:3000", "http://127.0.0.1:3000"],
)

CORS_ALLOW_CREDENTIALS = env.bool("CORS_ALLOW_CREDENTIALS", default=True)

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.FormParser",
        "rest_framework.parsers.MultiPartParser",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "120/min",
        "forms": "10/min",
        "project_submissions": "5/hour",
        "cms_login": env("DJANGO_CMS_LOGIN_THROTTLE", default="10/min"),
    },
}

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

# cni-crm (CRM-035): destino de los formularios públicos vía ``process_webhook_events``.
# Ejemplo: CNI_CRM_INTAKE_URL=https://crm.cni.hn/api/intake/events/
CNI_CRM_INTAKE_URL = env.str("CNI_CRM_INTAKE_URL", default="").strip()
CNI_CRM_INTAKE_TOKEN = env.str("CNI_CRM_INTAKE_TOKEN", default="").strip()



# Dedicated private storage and the scoped Strapi API token for gated resources.
GATED_RESOURCE_STRAPI_URL = env.str("GATED_RESOURCE_STRAPI_URL", default="")
GATED_RESOURCE_STRAPI_TOKEN = env.str("GATED_RESOURCE_STRAPI_TOKEN", default="")
GATED_RESOURCE_STORAGE = {
    "bucket": env.str("GATED_RESOURCE_BUCKET", default=""),
    "endpoint": env.str("GATED_RESOURCE_ENDPOINT", default=""),
    "region": env.str("GATED_RESOURCE_REGION", default="auto"),
    "access_key": env.str("GATED_RESOURCE_ACCESS_KEY", default=""),
    "secret_key": env.str("GATED_RESOURCE_SECRET_KEY", default=""),
}
