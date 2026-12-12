@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist node_modules (
  echo 首次启动，正在安装依赖...
  call npm install
  if errorlevel 1 (
    echo 依赖安装失败，请检查 Node.js 与网络。
    pause
    exit /b 1
  )
)

if not exist dist (
  echo 首次构建...
  call npm run build
  if errorlevel 1 (
    echo 构建失败，请检查 Node.js 版本与依赖。
    pause
    exit /b 1
  )
) else (
  echo 使用已有 dist；改了源码请先执行 npm run build 再双击本文件。
)

start "lingnan-feiyi-preview" cmd /k "npm run preview -- --port 4173"
timeout /t 4 /nobreak >nul
start "" "http://localhost:4173/"
exit /b 0
