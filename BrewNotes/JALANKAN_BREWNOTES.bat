@echo off
setlocal
cd /d "%~dp0"
echo ======================================
echo          BREWNOTES - SETUP
echo ======================================
if not exist package.json (
  echo ERROR: package.json tidak ditemukan.
  pause
  exit /b 1
)
echo.
echo [1/2] Memasang dependency versi yang kompatibel dengan Expo SDK 58...
call npm install
if errorlevel 1 (
  echo.
  echo Instalasi gagal. Salin pesan error dan kirimkan untuk diperiksa.
  pause
  exit /b 1
)
echo.
echo [2/2] Menjalankan Expo...
call npx expo start -c
pause
