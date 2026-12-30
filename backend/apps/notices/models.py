from datetime import date
from typing import ClassVar, override
from django.db import models
from django.db.models.fields.related import OneToOneField
from apps.accounts.models import User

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

    @override
    def __str__(self):
        return self.notice.title


class Deadline(models.Model):
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=300)
    last_date = models.DateField()
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("last_date", "id")

    @override
    def __str__(self):
        return self.title

class EmailAlert(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    notice = models.ForeignKey(Notice, on_delete=models.CASCADE)
    alert_date = models.DateField()
    is_sent = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["notice", "user"],
                name="unique_notice_and_user"
            )
        ]

    @override
    def __str__(self):
        return self.notice.title


class Deadline(models.Model):
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=300)
    last_date = models.DateField()
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("last_date", "id")

    @override
    def __str__(self):
        return self.title
