# App Store screenshots

The `en-US` folder contains three composed screenshots for the iPhone 17 Pro (Dynamic Island, medium display), iPhone 17 Pro Max (Dynamic Island, large display), and 13-inch iPad display classes. Each composition places a screen from the current HASHPASS app inside a matching portrait device frame, with a geometric backdrop and a feature caption. The iPhone frame includes a Dynamic Island cutout; the iPad frame includes a front camera. Neither composition includes operating-system status icons or a simulated status bar.

## App Store Connect dimensions

Keep each export in the device-size group that matches its pixel dimensions. The suffix in each filename is the exact pixel size; files are portrait PNGs with no alpha channel.

| App Store Connect group | Required/accepted portrait dimensions | Files in this folder |
| --- | --- | --- |
| iPhone with Dynamic Island (medium display; 6.1-inch or 6.3-inch upload section) | 1179 × 2556 or 1206 × 2622 | `*-1206x2622.png` |
| iPhone with Dynamic Island (large display) | 1260 × 2736, 1290 × 2796, or 1320 × 2868 | `*-1320x2868.png` |
| iPad 13-inch display | 2064 × 2752 or 2048 × 2732 | `*-2064x2752.png` |
| iPhone Duo (outer display; optional for this app today) | 1398 × 2034 | No asset currently |
| iPhone Duo (inner display; optional for this app today) | 2007 × 2853 | No asset currently |

The `1320x2868` files are valid for the **large-display** iPhone group. App Store Connect rejects them when they are dragged into the **medium-display** group, which accepts `1179x2556` or `1206x2622`. For the required medium-display upload, use the matching `*-1206x2622.png` files. Keep the `*-1320x2868.png` files only for the separate large-display group. Do not resize a large-display image and rename it as a medium-display capture; export/render the correct device layout at its target dimensions.

Apple can scale screenshots down for smaller compatible devices when a screenshot is uploaded at a supported higher resolution. Check the selected device group in App Store Connect before uploading rather than relying on a generic screenshot-size hint.

The iPhone Duo screenshots are not part of the current set. Apple says they become required starting in April 2027 for apps using the iOS 27.1 SDK or later. Apple Watch screenshots are only required for an app that includes a watchOS app; HASHPASS does not currently ship one.

The app screens were rendered from the responsive Expo app in Chromium at 402 × 874 CSS pixels (3×) for iPhone 17 Pro (1206 × 2622), 440 × 956 CSS pixels (3×) for iPhone 17 Pro Max (1320 × 2868), and 1032 × 1376 CSS pixels (2×) for iPad (2064 × 2752). These are web-rendered captures, not screenshots taken on physical Apple devices. No physical iPad was available.

The iPhone Explore captures open at the event listing, with the search, filters, section heading, and event cards visible together. This avoids starting partway through the pass carousel. The iPad Explore capture retains the broader top-of-page layout.

The attendee demo account currently contains expired 2026 passes. The pass screenshot preserves the visible `EXPIRED` state and does not show a QR code.

No standalone Wallet or PIN screen is included. The passes composition shows the pass carousel within Explore.

To upload only these screenshots, dispatch `.github/workflows/mobile-ios-release.yml` with `screenshots_only` enabled. It replaces screenshots for the locales included in this folder; it does not upload a build, edit other App Store metadata, or submit the app for review. Fastlane's precheck is disabled for this API-key screenshot-only operation. If `app_version` is supplied, the lane first reads App Store Connect's current editable iOS version and stops before upload if the requested version does not match. Apple's accepted sizes can change; verify the target display group against the [App Store Connect screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) before making new exports.

Screenshot-only uploads use an Ubuntu runner because this Fastlane lane does not build or sign an iOS app. iOS archive and TestFlight jobs continue to use macOS.

For any manual iOS workflow run, dispatch the workflow from `main` or the same release tag, set `ref` to the exact `vX.Y.Z` tag, and explicitly choose the `submit` boolean. The workflow rejects branch names, commit SHAs, mismatched tag refs, and mobile-version/tag mismatches before building or uploading. Use `submit=false` with `screenshots_only=true`.
