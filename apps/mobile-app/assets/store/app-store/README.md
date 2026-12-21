# App Store screenshots

The `en-US` folder contains three composed screenshots for the iPhone 17 Pro (6.3-inch), iPhone 17 Pro Max (6.9-inch), and 13-inch iPad display classes. Each composition places a screen from the current HASHPASS app inside a matching portrait device frame, with a geometric backdrop and a feature caption. The iPhone frame includes a Dynamic Island cutout; the iPad frame includes a front camera. Neither composition includes operating-system status icons or a simulated status bar.

The app screens were rendered from the responsive Expo app in Chromium at 402 × 874 CSS pixels (3×) for iPhone 17 Pro, 440 × 956 CSS pixels (3×) for iPhone 17 Pro Max, and 1032 × 1376 CSS pixels (2×) for iPad. These are web-rendered captures, not screenshots taken on physical Apple devices. No physical iPad was available.

The iPhone Explore captures open at the event listing, with the search, filters, section heading, and event cards visible together. This avoids starting partway through the pass carousel. The iPad Explore capture retains the broader top-of-page layout.

The attendee demo account currently contains expired 2026 passes. The pass screenshot preserves the visible `EXPIRED` state and does not show a QR code.

No standalone Wallet or PIN screen is included. The passes composition shows the pass carousel within Explore.

To upload only these screenshots, dispatch `.github/workflows/mobile-ios-release.yml` with `screenshots_only` enabled. It replaces screenshots for the locales included in this folder; it does not upload a build, edit other App Store metadata, or submit the app for review. Fastlane's precheck is disabled for this API-key screenshot-only operation. If `app_version` is supplied, the lane first reads App Store Connect's current editable iOS version and stops before upload if the requested version does not match. Apple's current accepted display sizes are listed in the [App Store Connect screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications).
