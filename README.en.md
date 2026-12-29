<p align="center"><a href="README.md" lang="zh-CN">简体中文</a> | <strong>English</strong></p>

<p align="center"><img src="build/icon.png" width="96" height="96" alt="YingCheng icon" /></p>

<h1 align="center">YingCheng 映程</h1>

<p align="center">
  Plan on Windows and check off tasks on your Android home screen.
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/latest"><img src="https://img.shields.io/github/v/release/huachuanchuan/doEffectively?display_name=tag&sort=semver&style=flat-square" alt="Latest release" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?style=flat-square&logo=windows11&logoColor=white" alt="Windows 10 and 11" />
  <img src="https://img.shields.io/badge/Android-8%2B-18765B?style=flat-square" alt="Android 8 and later" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/huachuanchuan/doEffectively?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/latest">Published GitHub releases</a>
  &nbsp; | &nbsp; <a href="#sync-your-phone-and-pc">Pairing and sync</a>
</p>

YingCheng (映程, formerly GlassPlanner) works offline without a YingCheng account. The Windows app follows your wallpaper and docks in the top-right corner. On Android, home screen widgets show progress and let you add and complete tasks. Starting with 2.5.0, both apps support free local network sync and optional WebDAV storage.

<p align="center">
  <img src="docs/screenshots/tasks.png" width="320" alt="Light theme showing three tasks completed and two remaining today" />
  <img src="docs/screenshots/goals.png" width="320" alt="Dark theme showing elapsed time and the number of linked tasks completed for each goal" />
</p>

## Install and get started

The app interface is in Simplified Chinese. The labels below match the ones you’ll see on screen.

1. Download the installer and run it on Windows 10 version 2004 (build 19041) or later, or Windows 11 x64. If you’re upgrading from GlassPlanner, you can keep the existing installation directory. Your data stays in its original location.
2. Open **映程** and select **任务** (Tasks). Type a task in the bottom field and press Enter. Use `Ctrl + Shift + T` to show or hide the widget from any app.
3. Under **长期规划** (Goals), select **新建长期规划** (New goal) and set a start and end date. Return to Tasks and select the sliders next to the input field. Choose a goal under **关联长期规划** (Link to goal), then select **保存任务** (Save task).

In the photo book example above, **69%** of the scheduled time has elapsed. **关联 2/3** means two of the three linked tasks are complete. When the time bar reaches 100%, check off the goal yourself or use the menu to extend its deadline.

> The 2.5.0 build produces `映程_2.5.0.exe` and `YingCheng_2.5.0.apk`. The Windows installer is unsigned. Verify its source before running it. To back up your plans before upgrading, quit from the tray and copy `%APPDATA%\doeffectively\planner-data.json`.

## Sync your phone and PC

### Local network by default

1. Connect both devices to the same trusted network. A wired PC works too. Keep the Windows app running in the tray.
2. On Windows, open **设置 → 设备同步 → 开启局域网配对** to enable pairing. This starts a listener on TCP port `38421`. If prompted, allow access on private networks only. Keep this port off the public internet.
3. Install the APK and open **设备与设置 → 局域网直连**. Enter the PC’s private IPv4 address and 32-character pairing code, then tap **保存并连接**. If multiple addresses appear, use the one on your phone's subnet.
4. Wait for **已同步**, then create a task for today on Windows. Complete it on the phone and check **已完成** on Windows. If pairing fails, check for a changed PC address or guest Wi-Fi client isolation.

Keep the pairing code private. Select **停止直连并撤销配对** on Windows to revoke it. Unpaired devices store their own data locally.

### Optional WebDAV or NAS

Create a private folder with read and write permissions for a dedicated account. Select **WebDAV / NAS** on both devices. Enter the same HTTPS directory URL, such as `https://nas.example/dav/plans/`, username and app password. Choose **保存并同步** on Windows and **保存并连接** on Android. Use a direct URL and a trusted certificate. The server must support Basic authentication, strong ETags and conditional writes.

YingCheng charges no sync fee. The server stores a readable file named `yingcheng-v1.json`. Restrict access and keep backups. Selecting WebDAV stops local pairing. To switch back, disconnect WebDAV on the PC, enable pairing again and enter the new code in local network mode on your phone.

Both modes sync tasks, short-term plans, goals, completion and deletions. Appearance, reminder history and focus timers stay local. Edit offline and reopen the mobile app or tap **立即同步** after reconnecting. Edits to different items merge. For the same item, the newest edit or deletion wins for the entire record. Keep both clocks synchronized. Android checks about every 30 seconds in the foreground and requests a background check every 15 minutes. Power management can delay it. Windows polls WebDAV about once a minute.

### Xiaomi HyperOS home screen widgets

Open **设备与设置 → 桌面组件**, select a size and confirm placement. You can also long-press the home screen and search for **映程** in the widget picker. The app uses [Android AppWidget](https://developer.android.com/develop/ui/views/appwidgets). Exact placement depends on your launcher grid.

| Size | Content |
| --- | --- |
| 2 × 2 | Daily progress ring and pending count |
| 4 × 2 | Up to two tasks and deadlines |
| 4 × 4 | Up to six tasks and deadlines |

Tap **＋** to add a task or the circle next to a task to complete it. The ring counts tasks due today. The pending count includes overdue tasks. A translucent gradient and a light rim let the wallpaper show through. Adjust opacity and switch between white and dark text in settings. These screenshots are from an Android 15 emulator.

<p align="center">
  <img src="docs/screenshots/android.png" width="256" alt="Today's progress and pending tasks in the Android app" />
  <img src="docs/screenshots/widgets.png" width="256" alt="Translucent task list and progress widgets on the Android home screen" />
</p>

## Features

### Tasks and goals

- Press Enter to add a task directly. The sliders let you set a deadline, priority, short-term plan and linked goal.
- Filter by today, tomorrow, the next seven days or all tasks. Today includes overdue tasks from earlier dates. The seven-day window starts tomorrow. The progress ring counts only tasks due today.
- Sort by time or priority. Right-click a task to pin, edit, start a focus session or delete it. You have eight seconds to undo a deletion.
- Use the folder icon to manage short-term plans. The Goals tab shows each timeline and its linked task count. Use the menu to change an end date.
- Completed tasks and goals move to **已完成** (Completed). Uncheck an item to reopen it. While the app is running, it sends a Windows notification within five minutes of a task’s deadline.

### Focus timer

Select the stopwatch to start a 25-minute session with or without a linked task. When it ends, you can start a five-minute break. The timer keeps running when you return to the list or switch to mini mode. You can pause and resume it. Quitting the app ends the session.

### Desktop behavior

- The default window is 360 × 440. Drag an edge to resize it. Mini mode uses 320 × 72 and shows today’s progress and the next task or timer.
- Both modes dock in the top-right corner of the current display’s work area. Drag the widget to another monitor to dock it there.
- **适应当前分辨率** (Fit to display) is on by default. The widget adapts when the available area, resolution or display scaling changes.
- The installed app starts hidden in the system tray at Windows sign-in. Click the tray icon to show or hide it. Closing the window leaves the app running. Right-click the tray icon and select **退出** (Quit) to exit.

### Appearance

- **跟随桌面壁纸** (Follow wallpaper) is on by default. Accent, text and background colors follow the wallpaper on the current monitor. Turn it off to restore your manual colors.
- When Windows rotates wallpapers, the colors update automatically. If the monitor’s wallpaper is unavailable in a remote session, the app tries the Windows wallpaper cache and falls back to your chosen colors.
- Under **映程设置** (Settings), choose light or dark mode, opacity, font and text size. Changes apply and save automatically.
- Click the motto under today’s summary to edit it, or change it in Settings.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Ctrl + N | Focus the quick-add field |
| Ctrl + F | Search tasks, plans and goals |
| Ctrl + M | Toggle mini mode |
| Ctrl + Z | Undo the last deletion when the cursor is outside an input field |
| Esc | Return to the list or leave the current action |
| Ctrl + Shift + T | Show or hide the widget globally |

## Screenshots, recording and remote desktop

The default translucent window does not capture the desktop. It can appear in screenshots, recordings and remote sessions. Enabling **实时玻璃折射** (Live glass refraction) makes the app try to exclude both the window and the glass panel from Windows screen capture. If you see ghosting or the widget disappears in a remote session, turn refraction off. Wallpaper colors still work.

The native Windows effect uses Desktop Window Manager and hardware acceleration. If it is unavailable, the widget falls back to a single translucent window.

## Development

### Requirements

- Node.js 20 or later, preferably Node.js 22
- npm
- Windows 10 or 11 x64

### Run locally

```powershell
git clone https://github.com/huachuanchuan/doEffectively.git
cd doEffectively
npm ci
npm run dev
```

### Test

```powershell
npm test
```

Regression tests cover window size and corners, data validation, date filters, pinning, legacy plan links, goal timelines, wallpaper colors, ghosting and icon sizes.

### Build Android and run interoperability checks

Use PowerShell 7 on Windows. Set `JAVA_HOME` to JDK 17, `ANDROID_HOME` to an Android SDK with Platform 36 and Build Tools 35.0.0, and `KOTLIN_LIB` to the Gradle 8.14.3 `lib` folder containing the Kotlin 2.0.21 compiler and standard library. Run `npm ci` first. The interoperability test needs a free local port 38421 and the `org.json:json:20240303` test JAR from Maven.

```powershell
pwsh -File android/build.ps1
pwsh -File tests/mobile.ps1 -JsonJar 'C:\deps\json-20240303.jar'
```

The signed APK is written to `release/<version>/`. The first build creates a signing key and a password protected by the current Windows account under `%LOCALAPPDATA%\YingChengBuild`. Keep the original signing key for future updates and keep it out of source control.

### Build the Windows installer

After editing `public/favicon.svg`, run `npm run icon` to regenerate the desktop and tray icons. Settings uses the monochrome `public/mark.svg` in the current theme color.

```powershell
npm run build
```

The installer is written to `release/<version>/映程_<version>.exe`. The GitHub release uses an English filename. The installed executable retains the name `GlassPlanner.exe` for compatibility with existing shortcuts and sign-in settings.

## Technology

Electron, React 18, TypeScript, Vite, electron-store, [electron-liquid-glass](https://github.com/hicccc77/electron-liquid-glass) and electron-builder with NSIS.

## Project structure

```text
android/             Native Kotlin app, home screen widgets and APK build script
electron/
├─ main/             Windows, tray, notifications and data validation
└─ preload/          Restricted bridge to the renderer
src/
├─ App.tsx           Lists, navigation and settings
├─ Editors.tsx       Task, goal and appearance forms
├─ planner.ts        Filtering, sorting and progress calculations
├─ App.css           Layout and themes
└─ hooks/            Focus timer and task urgency
scripts/             Icon generation, previews and native glass checks
tests/               Regression tests
build/               Icons and packaging resources
```

## Privacy and storage

- No registration is required. Plans stay local until you pair devices or configure WebDAV. Paired devices exchange encrypted data over the LAN. WebDAV uploads plans to the configured directory. Preferences stay local.
- The installed app uses `electron-store` to save data in `%APPDATA%\doeffectively\planner-data.json`. To make a backup, quit the app from the tray and copy that file.
- The renderer runs in a sandbox with context isolation and no direct Node.js access. The main process validates plan data before saving it.
- Wallpaper sampling reads local files. With live refraction enabled, the GPU processes desktop frames locally. The app does not upload them.

## Contributing

Use [Issues](https://github.com/huachuanchuan/doEffectively/issues) to report bugs or suggest changes. Keep both READMEs in sync and run these commands before opening a pull request.

```powershell
npm test
npm run build
```

## License

Released under the [MIT License](LICENSE).
