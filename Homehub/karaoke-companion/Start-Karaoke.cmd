@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 companion.py
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Install Python 3.11 or later from python.org, then run this again.
    pause
    exit /b 1
  )
  python companion.py
)
pause
