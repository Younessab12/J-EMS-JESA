from django.urls import path
from api.views.parameters_template import ParametersTemplatesListView, ParametersTemplatesRetrieveUpdateDestroyView, ParametersTemplatesRetrieveUpdateDestroyView


urlpatterns = [
    path('', ParametersTemplatesListView.as_view(), name='parameter_template-list-create'),
    path('<int:pk>/', ParametersTemplatesRetrieveUpdateDestroyView.as_view(), name='parameter_template-detail'),
]