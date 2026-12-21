# App Store screenshots

The `en-US` folder contains three composed screenshots for the iPhone 17 Pro (6.3-inch), iPhone 17 Pro Max (6.9-inch), and 13-inch iPad display classes. Each composition uses a screen from the current HASHPASS app with a geometric backdrop and feature caption. No mobile operating-system status bar is included.

The app screens were rendered from the responsive Expo app in Chromium at 402 × 874 CSS pixels (3×) for iPhone and 1032 × 1376 CSS pixels (2×) for iPad. The 1320 × 2868 iPhone 17 Pro Max files are resampled versions of the matching 1206 × 2622 composition. These are web-rendered captures, not screenshots taken on physical Apple devices. No physical iPad was available.

The attendee demo account currently contains expired 2026 passes. The pass screenshot preserves the visible `EXPIRED` state and does not show a QR code.

To upload only these screenshots, dispatch `.github/workflows/mobile-ios-release.yml` with `screenshots_only` enabled. It replaces screenshots for the locales included in this folder; it does not upload a build, edit other App Store metadata, or submit the app for review. Apple’s current accepted display sizes are listed in the [App Store Connect screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications).
