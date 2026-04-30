from rest_framework import generics
from django.db.models import Q
from api.models import Users
from api.serializers import UsersSerializer

class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UsersSerializer

    def get_object(self):
        print(self.request.user.user)
        return self.request.user.user  # Access the user_cache object


class UsersListView(generics.ListAPIView):
    serializer_class = UsersSerializer
    # pagination_class = None  

    def get_queryset(self):
        queryset = Users.objects.all()
        search_term = self.request.query_params.get("search", None)  

        if search_term:
            terms = search_term.split()  
            if len(terms) == 1:
                queryset = queryset.filter(
                    Q(first_name__icontains=terms[0]) | Q(last_name__icontains=terms[0])
                )
            else:
                # If two words → assume first_name + last_name
                queryset = queryset.filter(
                    Q(first_name__icontains=terms[0]) & Q(last_name__icontains=terms[1])
                )

        return queryset