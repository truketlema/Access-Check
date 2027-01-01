from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from api.views import (
    CurrentUserView,
    DashboardView,
    HealthView,
    LoginView,
    LogoutView,
    RegisterView,
    ReportDownloadView,
    ReportView,
    ScanDetailView,
    ScanListCreateView,
    ScanViolationListView,
    ViolationStatusView,
)

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/logout/", LogoutView.as_view(), name="logout"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("scans/", ScanListCreateView.as_view(), name="scan-list"),
    path("scans/<uuid:pk>/", ScanDetailView.as_view(), name="scan-detail"),
    path("scans/<uuid:pk>/violations/", ScanViolationListView.as_view(), name="scan-violations"),
    path(
        "scans/<uuid:pk>/violations/<int:violation_id>/",
        ViolationStatusView.as_view(),
        name="violation-status",
    ),
    path("reports/<uuid:pk>/", ReportView.as_view(), name="report"),
    path("reports/<uuid:pk>/download/", ReportDownloadView.as_view(), name="report-download"),
]
