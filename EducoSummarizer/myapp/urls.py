from django.urls import path
from .views import summarize_article

urlpatterns = [
    
    path("summarize/", summarize_article, name="summarize_article"),
    
]
