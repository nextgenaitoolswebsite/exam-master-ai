# ExamMaster AI - Android Build Instructions

## Overview

ExamMaster AI is a React web application packaged as a native Android app using **Capacitor**. The app runs as a WebView inside a native Android container, giving you access to device features like the camera, file storage, and push notifications while maintaining a single codebase.

## Prerequisites

### 1. Install Android Studio

Download and install [Android Studio](https://developer.android.com/studio) with the following components:
- Android SDK
- Android SDK Build-Tools
- Android SDK Platform-Tools
- Android Emulator (for testing)

### 2. Install Java Development Kit (JDK)

Android development requires JDK 17 or later. Install it from [Oracle](https://www.oracle.com/java/technologies/downloads/) or use [Adoptium](https://adoptium.net/).

### 3. Set Environment Variables

Add the following to your shell profile (`~/.bashrc`, `~/.zshrc`, or `~/.profile`):

```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

Then run: `source ~/.bashrc` (or restart your terminal).

## Build Steps

### Step 1: Build the Web App

```bash
npm run build
```

This creates the `dist/` directory with the production web bundle.

### Step 2: Initialize Capacitor (First Time Only)

```bash
npx cap init
```

When prompted:
- App name: `ExamMaster AI`
- App ID: `com.exammaster.ai`

### Step 3: Add Android Platform

```bash
npx cap add android
```

This creates the `android/` directory with the native Android project.

### Step 4: Sync Web Code to Android

```bash
npx cap sync android
```

This copies the `dist/` contents into the Android project's assets.

### Step 5: Open in Android Studio

```bash
npx cap open android
```

This opens the Android project in Android Studio where you can:
- Run on an emulator
- Run on a physical device
- Generate a signed APK or AAB for release

### Step 6: Build APK

In Android Studio:
1. **Build > Build Bundle(s) / APK(s) > Build APK(s)**
2. Or use the command line:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```

The debug APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

### Step 7: Install on Device

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

Or drag the APK onto a running emulator.

## Release Build (Signed APK/AAB)

For production distribution (Google Play Store):

1. Generate a keystore:
   ```bash
   keytool -genkey -v -keystore exammaster.keystore -alias exammaster -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Create `android/key.properties`:
   ```
   storePassword=your_store_password
   keyPassword=your_key_password
   keyAlias=exammaster
   storeFile=../exammaster.keystore
   ```

3. In Android Studio: **Build > Generate Signed Bundle / APK**

4. Select **Android App Bundle (AAB)** for Google Play Store, or **APK** for direct distribution.

## Environment Configuration

### Backend API URL

The app connects to your Nitro backend at `/api/`. In production, set the `VITE_API_URL` environment variable:

```bash
VITE_API_URL=https://your-api-domain.com/api npm run build
```

### Neon Auth Configuration

The app uses Neon Auth for authentication. Configure the following environment variables on your server:

```bash
NEON_AUTH_BASE_URL=https://your-auth-domain.com
APP_ORIGIN=https://your-app-domain.com
```

### OCR and AI Provider Configuration

API keys for Google Vision (OCR) and OpenAI (AI grading) are configured on the **server side only** — never in the Android app:

```bash
# Server .env.local
GOOGLE_VISION_API_KEY=your_google_vision_key
OPENAI_API_KEY=your_openai_key
OPENAI_GRADING_MODEL=gpt-4o-mini
PROVIDER_WORKSPACE_IDS=your_org_uuid_1,your_org_uuid_2
```

Organization administrators configure these through the Settings > Providers page in the app.

## Camera Permissions

The app requests camera access for scanning answer sheets. The Android manifest is automatically configured by Capacitor. On first use, the app will prompt the user to grant camera permission.

## File Storage

Answer sheet images are stored privately on the server. The Android app only stores temporary cached images during the scanning workflow.

## Testing

### Emulator

1. Create a virtual device in Android Studio (Device Manager)
2. Select a device with API level 24 or higher
3. Run the app from Android Studio

### Physical Device

1. Enable Developer Options on your Android device
2. Enable USB Debugging
3. Connect via USB
4. Run: `npx cap run android`

## Troubleshooting

### Build Fails

```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npx cap sync android
npx cap open android
```

### WebView Not Loading

Ensure the `dist/` directory exists and contains the built web app:
```bash
npm run build
npx cap sync android
```

### Camera Permission Denied

On Android 10+, camera permissions are requested at runtime. The app handles this automatically through Capacitor's Camera plugin.

### CORS Errors

Ensure your backend allows requests from the Android app's origin. The Nitro middleware handles CORS automatically for same-origin requests.

## Support

For issues with the Android build, check:
1. Android Studio build output
2. Capacitor logs: `npx cap log`
3. Chrome DevTools for remote debugging: `chrome://inspect`
