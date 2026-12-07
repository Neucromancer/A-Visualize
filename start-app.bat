@echo off
setlocal
set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend\project1"
set "FRONTEND_DIR=%ROOT_DIR%frontend\sum-two-number"

echo ==================================================
echo   Project I - A* ^& Bidirectional A* Visualizer
echo ==================================================
echo.

if not exist "%FRONTEND_DIR%\node_modules\" (
    echo [1/3] Chua thay node_modules, dang chay npm install...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 (
        echo [LOI] Khong the cai dat thu vien Frontend. Kiem tra lai Node.js.
        popd
        pause
        exit /b 1
    )
    popd
) else (
    echo [1/3] Da co node_modules, bo qua npm install.
)

netstat -ano | findstr /C:":8080 " | findstr /C:"LISTENING" >nul 2>&1
if errorlevel 1 (
    echo [2/3] Dang khoi dong Backend Spring Boot - port 8080...
    if exist "%BACKEND_DIR%\mvnw.cmd" (
        start "Project I - Backend (8080)" /D "%BACKEND_DIR%" cmd /k "mvnw.cmd spring-boot:run"
    ) else (
        start "Project I - Backend (8080)" /D "%BACKEND_DIR%" cmd /k "mvn spring-boot:run"
    )
) else (
    echo [2/3] Backend dang chay san tren port 8080.
)

netstat -ano | findstr /C:":3000 " | findstr /C:"LISTENING" >nul 2>&1
if errorlevel 1 (
    echo [3/3] Dang khoi dong Frontend React - port 3000...
    start "Project I - Frontend (3000)" /D "%FRONTEND_DIR%" cmd /k "npm start"
) else (
    echo [3/3] Frontend dang chay san tren port 3000, dang mo trinh duyet...
    start "" "http://localhost:3000"
)

echo.
echo Hoan tat khoi dong:
echo - Backend:  http://localhost:8080
echo - Frontend: http://localhost:3000
echo.
timeout /t 2 /nobreak >nul
exit /b 0
