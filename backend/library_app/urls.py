# library_app/urls.py
from django import views
from django.urls import path
from .views import *

urlpatterns = [
    path('login/', login_view),

    #******************Admin Dashboard******************#
    path('dashboard/', dashboard_stats),
    path('books/', get_books),
    path("books/search/", search_books),
    path('books/add/', add_book),
    path('books/update/<str:barcode>/', update_book),
    path('books/delete/<str:barcode>/', delete_book),
    path('issue/', issue_book),
    path('return/', return_book),
    path('transactions/', transactions),
    path("students/",get_students),
    path("students/add/",add_student),
    path("students/update/<str:barcode>/",update_student),
    path("students/delete/<str:barcode>/", delete_student),
    path("students/search/", search_students),
    path("attendance/", get_attendance),
    path("attendance/mark/", mark_attendance),
    path("attendance/search/", search_attendance),


#******************Student Dashboard******************#
path('student/dashboard/<str:username>/', student_dashboard),
path("student/all-books/", student_all_books),
path('student/books/<str:username>/', student_books),
path('student/attendance/<str:username>/', student_attendance),
]
    
