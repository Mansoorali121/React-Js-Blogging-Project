@echo off
REM ===================================================================
REM Quick Diagram Conversion Batch Script
REM ===================================================================
REM This batch file provides quick shortcuts for diagram conversion
REM ===================================================================

echo.
echo ========================================
echo  Mermaid Diagram Converter
echo  Daily Blog Platform
echo ========================================
echo.

:MENU
echo Please select an option:
echo.
echo [1] Install Mermaid CLI
echo [2] Convert all diagrams to PNG
echo [3] Convert all diagrams to SVG
echo [4] Convert all diagrams to All formats (PNG, SVG, PDF)
echo [5] Convert with High Quality (3840x2160)
echo [6] Open output folder
echo [7] Exit
echo.

set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto INSTALL
if "%choice%"=="2" goto CONVERT_PNG
if "%choice%"=="3" goto CONVERT_SVG
if "%choice%"=="4" goto CONVERT_ALL
if "%choice%"=="5" goto CONVERT_HQ
if "%choice%"=="6" goto OPEN_FOLDER
if "%choice%"=="7" goto EXIT

echo Invalid choice! Please try again.
echo.
goto MENU

:INSTALL
echo.
echo Installing Mermaid CLI...
echo.
npm install -g @mermaid-js/mermaid-cli
echo.
echo Installation complete!
pause
goto MENU

:CONVERT_PNG
echo.
echo Converting diagrams to PNG...
echo.
powershell -ExecutionPolicy Bypass -File ".\convert-diagrams.ps1" -Format png
echo.
pause
goto MENU

:CONVERT_SVG
echo.
echo Converting diagrams to SVG...
echo.
powershell -ExecutionPolicy Bypass -File ".\convert-diagrams.ps1" -Format svg
echo.
pause
goto MENU

:CONVERT_ALL
echo.
echo Converting diagrams to all formats (PNG, SVG, PDF)...
echo.
powershell -ExecutionPolicy Bypass -File ".\convert-diagrams.ps1" -Format all
echo.
pause
goto MENU

:CONVERT_HQ
echo.
echo Converting diagrams to High Quality PNG (3840x2160)...
echo.
powershell -ExecutionPolicy Bypass -File ".\convert-diagrams.ps1" -Format png -Width 3840 -Height 2160
echo.
pause
goto MENU

:OPEN_FOLDER
echo.
echo Opening output folder...
explorer "..\images"
goto MENU

:EXIT
echo.
echo Thank you for using Diagram Converter!
echo.
exit
