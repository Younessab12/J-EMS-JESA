# api/urls.py
from django.urls import path,include

urlpatterns = [
    path('projects/', include('api.urls.projects_urls')),
    path('users/', include('api.urls.users_urls')),
    path('modular_systems/', include('api.urls.modularsystems_urls')),
    path('parameters_templates/', include('api.urls.parameter_template_url')),
    path('project_parameters/', include('api.urls.project_parameters_urls')),
    path('design_jobs/', include('api.urls.jobs_url')),
    path('aps/', include('api.urls.aps_designs')),
    path('notifications/', include('api.urls.notifications')),
]
