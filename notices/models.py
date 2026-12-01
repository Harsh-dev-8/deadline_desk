from datetime import datetime
from typing import ClassVar, override
from django.db import models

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

    posted_on: models.DateField[datetime, datetime] = models.DateTimeField()

    is_important: models.BooleanField[bool, bool] = models.BooleanField(
        default=False
    )

    class Meta:
        ordering: ClassVar[tuple[str, ...]] = ("-posted_on", "-id")

    @override
    def __str__(self) -> str:
        return self.title












