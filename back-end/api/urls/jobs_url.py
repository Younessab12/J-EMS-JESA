from django.urls import path
from api.views.design_jobs import DesignJobsView

urlpatterns = [
    path("", DesignJobsView.as_view(), name="design-jobs-list"),
    path("<int:pk>/", DesignJobsView.as_view(), name="design-jobs-detail"),
]