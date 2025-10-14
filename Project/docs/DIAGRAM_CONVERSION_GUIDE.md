# Converting Mermaid Diagrams to Images

## Overview
This guide explains multiple methods to convert the Mermaid diagrams in this project into image files (PNG, SVG, PDF).

## Method 1: Using Mermaid CLI (Recommended for Automation)

### Installation

```powershell
# Install Node.js (if not already installed)
# Download from: https://nodejs.org/

# Install Mermaid CLI globally
npm install -g @mermaid-js/mermaid-cli
```

### Usage

```powershell
# Navigate to the diagrams directory
cd "c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project\docs\diagrams"

# Convert a single diagram to PNG
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.png

# Convert a single diagram to SVG (better quality, scalable)
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.svg

# Convert a single diagram to PDF
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.pdf

# Convert all diagrams at once (PNG)
Get-ChildItem -Filter "*.md" | ForEach-Object { mmdc -i $_.Name -o "$($_.BaseName).png" }

# Convert all diagrams at once (SVG)
Get-ChildItem -Filter "*.md" | ForEach-Object { mmdc -i $_.Name -o "$($_.BaseName).svg" }
```

### Advanced Options

```powershell
# High resolution PNG (for presentations)
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.png -w 2400 -H 1600

# Custom background color
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.png -b "#ffffff"

# Custom theme (dark, forest, default, neutral)
mmdc -i 1-UseCase-Diagram.md -o 1-UseCase-Diagram.png -t dark
```

## Method 2: Using Online Tools (Easiest for Quick Conversions)

### Mermaid Live Editor
1. Visit: https://mermaid.live/
2. Copy the Mermaid code from any `.md` file (content between \`\`\`mermaid and \`\`\`)
3. Paste into the editor
4. Click the download button (PNG, SVG, or PDF options available)

### Other Online Tools
- **Mermaid.ink**: https://mermaid.ink/
- **Kroki**: https://kroki.io/

## Method 3: Using VS Code Extensions

### Install Extension
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "Markdown Preview Mermaid Support"
4. Install the extension

### Convert Diagrams
1. Open any `.md` file with diagrams
2. Press `Ctrl+Shift+V` to open preview
3. Right-click on the diagram → "Copy Image" or use screenshot tool
4. Or use "Markdown PDF" extension to export entire document

### Recommended Extensions
- **Markdown Preview Mermaid Support** (by Matt Bierner)
- **Mermaid Markdown Syntax Highlighting** (by Bpruitt-goddard)
- **Markdown PDF** (by yzane) - Export entire markdown to PDF

## Method 4: Using Playwright (Programmatic Conversion)

### Setup Script
```javascript
// convert-diagrams.js
const playwright = require('playwright');
const fs = require('fs');
const path = require('path');

async function convertMermaidToImage(mermaidCode, outputPath) {
    const browser = await playwright.chromium.launch();
    const page = await browser.newPage();
    
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
        </head>
        <body>
            <div class="mermaid">
                ${mermaidCode}
            </div>
            <script>
                mermaid.initialize({ startOnLoad: true, theme: 'default' });
            </script>
        </body>
        </html>
    `;
    
    await page.setContent(html);
    await page.waitForSelector('.mermaid svg');
    
    const element = await page.$('.mermaid');
    await element.screenshot({ path: outputPath });
    
    await browser.close();
}

// Usage
const diagramFiles = fs.readdirSync('./').filter(f => f.endsWith('.md'));
// Process each file...
```

## Method 5: Using Docker (No Local Installation)

```powershell
# Pull the Mermaid CLI Docker image
docker pull minlag/mermaid-cli

# Convert a diagram
docker run --rm -v ${PWD}:/data minlag/mermaid-cli -i /data/1-UseCase-Diagram.md -o /data/1-UseCase-Diagram.png
```

## Method 6: Using Python with Playwright

```python
# install: pip install playwright mermaid-py
from playwright.sync_api import sync_playwright

def convert_mermaid_to_png(input_file, output_file):
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Extract mermaid code
    start = content.find('```mermaid')
    end = content.find('```', start + 10)
    mermaid_code = content[start+10:end].strip()
    
    # Generate image using playwright
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        # ... conversion logic
```

## Recommended Workflow for This Project

### Step 1: Install Mermaid CLI
```powershell
npm install -g @mermaid-js/mermaid-cli
```

### Step 2: Create Output Directory
```powershell
cd "c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project\docs"
mkdir images
```

### Step 3: Convert All Diagrams
```powershell
cd diagrams

# Convert to PNG (for documentation)
Get-ChildItem -Filter "*.md" | ForEach-Object { 
    mmdc -i $_.Name -o "../images/$($_.BaseName).png" -w 1920 -H 1080 -b "#ffffff"
}

# Convert to SVG (for web/print)
Get-ChildItem -Filter "*.md" | ForEach-Object { 
    mmdc -i $_.Name -o "../images/$($_.BaseName).svg"
}
```

## Troubleshooting

### Error: Puppeteer Not Found
```powershell
# Reinstall with puppeteer
npm install -g @mermaid-js/mermaid-cli --force
```

### Error: Diagram Too Large
```powershell
# Increase viewport size
mmdc -i diagram.md -o diagram.png -w 3840 -H 2160
```

### Error: Fonts Not Rendering
```powershell
# Install system fonts
# On Windows, Mermaid uses system fonts by default
# Ensure Arial, Verdana, or similar fonts are installed
```

## Output Format Comparison

| Format | Use Case | Pros | Cons |
|--------|----------|------|------|
| PNG | Documentation, Reports | Universal support, Easy to share | Fixed resolution, Larger files |
| SVG | Web, Print | Scalable, Small files | Limited tool support |
| PDF | Official documents | Professional, Preserves quality | Larger files |

## Quality Settings

### For Presentations (High Quality)
```powershell
mmdc -i diagram.md -o diagram.png -w 3840 -H 2160 -b "#ffffff"
```

### For Web (Optimized)
```powershell
mmdc -i diagram.md -o diagram.svg
```

### For Documentation (Balanced)
```powershell
mmdc -i diagram.md -o diagram.png -w 1920 -H 1080
```

## Batch Conversion Script

Save this as `convert-all-diagrams.ps1`:

```powershell
# Convert all Mermaid diagrams to images
param(
    [string]$Format = "png",
    [int]$Width = 1920,
    [int]$Height = 1080
)

$DiagramsPath = "c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project\docs\diagrams"
$OutputPath = "c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project\docs\images"

# Create output directory if not exists
if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath | Out-Null
}

# Convert each diagram
Get-ChildItem -Path $DiagramsPath -Filter "*.md" | ForEach-Object {
    $inputFile = $_.FullName
    $outputFile = Join-Path $OutputPath "$($_.BaseName).$Format"
    
    Write-Host "Converting $($_.Name)..." -ForegroundColor Cyan
    
    if ($Format -eq "svg") {
        mmdc -i $inputFile -o $outputFile
    } else {
        mmdc -i $inputFile -o $outputFile -w $Width -H $Height -b "#ffffff"
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Successfully converted to $outputFile" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to convert $($_.Name)" -ForegroundColor Red
    }
}

Write-Host "`nConversion complete! Images saved to: $OutputPath" -ForegroundColor Green
```

### Usage:
```powershell
# Convert to PNG
.\convert-all-diagrams.ps1

# Convert to SVG
.\convert-all-diagrams.ps1 -Format svg

# High resolution PNG
.\convert-all-diagrams.ps1 -Width 3840 -Height 2160
```

## Integration with Documentation

After conversion, update your main documentation to reference the images:

```markdown
# System Architecture

## Use Case Diagram
![Use Case Diagram](./images/1-UseCase-Diagram.png)

## Admin Activity Diagram
![Admin Activity Diagram](./images/2-Admin-Activity-Diagram.png)

## Class Diagram
![Class Diagram](./images/4-Class-Diagram.png)
```

## Automated CI/CD Integration

### GitHub Actions Workflow
```yaml
name: Generate Diagrams

on:
  push:
    paths:
      - 'docs/diagrams/*.md'

jobs:
  convert:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install -g @mermaid-js/mermaid-cli
      - run: |
          mkdir -p docs/images
          cd docs/diagrams
          for file in *.md; do
            mmdc -i "$file" -o "../images/${file%.md}.png"
          done
      - uses: actions/upload-artifact@v2
        with:
          name: diagrams
          path: docs/images/
```

## Best Practices

1. **Version Control**: Keep both `.md` and image files in git
2. **Naming Convention**: Use consistent naming (e.g., `1-UseCase-Diagram`)
3. **Documentation**: Always include diagram descriptions
4. **Quality**: Use SVG for web, high-res PNG for print
5. **Automation**: Use scripts for batch conversions
6. **Backup**: Keep original Mermaid code in markdown files

## Additional Resources

- Mermaid Documentation: https://mermaid.js.org/
- Mermaid CLI GitHub: https://github.com/mermaid-js/mermaid-cli
- Mermaid Live Editor: https://mermaid.live/
- VS Code Mermaid Extensions: https://marketplace.visualstudio.com/search?term=mermaid
