```markdown
# Kept

Kept is a 100% offline React Native (Expo / TypeScript) app designed as a local vault for receipts, warranties, medicine boxes, parking spots, and notes—paired with daily elderly maintenance alarms, intake logging, and local vault maintenance tools.

## Features

- **100% offline architecture**: No backend, no external APIs, and `android.permission.INTERNET` blocked in `app.json`.
- **Local vault & media**: Stores reminders in SQLite (`expo-sqlite`) and copies photos into private app storage (`kept_images/`).
- **Elderly maintenance (Care tab)**: Daily, weekly, and one-time medicine/hydration alarms, `Mark taken` tracking, intake logs, and Android Clock alarm intents.
- **Vault maintenance**: Storage diagnostics, orphaned image cleanup, SQLite `WAL` checkpoint/`VACUUM`, JSON snapshot export, completed-item purge, and full vault reset.
- **Flat high-contrast UI**: Zero gradients, no pure `#FFFFFF`, circular-reveal Light/Dark theme switcher persisted in `AsyncStorage`, and 5 editable time-of-day greetings.
- **Device integrations**: Local notifications (`expo-notifications`), Android Calendar (`ACTION_INSERT`), and Clock (`ACTION_SET_ALARM`).

## Prerequisites

- **Laptop/PC**: Node.js `v22.13+` (tested with `v24.x`), npm, and Git.
- **Android phone (for Expo Go)**: Expo Go compatible with **Expo SDK 58**.
- **Android APK / Emulator (optional)**: Android Studio with SDK/ADB for local emulators or standalone APK builds.

## Step-by-Step Installation

### 1. Get the Project on Your Laptop

1. Extract `kept-app` (or clone your GitHub repository) to a local folder, e.g. `C:\Users\Clyde\kept-app`.
2. Open PowerShell or Terminal inside the project folder:
   ```bash
   cd C:\Users\Clyde\kept-app

```

3. Verify Node.js:
```bash
node -v

```


4. Install dependencies (use `--legacy-peer-deps` if npm reports React 19 / peer conflicts from the SDK 58 upgrade):
```bash
npm install

```


If you hit `ERESOLVE` on peer dependencies:
```bash
npm install --legacy-peer-deps

```


5. Check project health:
```bash
npx expo-doctor@latest

```



### 2. Run Locally on Your Laptop

#### Option A: Web Preview (UI check only)

```bash
npm run web

```

Or start Expo and press `w`. Note that browser mode does not replicate native SQLite vault paths, Android intents, or OS alarm channels.

#### Option B: Android Emulator (Android Studio)

1. Open **Android Studio > Virtual Device Manager** and start an Android Virtual Device (AVD).
2. Run:
```bash
npm run android

```


Or start Expo and press `a`.

#### Option C: Localhost / Clear Cache

```bash
npx expo start --localhost -c

```

### 3. Run on Your Phone (Expo Go)

#### Method 1: Same Wi-Fi Network

1. Connect your laptop and Android phone to the **same Wi-Fi network** (disable VPNs or AP/client isolation).
2. Start Metro:
```bash
npx expo start -c

```


3. Open **Expo Go** on your phone and scan the QR code.

#### Method 2: USB Cable (ADB Reverse — Recommended if Wi-Fi Blocks Port 8081)

1. Enable **USB debugging** in Android Developer Options and connect your phone via USB.
2. Forward Metro's port:
```bash
adb reverse tcp:8081 tcp:8081

```


3. Start Expo in localhost mode:
```bash
npx expo start --localhost -c

```


4. Open the project in Expo Go or scan the QR code.

#### Method 3: Tunnel (If LAN and USB Both Fail)

```bash
npx expo login
npx expo start -c --tunnel

```

*(Or try `npx expo start -c --tunnel ngrok` if your CLI supports it.)*

### 4. Build a Standalone Android APK (Full Offline & Alarm Channel Testing)

Expo Go on Android SDK 58 can reject certain notification channel options (`NullPointerException` in `setNotificationChannelAsync`) and cannot enforce a custom standalone manifest the same way as a compiled app.

#### Option A: Local Android Studio / Gradle Build

1. Generate native Android files:
```bash
npx expo prebuild --platform android

```


2. Open `android/` in **Android Studio**, or build from the terminal:
```bash
cd android
./gradlew assembleRelease

```


*(On Windows PowerShell, use `.\gradlew.bat assembleRelease`.)*
3. Copy the generated `.apk` from `android/app/build/outputs/apk/release/` to your phone, enable **Install unknown apps** for your file manager/browser, and install it.

#### Option B: EAS Build (Cloud APK)

1. Install EAS CLI and sign in:
```bash
npm install -g eas-cli
eas login

```


2. Configure `eas.json` with an Android `apk` build profile (`"buildType": "apk"`), then run:
```bash
eas build -p android --profile preview

```


3. Download and install the APK on your phone.

## Troubleshooting

* **`Failed to download remote update` (`IOException`)**: Switch to USB (`adb reverse tcp:8081 tcp:8081`), check firewall rules on port `8081`, or use tunnel mode.
* **SDK mismatch in Expo Go**: Keep the project aligned to SDK 58 and verify missing packages (such as `react-native-gesture-handler`, `react-native-worklets`, `src/screens/MaintenanceScreen.tsx`, and `src/utils/maintenanceService.ts`) are present.
* **`ExpoNotificationChannelManager.setNotificationChannelAsync` `NullPointerException`**: Keep channel setup guarded in `try/catch` for Expo Go and verify alarm/DND behavior in a compiled APK/dev build.

```

```