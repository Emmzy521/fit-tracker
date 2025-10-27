# PowerShell script to start the web app
Write-Host "Starting Fitness Tracker Web App..." -ForegroundColor Green
Set-Location "apps\web"
Write-Host "Current directory: $(Get-Location)" -ForegroundColor Yellow
Write-Host "Running: pnpm dev:minimal" -ForegroundColor Cyan
pnpm dev:minimal






