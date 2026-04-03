# T0049: Security Visitor Management - Installation Instructions

## Required Package Installation

Before the visitor management features will work, you need to install the QR code scanning library:

```bash
npm install html5-qrcode
```

## What This Adds

The `html5-qrcode` package enables:
- QR code scanning using device camera (mobile/desktop)
- Real-time QR validation for pre-approved visitors
- Camera access for visitor photo capture

## Alternative if Package Not Available

If you cannot install `html5-qrcode` immediately, you can temporarily disable the QR scanner feature by:

1. Comment out the QR Scanner button in SecurityVisitorPage.tsx
2. Focus on manual visitor entry only

The rest of the visitor management system will work without the QR scanner.
