# api/urls.py
from django.urls import path
from api.views.users import UserProfileView,UsersListView

urlpatterns = [
    path('me/', UserProfileView.as_view(), name='user-profile'),
    path('', UsersListView.as_view(), name='users-list'),
]
