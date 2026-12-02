<div align="center">

<img src="favicon.svg" alt="Direct Static QR Studio Logo" width="76" height="76" />

# Direct Static QR Studio

**Zero-redirect, permanent ISO/IEC 18004 static QR code studio with custom brand geometry, WCAG contrast verification, and center logo framing.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0f172a?style=for-the-badge&logo=github)](https://taskheer96.github.io/direct-static-qr-studio/)
[![Standard](https://img.shields.io/badge/ISO%2FIEC-18004-10b981?style=for-the-badge)](https://www.iso.org/standard/62021.html)
[![Client-Side](https://img.shields.io/badge/100%25-Client--Side-4f46e5?style=for-the-badge)](#why-direct-static-qr)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](LICENSE)

[Launch Studio](https://taskheer96.github.io/direct-static-qr-studio/) · [Report an Issue](https://github.com/taskheer96/direct-static-qr-studio/issues) · [Request a Feature](https://github.com/taskheer96/direct-static-qr-studio/issues)

</div>

---

## Why Direct Static QR?

Most online QR generators create **"dynamic" redirect QR coder** that route scanners through a third-party short-URL server—which breaks permanently when a free trial expires, a subscription lapses, or a service shuts down.

**Direct Static QR Studio** encodes your raw destination string directly into the QR matrix inside your browser. Once exported and printed, your QR code works forever with zero external dependencies.

| Capability | Dynamic SaaS QR Generators | Direct Static QR Studio |
| :--- | :---: | :---: |
| **Direct Payload Encoding (No Redirects)** | ❌ Wrapped in short links | ✅ Encoded directly in matrix |
| **Expiration / Subscription Cutoff** | ❌ Expires on trial/plan end | ✅ Permanent — never expires |
| **Data & Logo Privacy** | ❌ Uploaded to cloud servers | ✅ 100% browser-local execution |
| **Custom Eyes, Modules & Brand Themes** | ⚠️ Often paywalled | ✅ Built-in & unlimited |
| **2048px PNG & Print-Ready Vector SVG** | ⚠️ Watermarked or paid | ✅ Free high-DPI & vector exports |

---

## Key Features

### Logo & Brand Style Studio
* **Center Business Logo Framing:** Drag-and-drop `PNG`, `JPG`, `SVG`, or `WebP` logos (up to 10 MB) with automatic quiet-zone clearing, adjustable scale (`16%–27%`), and `Circle`, `Rounded`, or `Square` framing badges.
* **Automatic Scan-Safe Resilience:** Automatically enforces **High (`H` — 30%)** error correction whenever a center logo is active so scanners recover obstructed modules reliably.
* **Custom Finder Eyes & Data Geometry:** Mix and match `Rounded`, `Circle`, or `Square` corner finder eyes with `Squircle`, `Dots`, or `Classic` data matrix modules.
* **Curated Brand Themes & Palette Controls:** Fine-tune **Body Dots**, **Background**, **Outer Eye**, and **Inner Pupil** colors—or apply one-click presets (*Snack Gold*, *Classic Ink), *Royal Indigo*, *Botanical*, *Espresso*, *Crimson*).
* **Live WCAG Contrast Verification:** Real-time contrast ratio indicator (`>= 4.5:1` threshold check) warns against low-contrast color combinations before printing.

### Print-Ready Exports & Verification
* **2048x2048px High-Res PNG:** Crisp raster export rendered via HTML5 Canvas with a standard 4-module quiet zone.
* **Optimal 1024x1024 Vector SVG:** Infinite-scale XML vector export with embedded `<clipPath>` geometry for sharp print production at any size.
* **Configurable Error Correction (ECC):** Switch between `L` (7%), `M` (15%), `Q` (25%), and `H` (30%) damage tolerance levels with live matrix dimension readouts.

---

## Quick Start

No build step, bundler, or Node.js installation is required.

```bash
# 1. Clone the repository
git clone https://github.com/taskheer96/direct-static-qr-studio.git

# 2. Open directly in your browser (or serve locally)
cd direct-static-qr-studio
python3 -m http.server 8080
```

---

## Project Structure

```text
direct-static-qr-studio/
├── index.html          # Main studio markup & modal inspector UI
├── app.js              # QR matrix engine, SVG/Canvas renderers & SVG sanitization
├── styles.css          # Architectural dot-grid backdrop, proof mat & scrollbar styles
├── tailwind.config.js  # Custom font family configuration (Inter & JetBrains Mono)
├── favicon.svg         # Vector QR studio icon
├── README.md          # Documentation
└── LICENSE             # MIT License
```

---

## Tech Stack

* **UI & Styling:** [Tailwind CSS (CDN)](https://tailwindcss.com/) with `Inter` and `JetBrains Mono` typography
* **QR Matrix Engine:** [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (ISO/IEC 18004 Byte-mode UTF-8 encoding)
* **Rendering & Export:** Pure Vanilla JavaScript, XML SVG builder, and HTML5 Canvas API

---

## License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
