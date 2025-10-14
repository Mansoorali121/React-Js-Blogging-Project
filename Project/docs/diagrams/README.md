# Daily Blog Platform - System Diagrams

## 📊 Overview

This directory contains comprehensive Software Requirement Specification (SRS) diagrams for the Daily Blog platform. These diagrams provide visual representations of the system architecture, workflows, and data structures.

## 📁 Available Diagrams

### 1. Use Case Diagram
**File**: `1-UseCase-Diagram.md`

Illustrates the interactions between different user roles and system functionalities.

**Contents**:
- Actor definitions (Visitor, Writer, Admin)
- System use cases
- Access control matrix
- Role-based permissions

**Use For**: Understanding user roles and feature accessibility

---

### 2. Admin Activity Diagram
**File**: `2-Admin-Activity-Diagram.md`

Shows the complete workflow and activities available to administrators.

**Contents**:
- User management workflows
- Content moderation processes
- Analytics viewing
- System configuration

**Use For**: Understanding admin panel workflows and decision points

---

### 3. Web Admin Activity Diagram
**File**: `3-Web-Admin-Activity-Diagram.md`

Focuses on the web-based administrative interface and backend interactions.

**Contents**:
- Authentication flows
- API endpoint interactions
- UI component workflows
- State management patterns

**Use For**: Frontend-backend integration understanding

---

### 4. Class Diagram
**File**: `4-Class-Diagram.md`

Illustrates the object-oriented structure of the system.

**Contents**:
- Domain models (User, Blog, Comment, etc.)
- Service layer classes
- Relationships and cardinality
- Methods and attributes
- Design patterns

**Use For**: Understanding code architecture and OOP design

---

### 5. Sequence Diagram
**File**: `5-Sequence-Diagram.md`

Shows interaction flows between components for various use cases.

**Contents**:
- User registration & authentication flow
- Blog creation & submission process
- Admin post approval workflow
- User role upgrade request sequence
- Blog interaction (like & comment) flow
- Search & filter sequence

**Use For**: Understanding system behavior and component interactions

---

### 6. Entity Relationship Diagram (ERD)
**File**: `6-Entity-Relationship-Diagram.md`

Shows the database schema and relationships between entities.

**Contents**:
- All database entities
- Relationships and cardinality
- Attributes and data types
- Primary and foreign keys
- Indexes and constraints

**Use For**: Database design and understanding data relationships

---

## 🚀 Quick Start

### Method 1: Using the Batch File (Easiest)

```batch
# Double-click or run:
convert-diagrams.bat
```

Then select from the menu:
1. Install Mermaid CLI (first time only)
2. Convert diagrams to your preferred format
3. Open output folder to view images

### Method 2: Using PowerShell Script

```powershell
# Convert to PNG (default)
.\convert-diagrams.ps1

# Convert to SVG
.\convert-diagrams.ps1 -Format svg

# Convert to all formats
.\convert-diagrams.ps1 -Format all

# High quality PNG for presentations
.\convert-diagrams.ps1 -Width 3840 -Height 2160

# Dark theme
.\convert-diagrams.ps1 -Theme dark
```

### Method 3: Manual Conversion

```powershell
# Install Mermaid CLI (one-time)
npm install -g @mermaid-js/mermaid-cli

# Navigate to diagrams directory
cd c:\Users\HASEEBKHAN2\Desktop\Projects\Blog_proj\Web_App_Template\Project\docs\diagrams

# Convert individual diagram
mmdc -i 1-UseCase-Diagram.md -o ../images/1-UseCase-Diagram.png

# Convert all diagrams
Get-ChildItem -Filter "*.md" | ForEach-Object { 
    mmdc -i $_.Name -o "../images/$($_.BaseName).png" 
}
```

### Method 4: Online Conversion

1. Open any `.md` file
2. Copy the content between \`\`\`mermaid and \`\`\`
3. Go to https://mermaid.live/
4. Paste the code
5. Download as PNG, SVG, or PDF

---

## 📋 Prerequisites

### For Automated Conversion:

1. **Node.js** (v14 or higher)
   - Download: https://nodejs.org/

2. **Mermaid CLI**
   ```powershell
   npm install -g @mermaid-js/mermaid-cli
   ```

3. **PowerShell** (Already included in Windows)

### For Manual Viewing:

1. **VS Code** with extensions:
   - Markdown Preview Mermaid Support
   - Mermaid Markdown Syntax Highlighting

2. **Web Browser** (to use Mermaid Live Editor)

---

## 📖 Output Formats

| Format | Extension | Best For | Quality | File Size |
|--------|-----------|----------|---------|-----------|
| PNG | `.png` | Documentation, Reports | Good | Medium |
| SVG | `.svg` | Web, Presentations | Excellent | Small |
| PDF | `.pdf` | Official Documents | Excellent | Large |

### Recommended Usage:

- **For Documentation**: PNG (1920x1080)
- **For Web**: SVG (scalable, small file size)
- **For Presentations**: PNG (3840x2160, high quality)
- **For Print**: PDF or high-res PNG

---

## 🎨 Customization Options

### Theme Options:
- `default` - Clean white background
- `dark` - Dark mode theme
- `forest` - Green-tinted theme
- `neutral` - Minimal grayscale

### Size Presets:

```powershell
# Standard HD (1920x1080)
.\convert-diagrams.ps1 -Width 1920 -Height 1080

# Full HD (1920x1080)
.\convert-diagrams.ps1 -Width 1920 -Height 1080

# 2K (2560x1440)
.\convert-diagrams.ps1 -Width 2560 -Height 1440

# 4K (3840x2160)
.\convert-diagrams.ps1 -Width 3840 -Height 2160

# Square (for social media)
.\convert-diagrams.ps1 -Width 2048 -Height 2048
```

---

## 📂 Output Structure

After conversion, images will be saved in:

```
Project/
├── docs/
│   ├── diagrams/              # Source markdown files
│   │   ├── 1-UseCase-Diagram.md
│   │   ├── 2-Admin-Activity-Diagram.md
│   │   ├── 3-Web-Admin-Activity-Diagram.md
│   │   ├── 4-Class-Diagram.md
│   │   ├── 5-Sequence-Diagram.md
│   │   └── 6-Entity-Relationship-Diagram.md
│   │
│   └── images/                # Generated image files
│       ├── 1-UseCase-Diagram.png
│       ├── 1-UseCase-Diagram.svg
│       ├── 2-Admin-Activity-Diagram.png
│       ├── 2-Admin-Activity-Diagram.svg
│       └── ...
```

---

## 🔧 Troubleshooting

### Error: "mmdc command not found"
**Solution**: Install Mermaid CLI
```powershell
npm install -g @mermaid-js/mermaid-cli
```

### Error: "Puppeteer not found"
**Solution**: Reinstall with force flag
```powershell
npm install -g @mermaid-js/mermaid-cli --force
```

### Error: "Diagram too large"
**Solution**: Increase viewport size
```powershell
.\convert-diagrams.ps1 -Width 3840 -Height 2160
```

### Error: "Execution policy" on PowerShell
**Solution**: Run PowerShell as Administrator
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Or bypass for single execution:
```powershell
powershell -ExecutionPolicy Bypass -File .\convert-diagrams.ps1
```

### Diagram not rendering properly
**Solution**: 
1. Check Mermaid syntax in source file
2. Test at https://mermaid.live/
3. Update Mermaid CLI: `npm update -g @mermaid-js/mermaid-cli`

---

## 📚 Additional Resources

### Mermaid Documentation
- Official Docs: https://mermaid.js.org/
- Live Editor: https://mermaid.live/
- GitHub: https://github.com/mermaid-js/mermaid

### Tools & Extensions
- **VS Code**: Markdown Preview Mermaid Support
- **Chrome Extension**: Mermaid Diagrams
- **Online Converter**: https://kroki.io/

### Learning Resources
- Mermaid Syntax Guide: https://mermaid.js.org/intro/
- Diagram Examples: https://mermaid.js.org/ecosystem/integrations.html

---

## 🤝 Contributing

To add or modify diagrams:

1. Edit the `.md` file in the `diagrams/` directory
2. Update the Mermaid code between \`\`\`mermaid tags
3. Test at https://mermaid.live/
4. Run conversion script to generate new images
5. Commit both the `.md` source and generated images

---

## 📝 Diagram Maintenance

### Updating Diagrams

1. **Edit Source**: Modify the `.md` file
2. **Validate**: Test at mermaid.live
3. **Regenerate**: Run `convert-diagrams.bat` or `.ps1`
4. **Review**: Check generated images
5. **Commit**: Add both source and images to git

### Version Control

- ✅ **DO** commit source `.md` files
- ✅ **DO** commit generated images
- ✅ **DO** update README when adding diagrams
- ❌ **DON'T** commit temporary files
- ❌ **DON'T** modify images directly (edit source instead)

---

## 🎯 Use Cases

### For Developers
- Understanding system architecture
- Planning new features
- Code documentation
- Onboarding new team members

### For Project Managers
- System overview presentations
- Feature planning
- Stakeholder communication
- Technical documentation

### For Designers
- User flow understanding
- Feature interaction mapping
- Role-based access visualization

### For Documentation
- Technical specifications
- API documentation
- User manuals
- Training materials

---

## 📄 License

These diagrams are part of the Daily Blog Platform project and follow the same license as the main project.

---

## 📧 Support

For questions or issues with diagrams:
1. Check the troubleshooting section above
2. Refer to DIAGRAM_CONVERSION_GUIDE.md
3. Visit Mermaid documentation
4. Contact the development team

---

**Last Updated**: October 7, 2025
**Version**: 1.0.0
**Diagram Count**: 6
