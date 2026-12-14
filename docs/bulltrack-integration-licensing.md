# BullTrack integration: licensing and release checklist

Status: technical review only; not a legal clearance or production approval.

## Third-party attribution
BullTrack — Copyright (C) 2026 Thomasff. Upstream declares AGPL-3.0-or-later.
- Source: https://github.com/Thomasff/BullTrack
- License: https://github.com/Thomasff/BullTrack/blob/master/LICENSE
- Third-party notices: https://github.com/Thomasff/BullTrack/blob/master/THIRD_PARTY_NOTICES.md
- Detection model: https://github.com/Thomasff/BullTrack/releases/tag/model-v1
- Ultralytics licensing: https://www.ultralytics.com/license

The upstream README identifies the trained YOLO11s model as AGPL-3.0. Preserve upstream and dependency notices. These links are attribution, not an offer of corresponding source for any modified build.

## Existing interface
The standalone Android detector sends confirmed-round JSON into the DARTIQ test and authenticated pilot pages via window.dartiqReceiveConfirmedRounds. The pilot validates dart scores and ring types, rejects corrected or duplicated imported rounds, and passes accepted visits to DARTIQ scoring. The local test does not write to Glide. A native bridge is not proof of legal independence, and the native source/build has not yet been audited.

Keep detector code, model weights, native build and applicable corresponding source in a separate repository from independent DARTIQ services. Prefer a documented general-purpose score-data interchange between independently runnable programs. No new detector code or model weights should be copied into this repository pending review.

## Release gates
- [x] Locate native integration branch, pinned upstream revision and model release in workflow (APK artifact itself not independently inspected).
- [ ] Review the native bridge and DARTIQ combination with qualified open-source counsel.
- [ ] Confirm source distribution and network-source obligations, including complete corresponding source/build scripts where required; preserve notices and provide required source access to recipients.
- [ ] Obtain written alternative licensing from relevant BullTrack rights holders if pursuing proprietary integration, and separately resolve Ultralytics/model and dependency rights. Confirm the scope, distribution terms and any fees.
- [ ] Verify authorized pilot users, scoring integrity and real-device end-to-end operation before promoting to production.

Until these gates are resolved, do not distribute a new modified native APK to customers or promote this pilot into the public paid autoscoring flow. Keep existing production entry points unchanged.

## Native build audit — 2026-12-14
- Branch: integration/bulltrack-native.
- Upstream revision: c3ab227185db1f03cdb4f8c1b2076802d9db6aea.
- Workflow: .github/workflows/bulltrack-native-test.yml; model-v1 files are SHA-256 verified.
- Patch script: integrations/bulltrack/prepare-build.cjs modifies GameScreen, application ID, name, dependency list and native panel; includes a WebView targeting the DARTIQ pilot.
- Workflow archives tracked patched source plus generated panel files and model files with APK, but retains artifacts for seven days. Audit actual archive completeness, build instructions, dependency sources or source offers, notice display and durable recipient access before distribution; a temporary archive is not a compliance determination.
- The current native README describes a local-only panel, whereas the current patch script also contains a remote pilot bridge. Reconcile documentation before release.
- The test APK is debug-signed; no commercial production build approved.
- Commercial inquiry sent to Ultralytics on 2026-12-14; no terms agreed. Upstream GitHub issue submission was blocked by connector permissions; maintainer outreach remains pending.
