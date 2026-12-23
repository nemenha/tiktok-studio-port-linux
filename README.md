# TikTok Studio for Linux

An unofficial Electron desktop wrapper for TikTok's Studio web app. It opens the official `https://www.tiktok.com/tiktokstudio` service and keeps its sign-in session in the app's local Chromium profile.

This project does not include TikTok's service or bypass its account, region, or age requirements. TikTok controls which Studio features are available to each account. This project is not affiliated with TikTok.

## Run the AppImage

Download the AppImage for your CPU architecture, then run:

```sh
chmod +x tiktok-studio-*.AppImage
./tiktok-studio-*.AppImage
```

The AppImage targets common Linux distributions. AppImages are architecture-specific: use the `x64` build for Intel/AMD 64-bit PCs or the `arm64` build for 64-bit ARM devices.

## Build

Requirements: Node.js 22 or newer and npm.

```sh
npm install
npm start
npm run dist
```

`npm run dist` builds an AppImage for the current CPU. `npm run dist:all` builds x64 and arm64 AppImages in `dist/`.
