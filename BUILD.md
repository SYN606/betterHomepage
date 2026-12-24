# BetterHomepage Build Instructions for Mozilla Add-ons (AMO) Reviewers

This extension is built using **SolidJS**, **Tailwind CSS v4**, and **Vite** (`rolldown-vite`).

## Prerequisites
- Node.js (v18+ or v20+) or Bun (v1.1+)
- npm, pnpm, or bun

## Steps to Reproduce the Extension Package

1. **Install Dependencies**:
   ```bash
   bun install
   # or
   npm install
   ```

2. **Build the Extension**:
   ```bash
   bun run build
   # or
   npm run build
   ```
   The built extension output is generated in the `extension/` directory.

3. **Package the Extension (Optional, using web-ext)**:
   ```bash
   bun run package
   # or
   npx web-ext build --source-dir extension --overwrite-dest
   ```
   The final packaged `.zip` will be produced in the `web-ext-artifacts/` folder.
