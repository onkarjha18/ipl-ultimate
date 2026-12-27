# Android Export Strategy (Godot 4 Native + Responsive Web)

A **web build** and a **native Android app** are NOT identical in performance. Use this two-track strategy:

## Track 1: Management, Lobby, Auction & Tournament (Web / PWA)
- Already responsive via React + Tailwind CSS on **desktop, laptop, Android phones, and Android tablets**.
- Optional Phase 14 packaging: wrap the built `frontend/dist/` with **Capacitor** if you want an Android APK icon on the home screen alongside Chrome/PWA install.

## Track 2: 3D Cricket Match (Godot 4 Native Android APK/AAB)
1. Install **Godot 4.3+** and **Export Templates** (`Editor -> Manage Export Templates`).
2. Install **OpenJDK 17** and **Android SDK Build Tools / Platform Tools**.
3. Open `godot-game/project.godot` in Godot 4.
4. Notice the project already uses **`GL Compatibility`** renderer for smooth performance on budget Android GPUs.
5. Add Android Export Preset (`Project -> Export -> Add -> Android`), configure package name (`com.iplultimate.game`), touch controls overlay (`TouchScreenButton` mapped to `shot_defend`, `shot_drive`, `shot_loft`, `camera_switch`), and export debug APK or Play Store AAB.
6. Test touch responsiveness, memory, and battery temperature on a real Android device separately from desktop web!
