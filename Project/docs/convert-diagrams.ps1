# ===================================================================
# Mermaid Diagram Conversion Script
# ===================================================================
# This script converts all Mermaid diagrams to images (PNG, SVG, PDF)
# Author: Daily Blog Platform
# Date: October 7, 2025
# ===================================================================

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("png", "svg", "pdf", "all")]
    [string]$Format = "png",
    
    [Parameter(Mandatory=$false)]
    [int]$Width = 1920,
    
    [Parameter(Mandatory=$false)]
    [int]$Height = 1080,
    
    [Parameter(Mandatory=$false)]
    [ValidateSet("default", "forest", "dark", "neutral")]
    [string]$Theme = "default",
    
    [Parameter(Mandatory=$false)]
    [string]$BackgroundColor = "#ffffff"
)

# ===================================================================
# Configuration
# ===================================================================

$ProjectRoot = "c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project"
$DiagramsPath = Join-Path $ProjectRoot "docs\diagrams"
$OutputPath = Join-Path $ProjectRoot "docs\images"

# ===================================================================
# Helper Functions
# ===================================================================

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Header {
    Write-Host ""
    Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║        Mermaid Diagram Conversion Tool                    ║" -ForegroundColor Cyan
    Write-Host "║        Daily Blog Platform - Diagram Generator            ║" -ForegroundColor Cyan
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
}

function Test-MermaidCLI {
    Write-ColorOutput "Checking for Mermaid CLI..." "Yellow"
    
    try {
        $version = mmdc --version 2>&1
        Write-ColorOutput "✓ Mermaid CLI found: $version" "Green"
        return $true
    }
    catch {
        Write-ColorOutput "✗ Mermaid CLI not found!" "Red"
        Write-ColorOutput ""
        Write-ColorOutput "Please install Mermaid CLI using:" "Yellow"
        Write-ColorOutput "  npm install -g @mermaid-js/mermaid-cli" "Cyan"
        Write-ColorOutput ""
        Write-ColorOutput "Or using this PowerShell command:" "Yellow"
        Write-ColorOutput "  npm install -g @mermaid-js/mermaid-cli --force" "Cyan"
        Write-ColorOutput ""
        return $false
    }
}

function Initialize-OutputDirectory {
    if (-not (Test-Path $OutputPath)) {
        Write-ColorOutput "Creating output directory: $OutputPath" "Yellow"
        New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
        Write-ColorOutput "✓ Output directory created" "Green"
    } else {
        Write-ColorOutput "✓ Output directory exists: $OutputPath" "Green"
    }
}

function Get-DiagramFiles {
    Write-ColorOutput ""
    Write-ColorOutput "Scanning for diagram files..." "Yellow"
    
    $files = Get-ChildItem -Path $DiagramsPath -Filter "*.md" | Where-Object {
        $_.Name -notlike "README*"
    }
    
    if ($files.Count -eq 0) {
        Write-ColorOutput "✗ No diagram files found in: $DiagramsPath" "Red"
        return @()
    }
    
    Write-ColorOutput "✓ Found $($files.Count) diagram file(s)" "Green"
    return $files
}

function Convert-Diagram {
    param(
        [System.IO.FileInfo]$File,
        [string]$OutputFormat
    )
    
    $inputFile = $File.FullName
    $outputFile = Join-Path $OutputPath "$($File.BaseName).$OutputFormat"
    
    Write-ColorOutput "  Converting: $($File.Name) → $($File.BaseName).$OutputFormat" "Cyan"
    
    try {
        if ($OutputFormat -eq "svg") {
            # SVG doesn't need width/height
            mmdc -i $inputFile -o $outputFile -t $Theme 2>&1 | Out-Null
        } else {
            # PNG and PDF need dimensions
            mmdc -i $inputFile -o $outputFile -w $Width -H $Height -b $BackgroundColor -t $Theme 2>&1 | Out-Null
        }
        
        if ($LASTEXITCODE -eq 0) {
            $fileSize = (Get-Item $outputFile).Length
            $fileSizeKB = [math]::Round($fileSize / 1KB, 2)
            Write-ColorOutput "    ✓ Success! Size: $fileSizeKB KB" "Green"
            return $true
        } else {
            Write-ColorOutput "    ✗ Conversion failed!" "Red"
            return $false
        }
    }
    catch {
        Write-ColorOutput "    ✗ Error: $($_.Exception.Message)" "Red"
        return $false
    }
}

function Show-Summary {
    param(
        [int]$Total,
        [int]$Success,
        [int]$Failed,
        [double]$Duration
    )
    
    Write-Host ""
    Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                  Conversion Summary                        ║" -ForegroundColor Cyan
    Write-Host "╠════════════════════════════════════════════════════════════╣" -ForegroundColor Cyan
    Write-Host "║  Total Files:      $Total                                      ║" -ForegroundColor White
    Write-Host "║  Successful:       " -NoNewline -ForegroundColor White
    Write-Host "$Success" -NoNewline -ForegroundColor Green
    Write-Host "                                      ║" -ForegroundColor White
    Write-Host "║  Failed:           " -NoNewline -ForegroundColor White
    Write-Host "$Failed" -NoNewline -ForegroundColor $(if ($Failed -gt 0) { "Red" } else { "Green" })
    Write-Host "                                      ║" -ForegroundColor White
    Write-Host "║  Duration:         $([math]::Round($Duration, 2)) seconds                        ║" -ForegroundColor White
    Write-Host "║  Output Location:  $OutputPath  ║" -ForegroundColor White
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
}

# ===================================================================
# Main Execution
# ===================================================================

Write-Header

# Display configuration
Write-ColorOutput "Configuration:" "Yellow"
Write-ColorOutput "  Format:           $Format" "White"
Write-ColorOutput "  Dimensions:       ${Width}x${Height}" "White"
Write-ColorOutput "  Theme:            $Theme" "White"
Write-ColorOutput "  Background:       $BackgroundColor" "White"
Write-ColorOutput "  Diagrams Path:    $DiagramsPath" "White"
Write-ColorOutput "  Output Path:      $OutputPath" "White"
Write-Host ""

# Check prerequisites
if (-not (Test-MermaidCLI)) {
    exit 1
}

# Initialize output directory
Initialize-OutputDirectory

# Get diagram files
$diagramFiles = Get-DiagramFiles
if ($diagramFiles.Count -eq 0) {
    exit 1
}

# Start conversion
Write-ColorOutput ""
Write-ColorOutput "Starting conversion..." "Yellow"
Write-ColorOutput "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" "Cyan"

$startTime = Get-Date
$successCount = 0
$failedCount = 0

# Determine formats to convert
$formats = if ($Format -eq "all") {
    @("png", "svg", "pdf")
} else {
    @($Format)
}

foreach ($file in $diagramFiles) {
    Write-ColorOutput ""
    Write-ColorOutput "Processing: $($file.Name)" "Magenta"
    
    foreach ($fmt in $formats) {
        $result = Convert-Diagram -File $file -OutputFormat $fmt
        if ($result) {
            $successCount++
        } else {
            $failedCount++
        }
    }
}

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

# Show summary
$totalConversions = $diagramFiles.Count * $formats.Count
Show-Summary -Total $totalConversions -Success $successCount -Failed $failedCount -Duration $duration

# Open output directory
if ($successCount -gt 0) {
    $openFolder = Read-Host "Would you like to open the output folder? (Y/N)"
    if ($openFolder -eq "Y" -or $openFolder -eq "y") {
        Start-Process explorer.exe $OutputPath
    }
}

# Exit with appropriate code
exit $(if ($failedCount -gt 0) { 1 } else { 0 })
