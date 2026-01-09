from django.db import models

# Create your models here.


class Roles(models.Model):
    role = models.CharField(max_length=100)
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    class Meta:
        db_table = 'roles'
    def __str__(self):
        return self.role

class Users(models.Model):
    azure_user_id = models.CharField(max_length=255, unique=True, null=False)
    first_name = models.CharField(max_length=255, null=True, blank=True)
    last_name = models.CharField(max_length=255, null=True, blank=True)
    mail = models.EmailField(null=True, blank=True)
    mobile_phone = models.CharField(max_length=20, null=True, blank=True)
    job_title = models.CharField(max_length=255, null=True, blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    role = models.ForeignKey(
        'Roles',                 
        on_delete=models.PROTECT,
        default=1,
        related_name='users',
        null=False,
        blank=False
        )
    class Meta:
        db_table = 'users'

    def __str__(self):
        return self.azure_user_id
        
class ModularSystems(models.Model):
    code = models.CharField(max_length=100, unique=True, null=False)
    name = models.CharField(max_length=255, null=False)
    description = models.TextField(null=True, blank=True)
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'modular_systems'
    def __str__(self):
        return self.code
    
class Projects(models.Model):
    name = models.CharField(max_length=255, null=False)
    code = models.CharField(max_length=100, unique=True, null=False)
    description = models.TextField(null=True, blank=True)
    modular_system = models.ForeignKey(
        'ModularSystems',                 
        on_delete=models.PROTECT,
        related_name='projects',
        null=False,
        blank=False
        )
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        'Users',                 
        on_delete=models.PROTECT,
        related_name='created_projects',
        null=False,
        blank=False
        )
    updated_by = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='updated_projects',
        null=True,
        blank=True
    )
    assigned_to = models.ManyToManyField(
        'Users',
        related_name='assigned_projects',
        blank=True
    )
    
    def __str__(self):
        return self.code
    class Meta:
        db_table = 'projects'
        
class ParametersTemplates(models.Model):
    modular_system = models.ForeignKey(
        'ModularSystems',
        on_delete=models.CASCADE,
        related_name='parameters_templates',
        null=False,
        blank=False
    )
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    parameters = models.JSONField(null=False, blank=False)
    
    class Meta:
        db_table = 'parameters_templates'
    def __str__(self):
        return self.name

class ProjectParameters(models.Model):
    project = models.ForeignKey(
        'Projects',
        on_delete=models.CASCADE,
        related_name='parameters', 
        null=False,
        blank=False
    )
    created_by = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='created_parameters',
        null=False,
        blank=False
    )
    creation_date = models.DateTimeField(auto_now_add=True)
    update_date = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='updated_parameters',
        null=True,
        blank=True
    )
    parameters = models.JSONField(null=False, blank=False)
    
    class Meta:
        db_table = 'project_parameters'
    def __str__(self):
        return f'Parameters for Project {self.project.code} created on {self.creation_date}'

class AuditLogs(models.Model):
    user = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='audit_logs',
        null=False,
        blank=False
    )
    action = models.CharField(max_length=255, null=False, blank=False)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'

    def __str__(self):
        return f'Audit Log by {self.user} on {self.timestamp}'
    
class BaseDesign(models.Model):
    project = models.ForeignKey(
        'Projects',
        on_delete=models.CASCADE
    )
    file_path = models.FileField(upload_to='designs/', null=True, blank=True)

    created_by = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='created_%(class)s'
    )
    creation_date = models.DateTimeField(auto_now_add=True)
    updated_by = models.ForeignKey(
        'Users',
        on_delete=models.PROTECT,
        related_name='updated_%(class)s',
        null=True, blank=True
    )
    update_date = models.DateTimeField(auto_now=True)

    status = models.CharField(
        max_length=50,
        choices=[
            ('Pending', 'Pending'),
            ('In Review', 'In Review'),
            ('Approved', 'Approved'),
            ('Rejected', 'Rejected'),
        ],
        default='Pending'
    )
    status_updated_at = models.DateTimeField(auto_now=True)
    status_updated_by = models.ForeignKey(
        'Users', on_delete=models.PROTECT, null=True, blank=True,
        related_name='status_updated_%(class)s'
    )
    rejection_reason = models.TextField(null=True, blank=True)

    class Meta:
        abstract = True 

class APSDesigns(BaseDesign):
    urn = models.CharField(max_length=255, unique=True)

    class Meta:
        db_table = 'aps_designs'

    def __str__(self):
        return f"{self.project} - {self.urn} ({self.status})"


class IFCDesigns(BaseDesign):
    class Meta:
        db_table = 'ifc_designs'

    def __str__(self):
        return f"IFC Design for Project {self.project.code}"

    
class Job(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("running", "Running"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]

    kind = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    parameters = models.JSONField(default=dict)
    hashed_parameters = models.CharField(max_length=255, blank=True, null=True)
    result = models.JSONField(default=dict, blank=True)
    message = models.TextField(blank=True, null=True)
    idempotency_key = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    user = models.ForeignKey('Users', on_delete=models.PROTECT, related_name='jobs', null=False, blank=False)
    project = models.ForeignKey('Projects', on_delete=models.PROTECT, related_name='jobs', null=False, blank=False)
    
    class Meta:
        db_table = 'job'

class JobEvent(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="events")
    status = models.CharField(max_length=20)
    message = models.TextField(blank=True, null=True)
    payload = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'job_events'
        
        

class Notification(models.Model):
    content = models.TextField()
    link = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    type = models.CharField(max_length=50, default="info")

    def __str__(self):
        return f"{self.content[:30]}..."


class NotificationUser(models.Model):
    """Through model to track per-user read status."""
    notification = models.ForeignKey(Notification, on_delete=models.CASCADE, related_name="user_status")
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name="user_notifications")
    read = models.BooleanField(default=False)
    read_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        unique_together = ('notification', 'user')

    def __str__(self):
        return f"{self.user.username} - {self.notification.id} ({'read' if self.read else 'unread'})"
