from api.models import Projects,Users,Roles,ModularSystems,ParametersTemplates,ProjectParameters,Job,APSDesigns,Notification
from rest_framework import serializers



class ModularSystemsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModularSystems
        fields = ['id','name','description','code']
        

class RolesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = '__all__'

class UsersSerializer(serializers.ModelSerializer):
    role = RolesSerializer()
    class Meta:
        model = Users
        fields = '__all__'

class ProjectsSerializer(serializers.ModelSerializer):
    created_by = UsersSerializer(read_only=True)
    assigned_to = UsersSerializer(many=True, read_only=True)  # for reading
    assigned_to_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Users.objects.all(),
        write_only=True,
        required=False,        
        source="assigned_to"
    )
    modular_system = serializers.PrimaryKeyRelatedField(
        queryset=ModularSystems.objects.all()
    )

    class Meta:
        model = Projects
        fields = '__all__'
        read_only_fields = ['created_by', 'updated_by']

    def create(self, validated_data):
        return super().create(validated_data)

    def update(self, instance, validated_data):
        return super().update(instance, validated_data)


class ParametersTemplatesSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParametersTemplates
        fields = '__all__'
        
class ProjectParametersSerializer(serializers.ModelSerializer):
    project_id = serializers.PrimaryKeyRelatedField(
        queryset=Projects.objects.all(), source='project'
    )
    created_by = UsersSerializer(read_only=True)
    updated_by = UsersSerializer(read_only=True)
    class Meta:
        model = ProjectParameters
        fields = ['id', 'project_id', 'parameters', 'created_by', 'updated_by', 'creation_date', 'update_date']
        read_only_fields = ['created_by', 'updated_by']


class JobSerializer(serializers.ModelSerializer):
    user = UsersSerializer(read_only=True)
    class Meta:
        model = Job
        fields = '__all__'
        read_only_fields = ['user']
    
    
class APSDesignSerializer(serializers.ModelSerializer):
    project_id = serializers.PrimaryKeyRelatedField(
        queryset=Projects.objects.all(), source='project'
    )
    created_by = UsersSerializer(read_only=True)
    updated_by = UsersSerializer(read_only=True)
    status_updated_by = UsersSerializer(read_only=True)
    class Meta:
        model = APSDesigns
        fields = '__all__'
        read_only_fields = ['created_by', 'updated_by', 'status_updated_by']


class NotificationSerializer(serializers.ModelSerializer):
    read = serializers.SerializerMethodField()
    read_at = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ["id", "content", "type", "link", "created_at", "read", "read_at"]

    def get_read(self, obj):
        """Return read status for the current user"""
        user = self.context.get("request").user.user
        print(user)
        if not user :
            return False
        notif_user = obj.user_status.filter(user=user).first()
        return notif_user.read if notif_user else False

    def get_read_at(self, obj):
        """Return read timestamp for the current user"""
        user = self.context.get("request").user.user
        if not user:
            return None
        notif_user = obj.user_status.filter(user=user).first()
        return notif_user.read_at if notif_user else None

    