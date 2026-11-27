from django.db import models

class Notice(models.Model):
    notice_id = models.CharField(max_length=50, unique=True)
    issuer = models.CharField(max_length=200)
    category = models.CharField(max_length=50)
    title = models.CharField(max_length=500)
    posted_on = models.DateField()

    class Meta:
        ordering = ["-posted_on", "-id"]

    def __str__(self):
        return self.title