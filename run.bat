@echo off
echo ========================================
echo DWS Project Manager - Local Setup
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Check if pnpm is installed
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] pnpm is not installed. Installing pnpm...
    npm install -g pnpm
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install pnpm!
        pause
        exit /b 1
    )
)

REM Check if .env file exists
if not exist ".env" (
    echo [WARNING] .env file not found!
    echo Please copy .env.example to .env and configure your environment variables.
    echo.
    echo Required variables:
    echo - DATABASE_URL (MongoDB connection string)
    echo - OPENAI_API_KEY (OpenAI API key)
    echo.
    pause
    exit /b 1
)

echo [1/4] Checking Node.js version...
node --version
echo.

echo [2/4] Installing dependencies...
pnpm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)
echo.

echo [3/4] Pushing database schema...
pnpm db:push
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to push database schema!
    echo Please check your DATABASE_URL in .env file.
    pause
    exit /b 1
)
echo.

echo [4/4] Starting development server...
echo.
echo ========================================
echo Server will start on http://localhost:3000
echo Press Ctrl+C to stop the server
echo ========================================
echo.

pnpm dev
