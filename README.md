# ExamMaster AI

ExamMaster AI is a mobile-first React app with a Nitro backend. This repository does **not** produce a native Android APK or a signed Play Store bundle.

## Current workflow

- Neon Auth handles account registration, email sign-in, sign-out, and password recovery. The app uses same-origin cookies; it does not store a bearer token in local storage. The profile supports display-name changes and device language/theme preferences.
- A signed-in user can create a private organization workspace. The backend derives the organization and role from the verified user’s membership. Self-registration cannot grant permission to an existing workspace. Membership administration and invitations are not yet available.
- The Neon development branch has tables for organizations, memberships, exams, questions, students, enrollments, sheets, and pages. Exams, questions, and students use tenant-filtered reads and writes. The dashboard uses actual exam and sheet counts.
- The scanner uses the Android browser’s camera or image picker. Users can reorder previews and save original JPEG, PNG, or WebP files to the workspace (up to 30 files and 3 MB total). Rotation affects the local preview only. Unsaved pages are not persisted. Saved pages require the same organization and a valid session; there are no public image URLs.
- OCR, AI grading, teacher approval, notifications, generated reports, PDF scan import, and native Android packaging are not complete. Do not use real student records until permissions, storage governance, and the end-to-end upload/retrieval tests have been verified in your deployment.

## Deployment and testing

Keep `DATABASE_URL` and `NEON_AUTH_BASE_URL` server-side. Configure the HTTPS app URL in Neon Auth’s trusted origins. When deploying behind a reverse proxy, make sure Nitro detects the correct HTTPS origin. Set `APP_ORIGIN` to the exact public origin if needed for write checks. Enable and verify Neon’s email delivery before relying on account recovery. Keep any future OCR or grading credentials server-only.

In Dyad’s **Tests** panel, run `workspace.spec.ts` against the isolated Neon branch. It covers signed-out access, a real test-user session, organization creation, exam persistence, and scan preview/upload. A physical Android smoke test should additionally check camera and file permissions, selection from Gallery, and sign-out followed by opening a previously available page URL. Use non-sensitive test images.

## Android packaging path

1. Deploy the production Nitro build behind HTTPS and verify the test flows above on Chrome for Android. Chrome’s **Add to Home screen** may add a shortcut; that is not a native Android app or an installable PWA.
2. To distribute an APK or Play Store bundle, configure a Capacitor Android project for the React client and keep Nitro, Neon, and private storage on the server. Configure and test the Android client’s API origin, session cookies, reset-link return path, and camera/file handling on physical devices. An Android WebView’s origin is not automatically the Nitro server’s origin.
3. After those checks, use Android Studio’s **Generate Signed Bundle / APK** workflow. No signed Android build is included here.
