@echo off
title SB Stocks - GitHub Push Script
echo ======================================================
echo          SB Stocks - GitHub Repository Pusher         
echo ======================================================
echo.

:: Check if git is installed
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not found in your system PATH.
    echo Please install Git from https://git-scm.com/ and try again.
    echo.
    pause
    exit /b
)

echo [1/5] Initializing local Git repository...
if not exist .git (
    git init
) else (
    echo Repository already initialized.
)
echo.

echo [2/5] Adding project files...
git add .
echo.

echo [3/5] Creating commit...
git commit -m "Initial commit of SB Stocks paper trading platform"
echo.

echo [4/5] Setting default branch to main...
git branch -M main
echo.

echo [5/5] Remote GitHub setup...
echo Please enter your GitHub Repository URL.
echo (Example: https://github.com/your-username/sb-stocks.git)
echo.
set /p repo_url="Repository URL: "

if "%repo_url%"=="" (
    echo.
    echo [ERROR] Repository URL cannot be empty.
    echo.
    pause
    exit /b
)

:: Remove existing origin if it exists to prevent errors
git remote remove origin >nul 2>&1
git remote add origin %repo_url%
echo.

echo Pushing code to GitHub...
git push -u origin main
echo.

echo ======================================================
echo Push attempt completed! Review any messages above.
echo ======================================================
pause
