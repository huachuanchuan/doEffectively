<p align="center"><a href="README.md" lang="zh-CN">简体中文</a> | <strong>English</strong></p>

<p align="center"><img src="build/icon.png" width="96" height="96" alt="YingCheng icon" /></p>

<h1 align="center">YingCheng 映程</h1>

<p align="center">
  Keep today’s tasks and long-term goals together in the top-right corner of your Windows desktop.
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/latest"><img src="https://img.shields.io/github/v/release/huachuanchuan/doEffectively?display_name=tag&sort=semver&style=flat-square" alt="Latest release" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?style=flat-square&logo=windows11&logoColor=white" alt="Windows 10 and 11" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/huachuanchuan/doEffectively?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/download/v2.4.1/YingCheng_2.4.1.exe"><strong>Download YingCheng 2.4.1 for Windows x64</strong></a>
  &nbsp; | &nbsp; <a href="https://github.com/huachuanchuan/doEffectively/releases/latest">Latest release and notes</a>
</p>

YingCheng (映程, formerly GlassPlanner) is a desktop planner that picks up colors from your wallpaper and stays out of the taskbar. Your plans, preferences and reminder history stay on your computer. No account is required.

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

> The installer is unsigned. Windows SmartScreen may show a warning on first launch. Verify that you downloaded it from this repository’s Releases page.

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

The native effect uses Desktop Window Manager and hardware acceleration. If it is unavailable, the widget falls back to a single translucent window. Installers are currently available for Windows x64 only.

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

- No registration is required. The app does not upload your plans or preferences.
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
