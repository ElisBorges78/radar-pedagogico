@echo off
title Intranet IEMA - Iniciando...
echo ========================================
echo    INTRANET IEMA - Iniciando servicos
echo ========================================
echo.

:: Iniciar banco de dados local em segundo plano
echo [1/2] Iniciando banco de dados local...
start "Banco de Dados IEMA" /min /D "%~dp0..\pocketbase" pocketbase.exe serve --http="0.0.0.0:8090"

:: Aguardar banco de dados inicializar
timeout /t 3 /nobreak > nul

:: Iniciar portal
echo [2/2] Iniciando portal da intranet...
cd /D "%~dp0app"

:: Verificar se as dependencias foram instaladas
if not exist "node_modules" (
    echo Instalando dependencias pela primeira vez (necessario internet)...
    npm install
)

:: Iniciar em modo de producao
npm run preview

pause
