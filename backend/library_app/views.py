from django.contrib.auth import authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from datetime import timedelta
from django.db.models import Sum, Q
from django.core.mail import send_mail
from .models import *
import json
from django.contrib.auth.models import User


# ===========================
# 🔐 LOGIN
# ===========================
@csrf_exempt
def login_view(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            user = authenticate(
                request,
                username=data.get("username"),
                password=data.get("password")
            )

            if user:
                group = user.groups.first()
                role = group.name if group else "student"

                return JsonResponse({
                    "status": "success",
                    "role": role,
                    "username": user.username
                })
            else:
                return JsonResponse({"status": "error", "message": "Invalid credentials"})

        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)})

    return JsonResponse({"message": "Only POST allowed"})

##************************Admin Views************************##



# 📊 DASHBOARD

def dashboard_stats(request):
    return JsonResponse({
        "status": "success",
        "data": {
            "total_titles": Book.objects.count(),

            "total_copies": Book.objects.aggregate(
                total=Sum('total_quantity')
            )['total'] or 0,

            "available_copies": Book.objects.aggregate(
                total=Sum('available_quantity')
            )['total'] or 0,

            "total_students": Student.objects.count(),

            "issued_books": IssueRecord.objects.filter(
                is_returned=False
            ).count(),

            "returned_books": IssueRecord.objects.filter(
                is_returned=True
            ).count(),

            "overdue_books": IssueRecord.objects.filter(
                due_date__lt=timezone.now(),
                is_returned=False
            ).count()
        }
    })


 
# 📚 BOOK MANAGEMENT
  
def get_books(request):
    return JsonResponse({
        "status": "success",
        "data": list(Book.objects.all().values())
    })

def search_books(request):
    query = request.GET.get("query", "")

    books = Book.objects.filter(
        Q(title__icontains=query) |
        Q(barcode__icontains=query)
    )

    data = []
    for b in books:
        data.append({
            "barcode": b.barcode,
            "title": b.title,
            "author": b.author,
            "available_quantity": b.available_quantity
        })

    return JsonResponse({"books": data})

@csrf_exempt
def add_book(request):
    if request.method == "POST":
        data = json.loads(request.body)

        Book.objects.create(
            barcode=data['barcode'],
            title=data['title'],
            author=data['author'],
            total_quantity=data['total_quantity'],
            available_quantity=data['available_quantity']
        )

        return JsonResponse({"status": "success", "message": "Book added"})


@csrf_exempt
def update_book(request, barcode):
    if request.method == "PUT":
        data = json.loads(request.body)

        book = Book.objects.get(barcode=barcode)
        book.title = data['title']
        book.author = data['author']
        book.total_quantity = data['total_quantity']
        book.available_quantity = data['available_quantity']
        book.save()

        return JsonResponse({"status": "success"})


@csrf_exempt
def delete_book(request, barcode):
    if request.method == "DELETE":
        Book.objects.get(barcode=barcode).delete()
        return JsonResponse({"status": "success"})


 
# 👨‍🎓 STUDENT MANAGEMENT
 
def get_students(request):
    students = Student.objects.select_related('user').all()

    data = []
    for s in students:
        data.append({
            "barcode": s.barcode,
            "student_id": s.student_id,
            "name": s.user.username,
            "email": s.user.email,
             "phone": s.phone, 
            "department": s.department,
            "year": s.year
        })

    return JsonResponse({"status": "success", "data": data})


@csrf_exempt
def add_student(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            # 🔥 DEFAULT PASSWORD (important fix)
            password = data.get("password", "123456")

            # ❌ Prevent duplicate username
            if User.objects.filter(username=data['name']).exists():
                return JsonResponse({
                    "status": "error",
                    "error": "Username already exists"
                })

            user = User.objects.create_user(
                username=data['name'],
                password=password,
                email=data.get("email", "")
            )

            Student.objects.create(
                user=user,
                barcode=data['barcode'],
                student_id=data.get('student_id', ""),
                department=data.get('department', ""),
                phone=data.get('phone', "") ,
                year=data.get('year', 1)
            )

            return JsonResponse({
                "status": "success",
                "message": "Student added successfully"
            })

        except Exception as e:
            return JsonResponse({
                "status": "error",
                "error": str(e)
            })


def search_students(request):
    query = request.GET.get("query", "")

    students = Student.objects.select_related('user').filter(
        Q(user__username__icontains=query) |
        Q(barcode__icontains=query) |
        Q(student_id__icontains=query)
    )

    data = []
    for s in students:
        data.append({
            "barcode": s.barcode,
            "student_id": s.student_id,
            "name": s.user.username,
            "department": s.department,
            "phone": s.phone ,
            "year": s.year

        })

    return JsonResponse({"students": data})

@csrf_exempt
def update_student(request, barcode):
    if request.method == "PUT":
        try:
            data = json.loads(request.body)

            student = Student.objects.get(barcode=barcode)

            # Update user
            student.user.username = data.get("name", student.user.username)
            student.user.email = data.get("email", student.user.email)
            student.user.save()

            # Update student fields
            student.student_id = data.get("student_id", student.student_id)
            student.department = data.get("department", student.department)
            student.year = data.get("year", student.year)
            student.phone = data.get("phone", student.phone)
            student.save()

            return JsonResponse({
                "status": "success",
                "message": "Student updated"
            })

        except Exception as e:
            return JsonResponse({
                "status": "error",
                "error": str(e)
            })

@csrf_exempt
def delete_student(request, barcode):
    if request.method == "DELETE":
        try:
            student = Student.objects.get(barcode=barcode)
            student.user.delete()  # deletes both user + student

            return JsonResponse({
                "status": "success",
                "message": "Student deleted"
            })

        except Exception as e:
            return JsonResponse({
                "status": "error",
                "error": str(e)
            })


 
# 🔄 ISSUE BOOK
 
@csrf_exempt
def issue_book(request):
    if request.method == "POST":
        data = json.loads(request.body)

        student = Student.objects.get(barcode=data['student_barcode'])
        book = Book.objects.get(barcode=data['book_barcode'])

        # ❌ Check limit
        settings = LibrarySettings.objects.first()
        active_books = IssueRecord.objects.filter(
            student=student,
            is_returned=False
        ).count()

        if active_books >= settings.max_books_per_student:
            return JsonResponse({"error": "Limit reached"})

        # ❌ Check availability
        if book.available_quantity <= 0:
            return JsonResponse({"error": "Book not available"})

        due_date = timezone.now() + timedelta(days=14)

        IssueRecord.objects.create(
            student=student,
            book=book,
            due_date=due_date
        )

        book.available_quantity -= 1
        book.save()

        return JsonResponse({
            "status": "success",
            "message": "Book Issued",
            "due_date": due_date
        })


 
# 🔄 RETURN BOOK
 
@csrf_exempt
def return_book(request):
    if request.method == "POST":
        data = json.loads(request.body)

        book = Book.objects.get(barcode=data['book_barcode'])

        issue = IssueRecord.objects.filter(
            book=book,
            is_returned=False
        ).last()

        if not issue:
            return JsonResponse({"error": "No active issue found"})

        return_date = timezone.now()

        overdue_days = (return_date - issue.due_date).days
        settings = LibrarySettings.objects.first()

        fine = overdue_days * settings.fine_per_day if overdue_days > 0 else 0

        issue.return_date = return_date
        issue.is_returned = True
        issue.fine = fine
        issue.save()

        book.available_quantity += 1
        book.save()

        return JsonResponse({
            "status": "success",
            "message": "Book Returned",
            "fine": fine
        })


 
# 📜 TRANSACTION HISTORY
 
def transactions(request):
    # 🔥 AUTO RUN NOTIFICATION CHECK
    check_due_notifications()

    records = IssueRecord.objects.select_related('student__user', 'book').all().order_by('-issue_date')

    data = []
    for i in records:
        data.append({
            "id": i.id,
            "student_name": i.student.user.username,
            "title": i.book.title,
            "issue_date": i.issue_date,
            "due_date": i.due_date,
            "return_date": i.return_date,
            "fine": i.fine,

            # 🔥 KEEP STATUS (IMPORTANT)
            "status": "Returned" if i.is_returned else "Issued",

            # 🔥 NEW FIELD
            "notification": "Sent" if i.notification_sent else "Pending"
        })

    return JsonResponse(data, safe=False)


def search_transactions(request):
    query = request.GET.get("query", "")

    records = IssueRecord.objects.select_related('student__user', 'book').filter(
        Q(student__user__username__icontains=query) |
        Q(student__barcode__icontains=query) |
        Q(book__title__icontains=query) |
        Q(book__barcode__icontains=query)
    )

    data = []
    for i in records:
        data.append({
            "student_name": i.student.user.username,
            "student_barcode": i.student.barcode,
            "book_barcode": i.book.barcode,
            "title": i.book.title,
            "issue_date": i.issue_date,
            "due_date": i.due_date,
            "return_date": i.return_date,
            "fine": i.fine
        })

    return JsonResponse({"transactions": data})


 
# 📧 EMAIL NOTIFICATION
 
def send_due_notification(issue):
    send_mail(
        subject="Library Reminder",
        message=f"""
Hello {issue.student.user.username},

Return book "{issue.book.title}" before {issue.due_date.date()}.
""",
        from_email="your_email@gmail.com",
        recipient_list=[issue.student.user.email],
        fail_silently=True
    )


def check_due_notifications():
    issues = IssueRecord.objects.filter(
        is_returned=False,
        notification_sent=False
    )

    for issue in issues:
        if issue.due_date - timezone.now() <= timedelta(days=2):
            send_due_notification(issue)
            issue.notification_sent = True
            issue.save()

 
# 📌 MARK ENTRY / EXIT
 
@csrf_exempt
def mark_attendance(request):
    if request.method == "POST":
        data = json.loads(request.body)
        barcode = data.get("barcode")

        try:
            student = Student.objects.get(barcode=barcode)

            today = timezone.now().date()

            log = EntryExitLog.objects.filter(
                student=student,
                date=today
            ).last()

            # 🔥 If no entry → create entry
            if not log:
                EntryExitLog.objects.create(student=student)
                return JsonResponse({
                    "status": "success",
                    "message": "Entry Recorded"
                })

            # 🔥 If entry exists but no exit → mark exit
            elif log and not log.exit_time:
                log.exit_time = timezone.now()
                log.save()

                return JsonResponse({
                    "status": "success",
                    "message": "Exit Recorded"
                })

            # 🔥 Already completed
            else:
                return JsonResponse({
                    "status": "error",
                    "message": "Already completed today"
                })

        except Student.DoesNotExist:
            return JsonResponse({
                "status": "error",
                "message": "Student not found"
            })


 
# 📊 GET ATTENDANCE LIST
 
def get_attendance(request):
    logs = EntryExitLog.objects.select_related('student__user').all().order_by('-date')

    data = []
    for log in logs:
        data.append({
            "student_name": log.student.user.username,
            "barcode": log.student.barcode,
            "date": log.date,
            "entry_time": log.entry_time,
            "exit_time": log.exit_time
        })

    return JsonResponse({"data": data})


 
# 🔍 SEARCH ATTENDANCE
 
def search_attendance(request):
    query = request.GET.get("query", "")

    logs = EntryExitLog.objects.select_related('student__user').filter(
        student__user__username__icontains=query
    )

    data = []
    for log in logs:
        data.append({
            "student_name": log.student.user.username,
            "barcode": log.student.barcode,
            "date": log.date,
            "entry_time": log.entry_time,
            "exit_time": log.exit_time
        })

    return JsonResponse({"data": data})


##************************Student Views************************##


def student_dashboard(request, username):
    try:
        student = Student.objects.select_related('user').get(user__username=username)

        active_books = IssueRecord.objects.filter(
            student=student,
            is_returned=False
        )

        overdue_books = active_books.filter(
            due_date__lt=timezone.now()
        ).count()

        total_fine = IssueRecord.objects.filter(
            student=student
        ).aggregate(total=Sum('fine'))['total'] or 0

        return JsonResponse({
            "status": "success",
            "data": {
                # ✅ BASIC DETAILS
                "name": student.user.username,
                "email": student.user.email,
                "student_id": student.student_id,
                "phone": student.phone,   # 🔥 IMPORTANT
                "department": student.department,
                "year": student.year,

                # ✅ DASHBOARD DATA
                "books_taken": active_books.count(),
                "overdue_books": overdue_books,
                "total_fine": total_fine
            }
        })

    except Student.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Student not found"
        })
    

def student_all_books(request):
    books = Book.objects.all()

    data = []
    for b in books:
        data.append({
            "barcode": b.barcode,
            "title": b.title,
            "author": b.author,
            "available_quantity": b.available_quantity
        })

    return JsonResponse({
        "status": "success",
        "data": data
    })

def student_books(request, username):
    try:
        student = Student.objects.get(user__username=username)

        records = IssueRecord.objects.select_related('book').filter(
            student=student
        ).order_by('-issue_date')

        data = []

        for i in records:

            is_overdue = (
                not i.is_returned and i.due_date < timezone.now()
            )

            data.append({
                "title": i.book.title,
                "issue_date": i.issue_date,
                "due_date": i.due_date,
                "return_date": i.return_date,
                "fine": i.fine,

                # ✅ STATUS LOGIC
                "status": "Returned" if i.is_returned else (
                    "Overdue" if is_overdue else "Issued"
                ),

                # ✅ NOTIFICATION
                "notification": "Sent" if i.notification_sent else "Pending"
            })

        return JsonResponse({
            "status": "success",
            "data": data
        })

    except Student.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Student not found"
        })
    

def student_attendance(request, username):
    try:
        student = Student.objects.get(user__username=username)

        logs = EntryExitLog.objects.filter(
            student=student
        ).order_by('-date')

        data = []

        for log in logs:
            data.append({
                "date": log.date,
                "entry_time": log.entry_time,
                "exit_time": log.exit_time
            })

        return JsonResponse({
            "status": "success",
            "data": data
        })

    except Student.DoesNotExist:
        return JsonResponse({
            "status": "error",
            "message": "Student not found"
        })
    



@csrf_exempt
def change_password(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            username = data.get("username")
            current_password = data.get("current_password")
            new_password = data.get("new_password")

            user = authenticate(username=username, password=current_password)

            if not user:
                return JsonResponse({
                    "status": "error",
                    "error": "Current password is incorrect"
                })

            user.set_password(new_password)
            user.save()

            return JsonResponse({
                "status": "success",
                "message": "Password updated successfully"
            })

        except Exception as e:
            return JsonResponse({
                "status": "error",
                "error": str(e)
            })