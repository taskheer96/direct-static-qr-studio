# Direct Static QR Studio

A 100% client-side, zero-dependency-build static QR code generator and brand customization studio. Unlike dynamic QR SaaS platforms that wrap destinations in expiring redirect URLs, **Direct Static QR Studio** encodes your exact payload directly into ISO/IEC 18004 matrix modules in the browser.

## Key Features

- **Permanent, Zero-Redirect Encoding:** Writes raw URLs or text directly into the QR matrix with no tracking wrappers, middleman servers, or subscription expirations.
- **100% Browser-Local Privacy:** All matrix generation, image resizing, and vector/raster exports happen locally on your device.
- **Logo & Brand Style Studio:**
  - **Center Business Logo:** Drag-and-drop PNG, JPG, SVG, or WebP logos with automatic quiet-zone clearing, adjustable scale (`16%–27%`), and `Circle`, `Rounded`, or `Square` framing badges. Enforces High (`H`) error correction when a logo is active.
  - **Custom Geometry:** Mix and match `Rounded`, `Circle`, or `Square` finder eyes with `Squircle`, `Dots`, or `Classic` data modules.
  - **Curated Themes & Palette Picker:** Customize body dots, background, outer eye, and inner pupil colors—or apply one-click themes (*Snack Gold*, *Classic Ink*, *Royal Indigo*, *Botanical*, *Espresso*, *Crimson*).
  - **Live Contrast Verification:** Real-time WCAG contrast ratio badge (`>= 4.5:1` check) to ensure reliable optical scanning across custom palettes.
- **Print-Ready Exports:**
  - **High-Res PNG:** Crisp `2048×2048px` raster export with a 4-module quiet zone.
  - **Vector SVG:** Infinite-scale `1024×1024` vector export with embedded clip-paths for center logos.
- **Configurable Error Correction:** Switch between `L` (7%), `M` (15%), `Q` (25%), and `H` (30%) resilience levels.

## Quick Start

No build tools, bundlers, or package installations are required. Open `index.html` directly in any modern browser, or deploy the repository directly to GitHub Pages.

## Built With

- [Tailwind CSS (CDN)](https://tailwindcss.com/)
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)
- Vanilla HTML5 Canvas & SVG

## License

MIT
