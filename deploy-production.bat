@echo off
title ZSW_Watches - Production Deployment to Firebase
color 0A
cls
echo ======================================================================
echo             ZSW_WATCHES - PRODUCTION FIREBASE DEPLOYMENT
echo ======================================================================
echo.
echo Target Project : zsw-watches
echo Public Folder  : dist/
echo Live URL       : https://zsw-watches.web.app
echo.
echo ----------------------------------------------------------------------
echo STEP 1: Firebase Authentication
echo ----------------------------------------------------------------------
echo Opening Google sign-in in your default browser...
echo (Please click your Google account and click "Allow" on the page)
echo.

call firebase login

if %errorlevel% neq 0 (
    echo.
    echo [NOTICE] If browser didn't open automatically, please complete the login.
    echo Trying alternative login...
    call npx firebase-tools login
)

echo.
echo ----------------------------------------------------------------------
echo STEP 2: Deploying to Firebase Hosting...
echo ----------------------------------------------------------------------
echo.

call firebase deploy --only hosting

if %errorlevel% neq 0 (
    echo.
    echo Retrying deployment via npx firebase-tools...
    call npx firebase-tools deploy --only hosting
)

echo.
echo ======================================================================
echo   DEPLOYMENT FINISHED!
echo   Your webstore is now live at:
echo   https://zsw-watches.web.app
echo ======================================================================
echo.
echo Press any key to close this window.
pause >nul
