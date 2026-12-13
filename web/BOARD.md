# ZTA-CNN board results

Based on ayushjo/zta-cnn main ac638a3. Static API responses and figures come from gh-pages 8d80bf9. Benchmark evidence is under public/bench. The software demo is independent of the local FPGA camera program.

Build from web in PowerShell with Node 22.18 and pnpm 10.

    pnpm install --frozen-lockfile
    $env:VITE_STATIC='1'
    $env:VITE_BASE='/zta-cnn/'
    pnpm run build
    Copy-Item dist/index.html dist/404.html
    New-Item -ItemType File dist/.nojekyll -Force

Publish the contents of dist at the gh-pages branch root, preserving existing custom domain configuration if applicable. The supplied Pages archive already includes the fallback and static data.

Run node pages.mjs after the build to generate direct links for all routes.
