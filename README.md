<p align="center"><strong>简体中文</strong> | <a href="README.en.md" lang="en">English</a></p>

<p align="center"><img src="build/icon.png" width="96" height="96" alt="映程图标" /></p>

<h1 align="center">映程</h1>

<p align="center">
  把今天的待办和长期目标放在 Windows 桌面的右上角。
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/latest"><img src="https://img.shields.io/github/v/release/huachuanchuan/doEffectively?display_name=tag&sort=semver&style=flat-square" alt="最新版本" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?style=flat-square&logo=windows11&logoColor=white" alt="支持 Windows 10 和 Windows 11" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/huachuanchuan/doEffectively?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://github.com/huachuanchuan/doEffectively/releases/download/v2.4.1/YingCheng_2.4.1.exe"><strong>下载映程 2.4.1 · Windows x64</strong></a>
  &nbsp; | &nbsp; <a href="https://github.com/huachuanchuan/doEffectively/releases/latest">最新版本与更新记录</a>
</p>

映程（YingCheng，原 GlassPlanner）是一款桌面计划小组件，默认跟随壁纸配色，不占用任务栏。无需注册账号，计划、偏好和提醒记录都保存在本机。

<p align="center">
  <img src="docs/screenshots/tasks.png" width="320" alt="浅色任务视图，今日完成 3 项，还有 2 项待办" />
  <img src="docs/screenshots/goals.png" width="320" alt="深色长期规划视图，分别显示时间进度和关联任务完成数" />
</p>

## 安装与上手

1. 下载并运行 x64 安装包，支持 Windows 10 版本 2004（内部版本 19041）及以上版本和 Windows 11。升级时可以沿用 GlassPlanner 的安装目录，原有计划和设置会保留。
2. 打开映程，在“任务”底部输入第一项待办，按回车保存。按 `Ctrl + Shift + T` 可以随时显示或隐藏窗口。
3. 在“长期规划”中新建一个目标，填写起止日期。回到“任务”，点击快速输入框旁的调节图标，在“关联长期规划”中选择该目标并保存任务。

以上图中的摄影集为例，**69%** 表示计划周期已过去的时间，**关联 2/3** 表示三项关联任务已完成两项。时间走到 100% 后，仍需手动勾选目标，或从更多菜单中延期。

> 安装包尚未签名。首次运行时，Windows SmartScreen 可能显示安全提示，请先核对下载来源是否为本仓库的 Releases 页面。

## 主要功能

### 任务与规划

- 在“任务”底部输入内容并按回车快速添加。点击输入框右侧的调节图标，设置截止日期、优先级、短期计划和关联的长期规划。
- 按今天、明天、未来七天或全部筛选。今天也会列出以往逾期的待办，未来七天从明天起算。进度环只统计今天截止的任务。
- 点击时间或优先级切换排序，右键任务可置顶、编辑、开始专注或删除。删除后有 8 秒可以撤销。
- 点击文件夹管理短期计划。在“长期规划”中查看时间进度和关联任务数，点击更多操作可延期。
- 勾选完成的任务与规划会进入“已完成”，取消勾选即可恢复。应用运行时会在任务到期前 5 分钟内发送 Windows 通知。

### 专注计时

- 点击顶部番茄钟开始 25 分钟专注，可关联待办或自由计时。专注结束后可开始 5 分钟休息。
- 计时期间可返回列表或切换迷你模式，随时暂停和继续。退出程序会结束当前计时。

### 桌面体验

- 默认使用单窗口半透明背景。需要实时折射时可在设置中打开“实时玻璃折射”。
- 默认窗口为 360 × 440，可拖动边缘调整大小。迷你模式为 320 × 72，显示当天进度及下一项任务或计时。
- 默认适应当前屏幕可用区域，分辨率或缩放比例发生变化时自动调整。
- 普通和迷你窗口均紧贴当前屏幕工作区右上角。拖到另一块显示器后会在该屏幕右上角停靠。
- 托盘单击显示或隐藏，右键菜单可退出应用。
- 全局快捷键 `Ctrl + Shift + T` 显示或隐藏窗口。
- 安装版会随 Windows 登录启动，并默认隐藏在托盘中。

### 个性化

- 默认开启“跟随桌面壁纸”，按窗口所在显示器的壁纸调整强调色、文字和玻璃背景。关闭后恢复手动配色。
- Windows 壁纸轮换后自动取色。远程会话无法读取单屏壁纸时尝试系统壁纸缓存，均不可用时沿用手动颜色。
- 可在设置中切换浅色和深色，调整背景不透明度、字体和字号，或关闭“适应当前分辨率”。
- 点击今日进度标题下的座右铭可直接编辑，也可在设置中修改。
- 外观设置即时预览并自动保存。

原生折射需要桌面窗口管理器和硬件加速。折射不可用时，应用会回退到单窗口半透明背景。目前仅提供 Windows x64 安装包。

## 快捷键

| 按键 | 操作 |
| --- | --- |
| Ctrl + N | 聚焦快速添加任务 |
| Ctrl + F | 搜索所有任务和规划 |
| Ctrl + M | 切换迷你模式 |
| Ctrl + Z | 在输入框外撤销最近一次删除 |
| Esc | 返回列表或退出当前操作 |
| Ctrl + Shift + T | 全局显示或隐藏小组件 |

关闭窗口后，映程会继续驻留系统托盘。需要完全退出时，请在托盘菜单中选择“退出”。

## 关于截图与录屏

默认模式不采集桌面画面，截图、录屏或远程桌面可能显示窗口内容。打开“实时玻璃折射”后，程序会尝试将内容窗口和玻璃面板排除在 Windows 屏幕捕获之外。若出现重影或远程桌面看不到窗口，关闭该选项即可，壁纸配色仍然可用。

## 本地开发

### 环境

- Node.js 20 或更高版本，建议使用 Node.js 22
- npm
- Windows 10/11 x64

### 启动开发环境

```powershell
git clone https://github.com/huachuanchuan/doEffectively.git
cd doEffectively
npm ci
npm run dev
```

### 测试

```powershell
npm test
```

回归测试覆盖窗口尺寸和圆角、数据校验、日期筛选、置顶排序、旧计划关联、时间进度、壁纸取色、重影防护和多尺寸图标等行为。

### 构建 Windows 安装包

修改图标源文件 `public/favicon.svg` 后，运行 `npm run icon` 重新生成桌面和托盘图标。设置页使用同一图形的单色版 `public/mark.svg`，随主题配色。

```powershell
npm run build
```

安装包生成在 `release/<version>/映程_<version>.exe`。GitHub 上的安装包使用英文文件名。为兼容原有快捷方式和登录启动项，安装后的主程序仍叫 `GlassPlanner.exe`。

## 技术栈

- Electron
- React 18
- TypeScript
- Vite
- electron-store
- [electron-liquid-glass](https://github.com/hicccc77/electron-liquid-glass)
- electron-builder / NSIS

## 项目结构

```text
electron/
├─ main/             Electron 主进程、窗口、托盘、通知与数据校验
└─ preload/          受限的渲染进程桥接 API
src/
├─ App.tsx           计划管理与设置界面
├─ Editors.tsx       任务、规划和外观设置表单
├─ planner.ts        任务筛选、排序与进度计算
├─ App.css           布局与主题
└─ hooks/            专注计时与任务紧急度计算
scripts/             图标、预览和原生玻璃验证脚本
tests/               回归测试
build/               图标和打包资源
```

## 隐私与安全

- 不要求注册账号。
- 不上传计划或偏好设置。
- 数据通过 `electron-store` 保存在 `%APPDATA%\doeffectively\planner-data.json`。备份前请先从托盘退出应用，再复制该文件。
- 渲染进程启用沙箱和上下文隔离，并关闭 Node.js 直接访问。
- 主进程会校验渲染进程提交的计划数据后再写入本地存储。

壁纸取色只读取本机壁纸。开启实时玻璃折射后，桌面画面在本地 GPU 管线中处理，不会上传到网络。

## 参与贡献

欢迎通过 [Issues](https://github.com/huachuanchuan/doEffectively/issues) 报告问题或提出建议。提交 Pull Request 前，请同步修改中英文说明，并运行以下命令。

```powershell
npm test
npm run build
```

## 许可证

本项目基于 [MIT License](LICENSE) 开源。
