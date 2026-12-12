from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import AuthenticationFailed, TokenError
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.response import Response
from django.conf import settings
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import User, MagicLinkToken
from .serializer import LoginSerializer
from datetime import timedelta
from django.core.mail import send_mail

# JWT Token for user
def get_token_for_user(user):
    if not user.is_active:
        raise AuthenticationFailed("User is not active")

    refresh = RefreshToken.for_user(user)
    refresh["email"] = user.email

    response = Response(
        {"access": str(refresh.access_token)},
        status=status.HTTP_200_OK
    )
    # 2. Attach the refresh token cookie to that response
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),  # Use str(refresh) instead of tokens["refresh"]
        max_age=int(timedelta(days=15).total_seconds()),
        httponly=True,
        secure=not settings.DEBUG,
        samesite="Lax",
        path="/",
    )
    return response

#Login
class RequestMagicLinkView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        # Optional: Clean up any old unused tokens for this email
        MagicLinkToken.objects.filter(email=email, is_used=False).delete()

        # Only creates a temporary token—NO User created yet!
        magic_token = MagicLinkToken.objects.create(email=email)
        magic_link = f"http://localhost:5173/verify-magic-link?token={magic_token.token}"

        send_mail(
            subject="Your Sign-In Link",
            message=f"Click here to sign in (expires in 10 minutes): {magic_link}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
        )

        return Response({"detail": "Magic link sent! Check your email."}, status=status.HTTP_200_OK)


#Verify link
class VerifyMagicLinkView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token_str = request.data.get("token")
        if not token_str:
            return Response({"error": "Token is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            magic_token = MagicLinkToken.objects.get(token=token_str)
        except MagicLinkToken.DoesNotExist:
            return Response({"error": "Invalid link"}, status=status.HTTP_400_BAD_REQUEST)

        if not magic_token.is_valid():
            return Response({"error": "Link expired or already used"}, status=status.HTTP_400_BAD_REQUEST)

        # Mark token as used
        magic_token.is_used = True
        magic_token.save()

        #create or fetch the real User!
        user, created = User.objects.get_or_create(email=magic_token.email)

        return get_token_for_user(user)


#GoogleLoginView
class GoogleLoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        google_token = request.data.get("credential")
        try:
            info = id_token.verify_oauth2_token(
                google_token, google_requests.Request(), settings.GOOGLE_CLIENT_ID
            )
        except ValueError:
            return Response({"error": "Invalid token"}, status=400)

        user,created = User.objects.get_or_create(email=info["email"])
        return get_token_for_user(user)

#Logout
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        response = Response({"detail": "Logged out"}, status=status.HTTP_200_OK)
        response.delete_cookie(
            key="refresh_token",
            path="/",
            samesite="Lax")
        return response

#Refresh
class RefreshView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        refresh = request.COOKIES.get("refresh_token")
        if not refresh:
            return Response({"error": "Refresh token required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Passing the string to RefreshToken() automatically validates signature & expiry
            refresh = RefreshToken(refresh)
            
            return Response({
                "access": str(refresh.access_token),
            }, status=status.HTTP_200_OK)
            
        except TokenError:
            # Triggers if the token is expired, fake, or blacklisted
            return Response({"error": "Invalid or expired refresh token"}, status=status.HTTP_401_UNAUTHORIZED)
