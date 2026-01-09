from django.urls import path
from api.views.modularsystems import ModularSystemsListCreateView

urlpatterns = [
    path('', ModularSystemsListCreateView.as_view(), name='modularsystems-list-create'),
]