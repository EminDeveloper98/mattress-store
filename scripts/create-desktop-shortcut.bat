@echo off
REM Wrapper to run the PowerShell shortcut creator with a liberal execution policy.
REM Usage: double-click this .bat or run from cmd. To specify a custom exe path, pass it as the first argument.

set SCRIPT_DIR=%~dp0
set PS1=%SCRIPT_DIR%create-desktop-shortcut.ps1

if "%1"=="" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -TargetPath "%~1" -Force
)

pause
