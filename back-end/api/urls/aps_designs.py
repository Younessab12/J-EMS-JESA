from django.urls import path
from api.views.aps_designs import APSConnection,APSDesignsDownloadView

urlpatterns = [
    path('aps_token/', APSConnection.as_view(), name='aps-connection'),
    path('aps_designs/<str:urn_encoded>/', APSDesignsDownloadView.as_view(), name='aps-designs-download'),
]