# Icon Assets

This directory should contain the extension icon file: `icon128.png`

## Quick Start

**Option 1: Use the HTML generator (easiest)**
1. Open `generate-icon.html` in your browser
2. Click "Download icon128.png"
3. Save the file in this directory

**Option 2: Convert the SVG**
1. Use an online tool like [CloudConvert](https://cloudconvert.com/svg-to-png) or [Convertio](https://convertio.co/svg-png/)
2. Upload `icon.svg` and convert to PNG at 128x128 pixels
3. Save as `icon128.png` in this directory

**Option 3: Use image editing software**
- Open `icon.svg` in GIMP, Photoshop, or similar
- Export as PNG at 128x128 pixels
- Save as `icon128.png` in this directory

**Option 4: Command line (ImageMagick)**
```bash
magick icon.svg -resize 128x128 icon128.png
```

## Icon Requirements

- Size: 128x128 pixels (required for Chrome Web Store)
- Format: PNG
- File name: `icon128.png`

The icon should be placed in this directory and will be referenced in `manifest.json`.

## Note

The extension will work without the icon, but Chrome will show a default icon. For best results and Chrome Web Store submission, include the icon file.

