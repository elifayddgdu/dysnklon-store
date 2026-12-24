@echo off
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js kurulu degil. https://nodejs.org adresinden kurup tekrar calistirin.
  goto son
)

echo.
echo 1. Firebase sayfasinda kod kutusunun sag altindaki KOPYALA simgesine basin.
echo 2. Sonra bu pencereye donup bir tusa basin.
pause >nul

node scripts\firebase-ayar.mjs
if errorlevel 1 goto son

echo.
echo Paketler kuruluyor, birkac dakika surebilir...
call npm install
if errorlevel 1 goto hata

echo.
echo Tarayicida Firebase hesabinizla giris yapin...
call npx firebase-tools login
if errorlevel 1 goto hata

echo.
echo Guvenlik kurallari yukleniyor...
call npx firebase-tools deploy --only "firestore:rules,firestore:indexes"
if errorlevel 1 goto hata

echo.
echo Site baslatiliyor: http://localhost:3000  (kapatmak icin Ctrl+C)
call npm run dev
goto son

:hata
echo.
echo Bir adim hata verdi. Bu pencerenin ekran goruntusunu gonderin.

:son
pause
