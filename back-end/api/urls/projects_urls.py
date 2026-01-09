# api/urls.py
from django.urls import path
from api.views.projects import ProjectDetailView,ProjectListView

urlpatterns = [
    path('', ProjectListView.as_view(), name='projects-list'),
    path('<int:pk>/', ProjectDetailView.as_view(), name='projects-detail'),
]

