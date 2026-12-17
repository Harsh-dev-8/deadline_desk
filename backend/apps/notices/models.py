from datetime import date
from typing import ClassVar, override
from django.db import models
from django.db.models.fields.related import OneToOneField

class Notice(models.Model):
    notice_id: models.CharField[str, str] = models.CharField(
        max_length=50,
        unique=True
   )
    issuer: models.CharField[str, str] = models.CharField(
        max_length=200
    )
    category: models.CharField[str, str] = models.CharField(
        max_length=50
    )
    title: models.CharField[str, str] = models.CharField(
        max_length=500
    )
    posted_on: models.DateField[date, date] = models.DateField()
    is_important: models.BooleanField[bool, bool] = models.BooleanField(
        default=False
    )
    alert_sent: models.BooleanField[bool, bool] = models.BooleanField(
        default=False
    )
    class Meta:
        ordering: ClassVar[tuple[str, ...]] = ("-posted_on", "-id")
    @override
    def __str__(self) -> str:
        return self.title

class Description(models.Model):
    notice = models.OneToOneField(
        Notice,
        on_delete=models.CASCADE,
        related_name="description",
    )
    summary = models.TextField(blank=True)
    what_to_do = models.TextField(blank=True)
    last_date = models.DateField(null=True, blank=True)
    link = models.URLField(max_length=500, blank=True)
