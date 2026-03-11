@echo off
echo Запуск системы продажи матрасов...
echo.

REM Проверяем наличие Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Ошибка: Node.js не установлен!
    echo Пожалуйста, установите Node.js с https://nodejs.org/
    pause
    exit /b 1
)

REM Проверяем наличие Yarn
yarn --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Ошибка: Yarn не установлен!
    echo Установка Yarn...
    npm install -g yarn
    if %errorlevel% neq 0 (
        echo Ошибка установки Yarn!
        pause
        exit /b 1
    )
)

REM Устанавливаем зависимости если нужно
if not exist "node_modules" (
    echo Установка зависимостей...
    yarn install
    if %errorlevel% neq 0 (
        echo Ошибка установки зависимостей!
        pause
        exit /b 1
    )
)

echo Запуск приложения...
yarn dev

pause


