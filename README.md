# Meditations — Anglican Prayer Beads

An interactive Anglican prayer beads booklet crafted for following meditative prayers bead by bead and section by section, packaged for Web and Android (APK) via Capacitor.

## Upload to GitHub & Get the Android APK Automatically

1. **Create a new GitHub repository** on [github.com](https://github.com/new).
2. **Push this project to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Meditations app with Android APK build"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. **Wait ~2–3 minutes** for the **Build Android APK** GitHub Action (`Actions` tab) to finish.
4. **Download `Meditations.apk`** directly on your Android phone or computer from either:
   - Your repository's **Releases** page (`Meditations Android APK (Latest)` -> `Meditations.apk`), or
   - The **Actions** tab -> latest **Build Android APK** run -> **Artifacts** -> `Meditations-Android-APK`.
5. **Install on Android**:
   - Open the downloaded `Meditations.apk` file on your Android device.
   - If prompted, allow **"Install unknown apps"** for your browser or file manager, then tap **Install**.

## Local Development & Manual APK Build

```bash
# Run web app locally
npm install
npm run dev

# Build web bundle and sync to Android project
npm run android:sync

# Build debug APK locally (requires Java 21 + Android SDK)
npm run android:apk
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```
