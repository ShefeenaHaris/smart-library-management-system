from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone



# 📚 BOOK MODEL
class Book(models.Model):
    barcode = models.CharField(max_length=100, unique=True)

    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
     

    total_quantity = models.IntegerField(default=1)
    available_quantity = models.IntegerField(default=1)

    def __str__(self):
        return f"{self.title} ({self.barcode})"


# 👨‍🎓 STUDENT MODEL
class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)

    barcode = models.CharField(max_length=100, unique=True)
    student_id = models.CharField(max_length=50, unique=True, blank=True, null=True)

    department = models.CharField(max_length=100)
    year = models.IntegerField()
    phone = models.CharField(max_length=15, blank=True, null=True)

    def __str__(self):
        return f"{self.user.username} ({self.barcode})"

# 🔄 ISSUE & RETURN MODEL
class IssueRecord(models.Model):

    student = models.ForeignKey('Student', on_delete=models.CASCADE)
    book = models.ForeignKey('Book', on_delete=models.CASCADE)

    issue_date = models.DateTimeField(auto_now_add=True)
    due_date = models.DateTimeField()
    return_date = models.DateTimeField(null=True, blank=True)

    is_returned = models.BooleanField(default=False)

    fine = models.IntegerField(default=0)

    # 🔥 NEW FIELD (IMPORTANT)
    notification_sent = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.student.user.username} - {self.book.title}"

    # 🔥 OPTIONAL (GOOD PRACTICE)
    def is_overdue(self):
        return not self.is_returned and self.due_date < timezone.now()
    

# 🚪 ENTRY / EXIT TRACKING MODEL (Barcode Based)
class EntryExitLog(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)

    entry_time = models.DateTimeField(default=timezone.now)
    exit_time = models.DateTimeField(null=True, blank=True)

    date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.student} - {self.date}"


 

class LibrarySettings(models.Model):
    fine_per_day = models.IntegerField(default=1)
    max_books_per_student = models.IntegerField(default=3)