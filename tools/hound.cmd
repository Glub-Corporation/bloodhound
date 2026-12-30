@echo off
rem Starts tools/hound.blood, where the commands are explained:
rem     tools\hound.cmd run|new-user|check|selftest|package|build|slots
rem Blood takes the first Clang on the PATH, and many programs bring one that cannot link for Windows. So look for a
rem whole LLVM first, or take the one that BLOOD_CC already names.
setlocal
cd /d "%~dp0.."
if defined BLOOD_CC goto run
for %%f in ("%USERPROFILE%\scoop\apps\llvm\current\bin" "%ProgramFiles%\LLVM\bin") do if not defined BLOOD_CC if exist "%%~f\llvm-rc.exe" set "BLOOD_CC=%%~f\clang.exe"
:run
if "%~1"=="slots" (blood run tools/slots.blood) else (blood run tools/hound.blood -- %*)
