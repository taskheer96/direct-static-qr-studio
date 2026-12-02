(() => {
  'use strict';

  /* =========================================================================
   * 1. Configuration & Presets
   * ====================================================================== */
  const CONFIG = Object.freeze({
    DEFAULT_URL: 'https://github.com/taskheer96',
    PREVIEW_QUIET_ZONE: 3,
    EXPORT_QUIET_ZONE: 4,
    MAIN_PREVIEW_PX: 600,
    MODAL_PREVIEW_PX: 400,
    SVG_EXPORT_PX: 1024,
    PNG_EXPORT_PX: 2048,
    MAX_LOGO_BYTES: 10 * 1024 * 1024,
    MAX_RASTER_LOGO_PX: 1024,
    TOAST_DURATION_MS: 2800,
    MIN_CONTRAST_RATIO: 4.5,
    SAMPLE_LOGO_DATA_URL: document.getElementById('sample-logo-asset')?.getAttribute('src') || '',
    SAMPLE_LOGO_NAME: 'snack-brand-logo.jpg',
  });

  const ECC_DESCRIPTIONS = Object.freeze({
    L: 'Low (L) recovers up to 7% damage — produces the cleanest, least dense pattern.',
    M: 'Medium (M) recovers up to 15% damage — balanced density for digital screens.',
    Q: 'Quartile (Q) recovers up to 25% damage — solid resilience for flyers & labels.',
    H: 'High (H) recovers up to 30% surface damage — recommended for print & center logos.',
  });

  const DEFAULT_STYLE = Object.freeze({
    bgColor: '#FFFFFF',
    moduleColor: '#000000',
    eyeOuterColor: '#000000',
    eyePupilColor: '#000000',
    eyeStyle: 'square',
    moduleStyle: 'square',
    logoDataUrl: null,
    logoFileName: '',
    logoShape: 'circle',
    logoSizePercent: 22,
    logoPadding: 1.6,
    isCustomized: false,
  });

  const PRESETS = Object.freeze({
    'snack-gold': {
      name: 'Snack Gold',
      bgColor: '#FFFFFF',
      moduleColor: '#231709',
      eyeOuterColor: '#231709',
      eyePupilColor: '#EAA814',
      eyeStyle: 'rounded',
      moduleStyle: 'rounded',
      logoShape: 'circle',
    },
    'classic-monolith': {
      name: 'Classic Ink',
      bgColor: '#FFFFFF',
      moduleColor: '#000000',
      eyeOuterColor: '#000000',
      eyePupilColor: '#000000',
      eyeStyle: 'square',
      moduleStyle: 'square',
      logoShape: 'circle',
    },
    'royal-indigo': {
      name: 'Royal Indigo',
      bgColor: '#F8FAFC',
      moduleColor: '#1E1B4B',
      eyeOuterColor: '#1E1B4B',
      eyePupilColor: '#4F46E5',
      eyeStyle: 'rounded',
      moduleStyle: 'rounded',
      logoShape: 'circle',
    },
    'emerald-mint': {
      name: 'Botanical',
      bgColor: '#F0FDF4',
      moduleColor: '#064E3B',
      eyeOuterColor: '#064E3B',
      eyePupilColor: '#10B981',
      eyeStyle: 'circle',
      moduleStyle: 'dots',
      logoShape: 'circle',
    },
    'espresso-cream': {
      name: 'Espresso',
      bgColor: '#FFFBEB',
      moduleColor: '#2C1A12',
      eyeOuterColor: '#2C1A12',
      eyePupilColor: '#D97706',
      eyeStyle: 'rounded',
      moduleStyle: 'dots',
      logoShape: 'circle',
    },
    'crimson-noir': {
      name: 'Crimson',
      bgColor: '#FFF1F2',
      moduleColor: '#18181B',
      eyeOuterColor: '#18181B',
      eyePupilColor: '#E11D48',
      eyeStyle: 'rounded',
      moduleStyle: 'rounded',
      logoShape: 'rounded',
    },
  });

  /* =========================================================================
   * 2. Application State
   * ====================================================================== */
  const state = {
    eccLevel: 'H',
    activePayload: '',
    activeStyle: { ...DEFAULT_STYLE },
    draftStyle: { ...DEFAULT_STYLE },
    qrInstance: null,
    activeLogoImage: null,
    draftLogoImage: null,
    lastFocusedElement: null,
    toastTimer: null,
    copyLabelTimer: null,
    svgClipCounter: 0,
  };

  /* =========================================================================
   * 3. DOM Cache
   * ====================================================================== */
  const dom = {
    urlInput: document.getElementById('url-input'),
    generateQrBtn: document.getElementById('generate-qr-btn'),
    clearUrlBtn: document.getElementById('clear-url-btn'),
    eccHelperText: document.getElementById('ecc-helper-text'),
    qrPreviewContainer: document.getElementById('qr-preview-container'),
    matrixDimBadge: document.getElementById('matrix-dim-badge'),
    encodedPayloadPill: document.getElementById('encoded-payload-pill'),
    encodedStringDisplay: document.getElementById('encoded-string-display'),
    ecBadge: document.getElementById('ec-badge'),
    resetDefaultBtn: document.getElementById('reset-default-btn'),
    testEndpointRow: document.getElementById('test-endpoint-row'),
    testExternalLink: document.getElementById('test-external-link'),
    copyUrlBtn: document.getElementById('copy-url-btn'),
    copyBtnLabel: document.getElementById('copy-btn-label'),
    downloadPngBtn: document.getElementById('download-png-btn'),
    downloadSvgBtn: document.getElementById('download-svg-btn'),
    toastBanner: document.getElementById('toast-banner'),
    toastMessage: document.getElementById('toast-message'),
    studioSwatchBody: document.getElementById('studio-swatch-body'),
    studioSwatchPupil: document.getElementById('studio-swatch-pupil'),

    // Studio triggers
    openBeautifyHeaderBtn: document.getElementById('open-beautify-header-btn'),
    openBeautifyCardBtn: document.getElementById('open-beautify-card-btn'),
    activeStyleBanner: document.getElementById('active-style-banner'),
    activeStyleText: document.getElementById('active-style-text'),
    quickResetStyleBtn: document.getElementById('quick-reset-style-btn'),

    // Modal controls
    beautifyModal: document.getElementById('beautify-modal'),
    beautifyModalDialog: document.getElementById('beautify-modal-dialog'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    cancelModalBtn: document.getElementById('cancel-modal-btn'),
    applyModalBtn: document.getElementById('apply-modal-btn'),
    resetStylesBtn: document.getElementById('reset-styles-btn'),
    modalQrPreview: document.getElementById('modal-qr-preview'),
    contrastBadge: document.getElementById('contrast-badge'),
    logoDropzone: document.getElementById('logo-dropzone'),
    logoFileInput: document.getElementById('logo-file-input'),
    loadSampleLogoBtn: document.getElementById('load-sample-logo-btn'),
    modalLogoActivePill: document.getElementById('modal-logo-active-pill'),
    modalLogoThumbnail: document.getElementById('modal-logo-thumbnail'),
    modalLogoFilename: document.getElementById('modal-logo-filename'),
    removeLogoBtn: document.getElementById('remove-logo-btn'),
    logoSizeSlider: document.getElementById('logo-size-slider'),
    logoSizeVal: document.getElementById('logo-size-val'),
    eyeOuterColorInput: document.getElementById('eye-outer-color'),
    eyePupilColorInput: document.getElementById('eye-pupil-color'),
    moduleBodyColorInput: document.getElementById('module-body-color'),
    bgColorPicker: document.getElementById('bg-color-picker'),
    hexModuleBody: document.getElementById('hex-module-body'),
    hexBgColor: document.getElementById('hex-bg-color'),
    hexEyeOuter: document.getElementById('hex-eye-outer'),
    hexEyePupil: document.getElementById('hex-eye-pupil'),
    swatchModuleBody: document.getElementById('swatch-module-body'),
    swatchBgColor: document.getElementById('swatch-bg-color'),
    swatchEyeOuter: document.getElementById('swatch-eye-outer'),
    swatchEyePupil: document.getElementById('swatch-eye-pupil'),
  };

  /* =========================================================================
   * 4. Pure Utility, Contrast & Geometry Helpers
   * ====================================================================== */
  function cloneStyle(style) {
    return { ...style };
  }

  function escapeXmlAttr(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sanitizeFilename(rawText) {
    const cleaned = String(rawText)
      .replace(/^https?:\/\//i, '')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/^_+|_+$/g, '');
    return cleaned || 'qr-code';
  }

  /**
   * Validates and normalizes a 6-digit hex color string.
   * @param {string} value - Candidate hex color.
   * @param {string} [fallback='#000000'] - Safe fallback color.
   * @returns {string} Validated 6-digit hex color.
   */
  function sanitizeHexColor(value, fallback = '#000000') {
    if (typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
  }

  /**
   * Resolves a user-entered string into an HTTP/HTTPS URL, or null for unsafe schemes.
   * @param {string} rawText - User destination payload.
   * @returns {string|null} Safe HTTP(S) URL or null if the scheme is disallowed.
   */
  function buildSafeHref(rawText) {
    if (typeof rawText !== 'string') return null;
    const cleaned = rawText.replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!cleaned) return null;
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    if (cleaned.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(cleaned)) return null;
    return `http://${cleaned}`;
  }

  /**
   * Sanitizes an uploaded SVG logo string and converts it to a UTF-8 base64 data URL.
   * Strips executable elements, event handler attributes, and unsafe external references.
   * @param {string} svgText - Raw uploaded SVG markup.
   * @returns {string|null} Sanitized data URL or null if invalid SVG.
   */
  function sanitizeSvgLogoText(svgText) {
    if (typeof svgText !== 'string' || !svgText.trim()) return null;
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    if (doc.querySelector('parsererror')) return null;

    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== 'svg') return null;

    const blockedTags = 'script, foreignObject, iframe, object, embed';
    root.querySelectorAll(blockedTags).forEach((node) => node.remove());

    const allNodes = [root, ...root.querySelectorAll('*')];
    allNodes.forEach((node) => {
      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith('on')) {
          node.removeAttribute(attr.name);
          return;
        }
        if ((name === 'href' || name === 'xlink:href') && val) {
          const isSafeRef = val.startsWith('#') || /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(val);
          if (!isSafeRef) node.removeAttribute(attr.name);
        }
      });
    });

    const serialized = new XMLSerializer().serializeToString(root);
    const utf8Bytes = new TextEncoder().encode(serialized);
    let binary = '';
    for (let i = 0; i < utf8Bytes.length; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    return `data:image/svg+xml;base64,${btoa(binary)}`;
  }

  /**
   * Computes WCAG relative luminance for a hex color.
   * @param {string} hex - Color in #RRGGBB format.
   * @returns {number} Relative luminance in [0, 1].
   */
  function getRelativeLuminance(hex) {
    const clean = sanitizeHexColor(hex, '#000000').slice(1);
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  }

  function getContrastRatio(hexA, hexB) {
    const lumA = getRelativeLuminance(hexA);
    const lumB = getRelativeLuminance(hexB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function getEffectivePayload() {
    return state.activePayload || CONFIG.DEFAULT_URL;
  }

  function getFinderEyeOrigins(moduleCount) {
    return [
      [0, 0],
      [0, moduleCount - 7],
      [moduleCount - 7, 0],
    ];
  }

  function isFinderPatternModule(row, col, moduleCount) {
    return (
      (row < 7 && col < 7) ||
      (row < 7 && col >= moduleCount - 7) ||
      (row >= moduleCount - 7 && col < 7)
    );
  }

  function isInLogoClearingZone(row, col, moduleCount, quietZone, cfg) {
    if (!cfg.logoDataUrl) return false;
    const totalModules = moduleCount + quietZone * 2;
    const logoTotalMod = totalModules * (cfg.logoSizePercent / 100) + cfg.logoPadding * 1.5;
    const radiusMod = logoTotalMod / 2;

    const centerMod = (moduleCount - 1) / 2;
    const dx = col - centerMod;
    const dy = row - centerMod;

    if (cfg.logoShape === 'circle') {
      return Math.hypot(dx, dy) <= radiusMod;
    }
    return Math.abs(dx) <= radiusMod && Math.abs(dy) <= radiusMod;
  }

  function getLogoGeometry(pixelSize, cellSize, cfg) {
    const center = pixelSize / 2;
    const logoDim = pixelSize * (cfg.logoSizePercent / 100);
    const badgeDim = logoDim + cfg.logoPadding * 2 * cellSize;
    const borderWidth = Math.max(2, cellSize * 0.28);
    return { center, logoDim, badgeDim, borderWidth };
  }

  /**
   * Shared finder-eye layer descriptors consumed by both SVG and Canvas renderers.
   */
  function getEyeLayers(cellSize, cfg) {
    const outerColor = sanitizeHexColor(cfg.eyeOuterColor, '#0f172a');
    const bgColor = sanitizeHexColor(cfg.bgColor, '#ffffff');
    const pupilColor = sanitizeHexColor(cfg.eyePupilColor, '#0f172a');

    if (cfg.eyeStyle === 'circle') {
      return {
        kind: 'circle',
        layers: [
          { r: 3.5 * cellSize, fill: outerColor },
          { r: 2.5 * cellSize, fill: bgColor },
          { r: 1.5 * cellSize, fill: pupilColor },
        ],
      };
    }
    const isRounded = cfg.eyeStyle === 'rounded';
    return {
      kind: 'rect',
      layers: [
        { offset: 0, size: 7 * cellSize, radius: isRounded ? 1.8 * cellSize : 0, fill: outerColor },
        { offset: cellSize, size: 5 * cellSize, radius: isRounded ? 1.2 * cellSize : 0, fill: bgColor },
        { offset: 2 * cellSize, size: 3 * cellSize, radius: isRounded ? 0.9 * cellSize : 0, fill: pupilColor },
      ],
    };
  }

  function getMatchingPresetKey(cfg) {
    return Object.keys(PRESETS).find((key) => {
      const p = PRESETS[key];
      return (
        p.bgColor.toUpperCase() === cfg.bgColor.toUpperCase() &&
        p.moduleColor.toUpperCase() === cfg.moduleColor.toUpperCase() &&
        p.eyeOuterColor.toUpperCase() === cfg.eyeOuterColor.toUpperCase() &&
        p.eyePupilColor.toUpperCase() === cfg.eyePupilColor.toUpperCase() &&
        p.eyeStyle === cfg.eyeStyle &&
        p.moduleStyle === cfg.moduleStyle
      );
    }) || null;
  }

  function showToast(message) {
    dom.toastMessage.textContent = message;
    dom.toastBanner.classList.remove('translate-y-20', 'opacity-0');
    dom.toastBanner.classList.add('translate-y-0', 'opacity-100');

    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      dom.toastBanner.classList.remove('translate-y-0', 'opacity-100');
      dom.toastBanner.classList.add('translate-y-20', 'opacity-0');
    }, CONFIG.TOAST_DURATION_MS);
  }

  /* =========================================================================
   * 5. Vector SVG & High-Res Canvas Renderers
   * ====================================================================== */
  function buildStyledSvgString(qr, quietZone, cfg, pixelSize) {
    const moduleCount = qr.getModuleCount();
    const totalModules = moduleCount + quietZone * 2;
    const cellSize = pixelSize / totalModules;

    const bg = escapeXmlAttr(sanitizeHexColor(cfg.bgColor, '#ffffff'));
    const moduleColor = escapeXmlAttr(sanitizeHexColor(cfg.moduleColor, '#0f172a'));
    const eyeOuterColor = escapeXmlAttr(sanitizeHexColor(cfg.eyeOuterColor, '#0f172a'));

    const crispAttr = cfg.moduleStyle === 'square' ? ' shape-rendering="crispEdges"' : '';
    const parts = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${pixelSize} ${pixelSize}" width="${pixelSize}" height="${pixelSize}">`,
      `  <rect width="100%" height="100%" fill="${bg}"/>`,
      `  <g fill="${moduleColor}"${crispAttr}>`,
    ];

    // 1. Regular QR Modules
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (isFinderPatternModule(row, col, moduleCount)) continue;
        if (isInLogoClearingZone(row, col, moduleCount, quietZone, cfg)) continue;
        if (!qr.isDark(row, col)) continue;

        const x = (col + quietZone) * cellSize;
        const y = (row + quietZone) * cellSize;

        if (cfg.moduleStyle === 'dots') {
          const cx = (x + cellSize / 2).toFixed(2);
          const cy = (y + cellSize / 2).toFixed(2);
          const r = (cellSize * 0.44).toFixed(2);
          parts.push(`    <circle cx="${cx}" cy="${cy}" r="${r}"/>`);
        } else if (cfg.moduleStyle === 'rounded') {
          const rad = (cellSize * 0.36).toFixed(2);
          parts.push(`    <rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cellSize.toFixed(2)}" height="${cellSize.toFixed(2)}" rx="${rad}" ry="${rad}"/>`);
        } else {
          parts.push(`    <rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cellSize.toFixed(2)}" height="${cellSize.toFixed(2)}"/>`);
        }
      }
    }
    parts.push(`  </g>`);

    // 2. Corner Finder Patterns (Eyes)
    const eyeDescriptor = getEyeLayers(cellSize, cfg);
    getFinderEyeOrigins(moduleCount).forEach(([er, ec]) => {
      const ex = (ec + quietZone) * cellSize;
      const ey = (er + quietZone) * cellSize;

      if (eyeDescriptor.kind === 'circle') {
        const cx = (ex + 3.5 * cellSize).toFixed(2);
        const cy = (ey + 3.5 * cellSize).toFixed(2);
        eyeDescriptor.layers.forEach(({ r, fill }) => {
          parts.push(`  <circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="${escapeXmlAttr(fill)}"/>`);
        });
        return;
      }

      eyeDescriptor.layers.forEach(({ offset, size, radius, fill }) => {
        const rxAttr = radius > 0 ? ` rx="${radius.toFixed(2)}" ry="${radius.toFixed(2)}"` : '';
        parts.push(`  <rect x="${(ex + offset).toFixed(2)}" y="${(ey + offset).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}"${rxAttr} fill="${escapeXmlAttr(fill)}"/>`);
      });
    });

    // 3. Center Logo Badge
    if (cfg.logoDataUrl) {
      const { center, logoDim, badgeDim, borderWidth } = getLogoGeometry(pixelSize, cellSize, cfg);
      const safeHref = escapeXmlAttr(cfg.logoDataUrl);
      const clipId = `qr-logo-clip-${++state.svgClipCounter}`;
      const logoOrigin = (center - logoDim / 2).toFixed(2);
      const badgeOrigin = (center - badgeDim / 2).toFixed(2);
      const imageHrefAttrs = `href="${safeHref}" xlink:href="${safeHref}"`;

      if (cfg.logoShape === 'circle') {
        const badgeR = (badgeDim / 2).toFixed(2);
        const logoR = (logoDim / 2).toFixed(2);
        parts.push(`  <circle cx="${center.toFixed(2)}" cy="${center.toFixed(2)}" r="${badgeR}" fill="${bg}" stroke="${eyeOuterColor}" stroke-width="${borderWidth.toFixed(2)}"/>`);
        parts.push(`  <defs><clipPath id="${clipId}"><circle cx="${center.toFixed(2)}" cy="${center.toFixed(2)}" r="${logoR}"/></clipPath></defs>`);
        parts.push(`  <image ${imageHrefAttrs} x="${logoOrigin}" y="${logoOrigin}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid meet"/>`);
      } else {
        const badgeRx = cfg.logoShape === 'rounded' ? ` rx="${(badgeDim * 0.2).toFixed(2)}"` : '';
        const logoRx = cfg.logoShape === 'rounded' ? ` rx="${(logoDim * 0.18).toFixed(2)}"` : '';
        parts.push(`  <rect x="${badgeOrigin}" y="${badgeOrigin}" width="${badgeDim.toFixed(2)}" height="${badgeDim.toFixed(2)}"${badgeRx} fill="${bg}" stroke="${eyeOuterColor}" stroke-width="${borderWidth.toFixed(2)}"/>`);
        if (cfg.logoShape === 'rounded') {
          parts.push(`  <defs><clipPath id="${clipId}"><rect x="${logoOrigin}" y="${logoOrigin}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}"${logoRx}/></clipPath></defs>`);
          parts.push(`  <image ${imageHrefAttrs} x="${logoOrigin}" y="${logoOrigin}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid meet"/>`);
        } else {
          parts.push(`  <image ${imageHrefAttrs} x="${logoOrigin}" y="${logoOrigin}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`);
        }
      }
    }

    parts.push(`</svg>`);
    return parts.join('\n');
  }

  function traceRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    if (radius > 0 && typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, radius);
    } else {
      ctx.rect(x, y, width, height);
    }
  }

  function drawStyledCanvas(canvas, qr, quietZone, cfg, logoImage, targetSize) {
    const moduleCount = qr.getModuleCount();
    const totalModules = moduleCount + quietZone * 2;
    const cellSize = Math.floor(targetSize / totalModules);
    const exactSize = cellSize * totalModules;

    canvas.width = exactSize;
    canvas.height = exactSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;

    // 1. Background
    ctx.fillStyle = cfg.bgColor;
    ctx.fillRect(0, 0, exactSize, exactSize);

    // 2. Regular QR Modules
    ctx.fillStyle = cfg.moduleColor;
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (isFinderPatternModule(row, col, moduleCount)) continue;
        if (isInLogoClearingZone(row, col, moduleCount, quietZone, cfg)) continue;
        if (!qr.isDark(row, col)) continue;

        const x = (col + quietZone) * cellSize;
        const y = (row + quietZone) * cellSize;

        if (cfg.moduleStyle === 'dots') {
          ctx.beginPath();
          ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.44, 0, Math.PI * 2);
          ctx.fill();
        } else if (cfg.moduleStyle === 'rounded') {
          traceRoundedRect(ctx, x, y, cellSize, cellSize, cellSize * 0.36);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    }

    // 3. Corner Finder Patterns (Eyes)
    const eyeDescriptor = getEyeLayers(cellSize, cfg);
    getFinderEyeOrigins(moduleCount).forEach(([er, ec]) => {
      const ex = (ec + quietZone) * cellSize;
      const ey = (er + quietZone) * cellSize;

      if (eyeDescriptor.kind === 'circle') {
        const cx = ex + 3.5 * cellSize;
        const cy = ey + 3.5 * cellSize;
        eyeDescriptor.layers.forEach(({ r, fill }) => {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        });
        return;
      }

      eyeDescriptor.layers.forEach(({ offset, size, radius, fill }) => {
        ctx.fillStyle = fill;
        traceRoundedRect(ctx, ex + offset, ey + offset, size, size, radius);
        ctx.fill();
      });
    });

    // 4. Center Logo Badge (aspect-ratio-preserving containment)
    if (cfg.logoDataUrl && logoImage && logoImage.complete) {
      const naturalW = logoImage.naturalWidth || logoImage.width;
      const naturalH = logoImage.naturalHeight || logoImage.height;
      const { center, logoDim, badgeDim, borderWidth } = getLogoGeometry(exactSize, cellSize, cfg);
      const badgeOrigin = center - badgeDim / 2;
      const logoOrigin = center - logoDim / 2;

      ctx.fillStyle = cfg.bgColor;
      ctx.strokeStyle = cfg.eyeOuterColor;
      ctx.lineWidth = Math.max(3, borderWidth);

      if (cfg.logoShape === 'circle') {
        ctx.beginPath();
        ctx.arc(center, center, badgeDim / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(center, center, logoDim / 2, 0, Math.PI * 2);
        ctx.clip();
      } else {
        const badgeRad = cfg.logoShape === 'rounded' ? badgeDim * 0.2 : 0;
        const logoRad = cfg.logoShape === 'rounded' ? logoDim * 0.18 : 0;

        traceRoundedRect(ctx, badgeOrigin, badgeOrigin, badgeDim, badgeDim, badgeRad);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        traceRoundedRect(ctx, logoOrigin, logoOrigin, logoDim, logoDim, logoRad);
        ctx.clip();
      }

      const iw = naturalW > 0 ? naturalW : logoDim;
      const ih = naturalH > 0 ? naturalH : logoDim;
      const scale = Math.min(logoDim / iw, logoDim / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      ctx.drawImage(logoImage, center - drawW / 2, center - drawH / 2, drawW, drawH);
      ctx.restore();
    }

    return exactSize;
  }

  /* =========================================================================
   * 6. QR Generation & UI Synchronization
   * ====================================================================== */
  function buildQrMatrix(payload, eccLevel) {
    if (typeof qrcode !== 'function') {
      throw new Error('QR engine failed to load. Check internet connection and reload.');
    }
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    }
    const qr = qrcode(0, eccLevel);
    qr.addData(payload, 'Byte');
    qr.make();
    return qr;
  }

  /**
   * Parses the generated vector SVG strictly as XML and mounts it into a DOM container.
   * @param {HTMLElement} container - Target preview element.
   * @param {object} qr - QRCode generator instance.
   * @param {object} cfg - Active style configuration.
   * @param {number} pixelSize - ViewBox dimension in pixels.
   */
  function renderSvgIntoContainer(container, qr, cfg, pixelSize) {
    const svgMarkup = buildStyledSvgString(qr, CONFIG.PREVIEW_QUIET_ZONE, cfg, pixelSize);
    const doc = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
    const parsedSvg = doc.documentElement;
    if (!parsedSvg || parsedSvg.tagName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
      container.replaceChildren();
      return;
    }
    const svg = document.importNode(parsedSvg, true);
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.classList.add('w-full', 'h-full', 'block');
    container.replaceChildren(svg);
  }

  function syncEccButtons() {
    document.querySelectorAll('.ecc-seg-btn').forEach((btn) => {
      const isSelected = btn.getAttribute('data-ecc') === state.eccLevel;
      btn.setAttribute('aria-checked', String(isSelected));
      btn.classList.toggle('bg-white', isSelected);
      btn.classList.toggle('text-slate-900', isSelected);
      btn.classList.toggle('shadow-sm', isSelected);
      btn.classList.toggle('ring-1', isSelected);
      btn.classList.toggle('ring-slate-900/5', isSelected);
      btn.classList.toggle('text-slate-500', !isSelected);
      btn.classList.toggle('hover:text-slate-800', !isSelected);
    });
    dom.eccHelperText.textContent = ECC_DESCRIPTIONS[state.eccLevel] || ECC_DESCRIPTIONS.H;
  }

  function syncInputActionButtons() {
    const hasDraftText = dom.urlInput.value.trim().length > 0;
    const hasGeneratedPayload = state.activePayload.length > 0;
    dom.clearUrlBtn.classList.toggle('hidden', !hasDraftText);
    dom.resetDefaultBtn.classList.toggle('hidden', !hasDraftText && !hasGeneratedPayload);
  }

  function renderMainQr() {
    const activeUserPayload = state.activePayload;
    const rawText = activeUserPayload || CONFIG.DEFAULT_URL;

    if (state.activeStyle.logoDataUrl && state.eccLevel !== 'H') {
      state.eccLevel = 'H';
    }
    syncEccButtons();
    syncInputActionButtons();

    try {
      const qr = buildQrMatrix(rawText, state.eccLevel);
      state.qrInstance = qr;
      renderSvgIntoContainer(dom.qrPreviewContainer, qr, state.activeStyle, CONFIG.MAIN_PREVIEW_PX);

      const count = qr.getModuleCount();
      dom.matrixDimBadge.textContent = `${count}×${count}`;
      dom.ecBadge.textContent = `ECC: ${state.eccLevel}`;

      // Show Raw Encoded String & browser test link only after user generates a custom QR
      if (activeUserPayload.length > 0) {
        dom.encodedPayloadPill.classList.remove('hidden');
        dom.encodedStringDisplay.textContent = activeUserPayload;

        const safeHref = buildSafeHref(activeUserPayload);
        const linkLabel = dom.testExternalLink.querySelector('span');
        if (safeHref) {
          dom.testEndpointRow.classList.remove('hidden');
          dom.testExternalLink.href = safeHref;
          if (linkLabel) linkLabel.textContent = `Open ${activeUserPayload}`;
        } else {
          dom.testEndpointRow.classList.add('hidden');
          dom.testExternalLink.href = '#';
          if (linkLabel) linkLabel.textContent = '';
        }
      } else {
        dom.encodedPayloadPill.classList.add('hidden');
        dom.encodedStringDisplay.textContent = '';

        dom.testEndpointRow.classList.add('hidden');
        dom.testExternalLink.href = '#';
        const linkLabel = dom.testExternalLink.querySelector('span');
        if (linkLabel) linkLabel.textContent = '';
      }

      // Update card swatches & active banner
      dom.studioSwatchBody.style.backgroundColor = state.activeStyle.moduleColor;
      dom.studioSwatchPupil.style.backgroundColor = state.activeStyle.eyePupilColor;

      const hasCustomVisuals = state.activeStyle.isCustomized || Boolean(state.activeStyle.logoDataUrl);
      dom.activeStyleBanner.classList.toggle('hidden', !hasCustomVisuals);
      if (hasCustomVisuals) {
        dom.activeStyleText.textContent = state.activeStyle.logoDataUrl
          ? 'Logo & Custom Theme Active'
          : 'Custom Theme Active';
      }
    } catch (err) {
      console.error('QR generation error:', err);
      state.qrInstance = null;
      renderQrError(dom.qrPreviewContainer);
    }
  }

  /**
   * Renders an inline error notice when the QR engine is unavailable or payload exceeds capacity.
   * @param {HTMLElement} container - Preview mount element.
   */
  function renderQrError(container) {
    const message = typeof qrcode !== 'function'
      ? 'QR engine unavailable offline. Reload with an internet connection.'
      : 'Payload too dense for current settings. Lower ECC or shorten the destination URL.';
    const notice = document.createElement('div');
    notice.className = 'text-center p-4 text-xs text-rose-600 bg-rose-50 rounded-xl border border-rose-200';
    notice.textContent = message;
    container.replaceChildren(notice);
  }

  function renderModalPreview() {
    const rawText = getEffectivePayload();
    const eccLevel = state.draftStyle.logoDataUrl ? 'H' : state.eccLevel;

    try {
      const qr = buildQrMatrix(rawText, eccLevel);
      renderSvgIntoContainer(dom.modalQrPreview, qr, state.draftStyle, CONFIG.MODAL_PREVIEW_PX);
    } catch (err) {
      console.error('Modal preview error:', err);
      renderQrError(dom.modalQrPreview);
    }
  }

  function updateContrastIndicator(cfg) {
    const ratio = getContrastRatio(cfg.moduleColor, cfg.bgColor);
    const formatted = `${ratio.toFixed(1)}:1`;
    const isSafe = ratio >= CONFIG.MIN_CONTRAST_RATIO;

    dom.contrastBadge.textContent = isSafe ? `${formatted} • Optimal` : `${formatted} • Low Contrast`;
    dom.contrastBadge.classList.toggle('bg-emerald-50', isSafe);
    dom.contrastBadge.classList.toggle('text-emerald-700', isSafe);
    dom.contrastBadge.classList.toggle('border-emerald-200/80', isSafe);

    dom.contrastBadge.classList.toggle('bg-amber-50', !isSafe);
    dom.contrastBadge.classList.toggle('text-amber-700', !isSafe);
    dom.contrastBadge.classList.toggle('border-amber-200/80', !isSafe);
  }

  function syncModalControlsFromDraft() {
    const cfg = state.draftStyle;

    dom.eyeOuterColorInput.value = cfg.eyeOuterColor;
    dom.eyePupilColorInput.value = cfg.eyePupilColor;
    dom.moduleBodyColorInput.value = cfg.moduleColor;
    dom.bgColorPicker.value = cfg.bgColor;

    dom.hexEyeOuter.textContent = cfg.eyeOuterColor.toUpperCase();
    dom.hexEyePupil.textContent = cfg.eyePupilColor.toUpperCase();
    dom.hexModuleBody.textContent = cfg.moduleColor.toUpperCase();
    dom.hexBgColor.textContent = cfg.bgColor.toUpperCase();

    dom.swatchEyeOuter.style.backgroundColor = cfg.eyeOuterColor;
    dom.swatchEyePupil.style.backgroundColor = cfg.eyePupilColor;
    dom.swatchModuleBody.style.backgroundColor = cfg.moduleColor;
    dom.swatchBgColor.style.backgroundColor = cfg.bgColor;

    dom.logoSizeSlider.value = String(cfg.logoSizePercent);
    dom.logoSizeVal.textContent = `${cfg.logoSizePercent}%`;

    updateContrastIndicator(cfg);

    if (cfg.logoDataUrl) {
      dom.modalLogoActivePill.classList.remove('hidden');
      dom.modalLogoThumbnail.src = cfg.logoDataUrl;
      dom.modalLogoFilename.textContent = cfg.logoFileName || 'Business Logo';
    } else {
      dom.modalLogoActivePill.classList.add('hidden');
      dom.modalLogoThumbnail.removeAttribute('src');
      dom.modalLogoFilename.textContent = '';
    }

    const syncCardChoiceButtons = (selector, attrName, selectedVal) => {
      document.querySelectorAll(selector).forEach((btn) => {
        const active = btn.getAttribute(attrName) === selectedVal;
        btn.classList.toggle('border-slate-900', active);
        btn.classList.toggle('ring-1', active);
        btn.classList.toggle('ring-slate-900', active);
        btn.classList.toggle('text-slate-900', active);
        btn.classList.toggle('border-slate-200', !active);
        btn.classList.toggle('text-slate-600', !active);
      });
    };

    syncCardChoiceButtons('.eye-style-btn', 'data-eye-style', cfg.eyeStyle);
    syncCardChoiceButtons('.module-style-btn', 'data-module-style', cfg.moduleStyle);

    const activePresetKey = getMatchingPresetKey(cfg);
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      const active = btn.getAttribute('data-preset') === activePresetKey;
      btn.classList.toggle('border-slate-900', active);
      btn.classList.toggle('ring-1', active);
      btn.classList.toggle('ring-slate-900', active);
      btn.classList.toggle('border-slate-200', !active);
    });

    document.querySelectorAll('.logo-shape-btn').forEach((btn) => {
      const active = btn.getAttribute('data-shape') === cfg.logoShape;
      btn.classList.toggle('bg-white', active);
      btn.classList.toggle('text-slate-900', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('text-slate-500', !active);
      btn.classList.toggle('hover:text-slate-800', !active);
    });
  }

  /* =========================================================================
   * 7. Modal Lifecycle
   * ====================================================================== */
  function openBeautifyModal() {
    state.lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.draftStyle = cloneStyle(state.activeStyle);
    state.draftLogoImage = state.activeLogoImage;

    syncModalControlsFromDraft();
    renderModalPreview();

    document.body.classList.add('overflow-hidden');
    dom.beautifyModal.classList.remove('hidden');
    requestAnimationFrame(() => {
      dom.beautifyModal.classList.remove('opacity-0');
      dom.beautifyModalDialog.classList.remove('scale-95');
      dom.beautifyModalDialog.classList.add('scale-100');
      dom.closeModalBtn.focus();
    });
  }

  function closeBeautifyModal() {
    dom.beautifyModal.classList.add('opacity-0');
    dom.beautifyModalDialog.classList.remove('scale-100');
    dom.beautifyModalDialog.classList.add('scale-95');
    document.body.classList.remove('overflow-hidden');
    setTimeout(() => {
      dom.beautifyModal.classList.add('hidden');
      if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
        state.lastFocusedElement.focus();
        state.lastFocusedElement = null;
      }
    }, 200);
  }

  function commitDraftStyles() {
    state.activeStyle = cloneStyle(state.draftStyle);
    state.activeLogoImage = state.draftLogoImage;
    closeBeautifyModal();
    renderMainQr();
    showToast('Styles & logo applied to QR code');
  }

  /* =========================================================================
   * 8. Logo Loading, Presets & Exports
   * ====================================================================== */
  function optimizeRasterLogoIfNeeded(img, originalDataUrl, mimeType) {
    if (mimeType === 'image/svg+xml') return originalDataUrl;
    const maxDim = Math.max(img.naturalWidth || 0, img.naturalHeight || 0);
    if (maxDim <= CONFIG.MAX_RASTER_LOGO_PX || maxDim === 0) return originalDataUrl;

    const scale = CONFIG.MAX_RASTER_LOGO_PX / maxDim;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return originalDataUrl;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  function setDraftLogo(dataUrl, fileName, mimeType = '') {
    const img = new Image();
    img.onload = () => {
      const normalizedUrl = optimizeRasterLogoIfNeeded(img, dataUrl, mimeType);
      const finalize = (finalImg, finalUrl) => {
        state.draftLogoImage = finalImg;
        state.draftStyle.logoDataUrl = finalUrl;
        state.draftStyle.logoFileName = fileName;
        state.draftStyle.isCustomized = true;

        syncModalControlsFromDraft();
        renderModalPreview();
        showToast('Logo inserted (High ECC enabled for reliable scanning)');
      };

      if (normalizedUrl !== dataUrl) {
        const resizedImg = new Image();
        resizedImg.onload = () => finalize(resizedImg, normalizedUrl);
        resizedImg.onerror = () => finalize(img, dataUrl);
        resizedImg.src = normalizedUrl;
        return;
      }
      finalize(img, dataUrl);
    };
    img.onerror = () => {
      showToast('Unable to load the selected image file');
    };
    img.src = dataUrl;
  }

  function removeDraftLogo() {
    state.draftStyle.logoDataUrl = null;
    state.draftStyle.logoFileName = '';
    state.draftLogoImage = null;
    dom.logoFileInput.value = '';
    syncModalControlsFromDraft();
    renderModalPreview();
    showToast('Logo removed');
  }

  /**
   * Validates, sanitizes (for SVG), and loads a user-uploaded center logo file into draft state.
   * @param {File} file - Image file selected via input or drag-and-drop.
   */
  function processLogoFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, SVG, WebP)');
      return;
    }
    if (file.size > CONFIG.MAX_LOGO_BYTES) {
      showToast('Image is too large (max 10 MB)');
      return;
    }

    const reader = new FileReader();
    if (file.type === 'image/svg+xml') {
      reader.onload = (event) => {
        if (typeof event.target?.result === 'string') {
          const sanitizedSvgUrl = sanitizeSvgLogoText(event.target.result);
          if (!sanitizedSvgUrl) {
            showToast('Invalid or unsupported SVG image file');
            return;
          }
          setDraftLogo(sanitizedSvgUrl, file.name, 'image/svg+xml');
        }
      };
      reader.onerror = () => showToast('Failed to read image file');
      reader.readAsText(file);
      return;
    }

    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setDraftLogo(event.target.result, file.name, file.type);
      }
    };
    reader.onerror = () => showToast('Failed to read image file');
    reader.readAsDataURL(file);
  }

  function loadSampleSnackLogo() {
    if (!CONFIG.SAMPLE_LOGO_DATA_URL) return;
    applyPresetToDraft('snack-gold');
    setDraftLogo(CONFIG.SAMPLE_LOGO_DATA_URL, CONFIG.SAMPLE_LOGO_NAME);
  }

  function applyPresetToDraft(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;

    Object.assign(state.draftStyle, {
      bgColor: preset.bgColor,
      moduleColor: preset.moduleColor,
      eyeOuterColor: preset.eyeOuterColor,
      eyePupilColor: preset.eyePupilColor,
      eyeStyle: preset.eyeStyle,
      moduleStyle: preset.moduleStyle,
      logoShape: preset.logoShape,
      isCustomized: true,
    });

    syncModalControlsFromDraft();
    renderModalPreview();
    showToast(`Applied theme: ${preset.name}`);
  }

  function resetAllStyles(targetDraftOnly) {
    if (targetDraftOnly) {
      state.draftStyle = cloneStyle(DEFAULT_STYLE);
      state.draftLogoImage = null;
      dom.logoFileInput.value = '';
      syncModalControlsFromDraft();
      renderModalPreview();
      showToast('Reset preview styles to defaults');
      return;
    }

    state.activeStyle = cloneStyle(DEFAULT_STYLE);
    state.draftStyle = cloneStyle(DEFAULT_STYLE);
    state.activeLogoImage = null;
    state.draftLogoImage = null;
    dom.logoFileInput.value = '';
    renderMainQr();
    showToast('Reset QR code to standard style');
  }

  function triggerDownload(filename, href) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = href;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function downloadHighResPng() {
    if (!state.qrInstance) {
      showToast('Generate a valid QR code before exporting');
      return;
    }

    const canvas = document.createElement('canvas');
    const exactSize = drawStyledCanvas(
      canvas,
      state.qrInstance,
      CONFIG.EXPORT_QUIET_ZONE,
      state.activeStyle,
      state.activeLogoImage,
      CONFIG.PNG_EXPORT_PX
    );

    const safeName = sanitizeFilename(getEffectivePayload());
    try {
      triggerDownload(`styled-qr-${safeName}.png`, canvas.toDataURL('image/png'));
      showToast(`Downloaded crisp ${exactSize}×${exactSize}px PNG`);
    } catch (err) {
      console.error('PNG export error:', err);
      showToast('Unable to export PNG due to cross-origin image restrictions');
    }
  }

  function downloadVectorSvg() {
    if (!state.qrInstance) {
      showToast('Generate a valid QR code before exporting');
      return;
    }

    const svgContent = buildStyledSvgString(
      state.qrInstance,
      CONFIG.EXPORT_QUIET_ZONE,
      state.activeStyle,
      CONFIG.SVG_EXPORT_PX
    );
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const safeName = sanitizeFilename(getEffectivePayload());

    triggerDownload(`styled-qr-${safeName}.svg`, url);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded print-ready vector SVG');
  }

  async function copyPayloadToClipboard() {
    const textToCopy = getEffectivePayload();

    const markCopied = () => {
      dom.copyBtnLabel.textContent = 'Copied!';
      showToast(`Copied "${textToCopy}" to clipboard`);
      if (state.copyLabelTimer) clearTimeout(state.copyLabelTimer);
      state.copyLabelTimer = setTimeout(() => {
        dom.copyBtnLabel.textContent = 'Copy';
      }, 2000);
    };

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        markCopied();
        return;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = textToCopy;
    tempTextarea.setAttribute('readonly', '');
    tempTextarea.style.position = 'fixed';
    tempTextarea.style.opacity = '0';
    document.body.appendChild(tempTextarea);
    tempTextarea.select();

    try {
      document.execCommand('copy');
      markCopied();
    } catch {
      showToast('Unable to copy automatically');
    } finally {
      document.body.removeChild(tempTextarea);
    }
  }

  /* =========================================================================
   * 9. Event Binding & Initialization
   * ====================================================================== */
  function bindEvents() {
    // Primary URL controls (QR updates only on explicit Generate action)
    dom.urlInput.addEventListener('input', syncInputActionButtons);

    const handleGenerateQr = () => {
      const entered = dom.urlInput.value.trim();
      if (!entered) {
        showToast('Please paste or enter a link first');
        dom.urlInput.focus();
        return;
      }

      state.activePayload = entered;
      renderMainQr();

      if (state.qrInstance) {
        showToast('QR code generated');
      }
    };

    dom.generateQrBtn.addEventListener('click', handleGenerateQr);
    dom.urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleGenerateQr();
      }
    });

    const clearUrl = () => {
      dom.urlInput.value = '';
      state.activePayload = '';
      dom.urlInput.focus();
      renderMainQr();
    };

    dom.clearUrlBtn.addEventListener('click', clearUrl);
    dom.resetDefaultBtn.addEventListener('click', () => {
      clearUrl();
      showToast('Input cleared');
    });

    // ECC segmented radio control
    document.querySelectorAll('.ecc-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const level = btn.getAttribute('data-ecc');
        if (!level) return;
        if (state.activeStyle.logoDataUrl && level !== 'H') {
          showToast('High (H) is required when a center logo is active');
          return;
        }
        state.eccLevel = level;
        renderMainQr();
      });
    });

    dom.copyUrlBtn.addEventListener('click', copyPayloadToClipboard);
    dom.downloadPngBtn.addEventListener('click', downloadHighResPng);
    dom.downloadSvgBtn.addEventListener('click', downloadVectorSvg);
    dom.quickResetStyleBtn.addEventListener('click', () => resetAllStyles(false));

    // Modal triggers
    dom.openBeautifyHeaderBtn.addEventListener('click', openBeautifyModal);
    dom.openBeautifyCardBtn.addEventListener('click', openBeautifyModal);

    dom.closeModalBtn.addEventListener('click', closeBeautifyModal);
    dom.cancelModalBtn.addEventListener('click', closeBeautifyModal);
    dom.applyModalBtn.addEventListener('click', commitDraftStyles);
    dom.resetStylesBtn.addEventListener('click', () => resetAllStyles(true));

    dom.beautifyModal.addEventListener('click', (e) => {
      if (e.target === dom.beautifyModal) {
        closeBeautifyModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.beautifyModal.classList.contains('hidden')) {
        closeBeautifyModal();
      }
    });

    // Logo drag & drop / file selection
    const setDropzoneActive = (isActive) => {
      dom.logoDropzone.classList.toggle('border-slate-900', isActive);
      dom.logoDropzone.classList.toggle('bg-slate-100/80', isActive);
    };

    ['dragenter', 'dragover'].forEach((eventName) => {
      dom.logoDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDropzoneActive(true);
      });
    });

    dom.logoDropzone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDropzoneActive(false);
    });

    dom.logoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDropzoneActive(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) processLogoFile(file);
    });

    dom.logoDropzone.addEventListener('click', () => dom.logoFileInput.click());
    dom.logoDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dom.logoFileInput.click();
      }
    });

    dom.logoFileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) processLogoFile(file);
    });

    dom.removeLogoBtn.addEventListener('click', removeDraftLogo);
    dom.loadSampleLogoBtn.addEventListener('click', loadSampleSnackLogo);

    // Style & preset controls
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyPresetToDraft(btn.getAttribute('data-preset')));
    });

    const bindDraftChoiceButtons = (selector, attrName, styleKey) => {
      document.querySelectorAll(selector).forEach((btn) => {
        btn.addEventListener('click', () => {
          state.draftStyle[styleKey] = btn.getAttribute(attrName);
          state.draftStyle.isCustomized = true;
          syncModalControlsFromDraft();
          renderModalPreview();
        });
      });
    };

    bindDraftChoiceButtons('.eye-style-btn', 'data-eye-style', 'eyeStyle');
    bindDraftChoiceButtons('.module-style-btn', 'data-module-style', 'moduleStyle');
    bindDraftChoiceButtons('.logo-shape-btn', 'data-shape', 'logoShape');

    dom.logoSizeSlider.addEventListener('input', (e) => {
      state.draftStyle.logoSizePercent = parseInt(e.target.value, 10);
      dom.logoSizeVal.textContent = `${state.draftStyle.logoSizePercent}%`;
      state.draftStyle.isCustomized = true;
      renderModalPreview();
    });

    const bindColorInput = (inputEl, styleKey) => {
      inputEl.addEventListener('input', (e) => {
        state.draftStyle[styleKey] = sanitizeHexColor(e.target.value, state.draftStyle[styleKey]);
        state.draftStyle.isCustomized = true;
        syncModalControlsFromDraft();
        renderModalPreview();
      });
    };

    bindColorInput(dom.eyeOuterColorInput, 'eyeOuterColor');
    bindColorInput(dom.eyePupilColorInput, 'eyePupilColor');
    bindColorInput(dom.moduleBodyColorInput, 'moduleColor');
    bindColorInput(dom.bgColorPicker, 'bgColor');
  }

  function init() {
    bindEvents();
    syncModalControlsFromDraft();
    renderMainQr();
  }

  init();
})();
