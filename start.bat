@echo off
start "Backend" cmd /k "cd Backend && dotnet run"
timeout /t 3
start "Frontend" cmd /k "cd Frontend && npm start"
start http://localhost:3000