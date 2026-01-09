from django.urls import path
from api.views.project_parameters import ProjectParametersView

urlpatterns = [
    # By PK
    path('<int:pk>/', ProjectParametersView.as_view(), name='project-parameters-by-pk'),

    # By project_id
    path('project/<int:project_id>/', ProjectParametersView.as_view(), name='project-parameters-by-project'),
]