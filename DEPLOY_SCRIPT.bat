@echo off
echo =====================================================
echo Smart Internship & Placement Management System
echo Railway.app Deployment Script
echo =====================================================
echo.

echo [1/6] Checking Git installation...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Git is not installed!
    echo Please download and install Git from: https://git-scm.com/download/win
    pause
    exit /b 1
)
echo SUCCESS: Git is installed
echo.

echo [2/6] Initializing Git repository...
cd "Smart Internship & Placement Management System"
if not exist .git (
    git init
    echo SUCCESS: Git repository initialized
) else (
    echo INFO: Git repository already exists
)
echo.

echo [3/6] Adding all files to Git...
git add .
if %errorlevel% neq 0 (
    echo ERROR: Failed to add files to Git
    pause
    exit /b 1
)
echo SUCCESS: Files added to Git
echo.

echo [4/6] Committing files...
git commit -m "Ready for Railway deployment - Complete PL/SQL System"
if %errorlevel% neq 0 (
    echo ERROR: Failed to commit files
    pause
    exit /b 1
)
echo SUCCESS: Files committed
echo.

echo [5/6] Checking for GitHub remote...
git remote -v | findstr "origin" >nul
if %errorlevel% neq 0 (
    echo INFO: No GitHub remote found
    echo.
    echo Please create a GitHub repository at: https://github.com/new
    echo Repository name: placement-system
    echo.
    set /p github_url="Enter your GitHub repository URL: "
    git remote add origin %github_url%
    if %errorlevel% neq 0 (
        echo ERROR: Failed to add GitHub remote
        pause
        exit /b 1
    )
    echo SUCCESS: GitHub remote added
) else (
    echo INFO: GitHub remote already exists
)
echo.

echo [6/6] Pushing to GitHub...
git branch -M main
git push -u origin main
if %errorlevel% neq 0 (
    echo ERROR: Failed to push to GitHub
    echo Please check your GitHub credentials
    pause
    exit /b 1
)
echo SUCCESS: Code pushed to GitHub
echo.

echo =====================================================
echo DEPLOYMENT PREPARATION COMPLETE!
echo =====================================================
echo.
echo Next steps:
echo 1. Go to https://railway.app
echo 2. Click "New Project" -> "Deploy from GitHub repo"
echo 3. Select your placement-system repository
echo 4. Add environment variables (see .env file)
echo 5. Click "Deploy Now"
echo 6. Initialize database with placement_system_railway.sql
echo.
echo Your Railway Database Credentials:
echo Host: centerbeam.proxy.rlwy.net
echo Port: 26616
echo Database: railway
echo User: root
echo Password: GUZgIFVKucDmBURIGRvbShuVBoyLZpmI
echo.
echo Press any key to open Railway.app...
pause >nul
start https://railway.app

echo =====================================================
echo DEPLOYMENT SCRIPT COMPLETED
echo =====================================================
pause
