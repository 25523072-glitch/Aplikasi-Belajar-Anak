@echo off
cd /d "%~dp0"
if not exist storage mkdir storage
set "PHPBIN=D:\xampp\php\php.exe"
if not exist "%PHPBIN%" set "PHPBIN=php"
echo Buka http://127.0.0.1:8353/ di Chrome
"%PHPBIN%" -S 127.0.0.1:8353 -t public
pause
