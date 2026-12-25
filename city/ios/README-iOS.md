# 零点街区 · iOS 原生打包指南

本目录包含完整的 iOS 原生 `WKWebView` 工程，直接复用上级目录 `../assets` 的全部最新游戏代码与资源，无需重复拷贝。

## 前置条件
1. 从 Mac App Store 安装 **Xcode**。
2. 安装完成后在终端执行一次：
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```

## 方式一：Xcode 直接真机安装（推荐自己手机玩，免费 Apple ID 即可）
1. 双击打开 `city/ios/BlockZero.xcodeproj`。
2. 左侧选中 `BlockZero` 工程 → `Signing & Capabilities`：
   - 勾选 **Automatically manage signing**；
   - 在 `Team` 下拉框登录你的免费 Apple ID（如果提示 Bundle Identifier 已被占用，把 `studio.watch.block` 改成任意唯一标识如 `studio.watch.block.myname`）。
3. 数据线连接 iPhone，顶部选择你的真机，按 `Cmd + R` 一键编译安装（首次运行在 iPhone「设置 → 通用 → VPN 与设备管理」中信任开发者证书即可）。

## 方式二：一键打包 `.ipa`（供爱思助手 / Sideloadly / AltStore / TrollStore 安装）
在终端执行：
```bash
cd /Users/mac/Documents/work/pj4/city/ios
bash build-ios.sh
```
脚本会自动同步 `AndroidManifest.xml` 的版本号，生成 `BlockZero-<版本号>-unsigned.ipa`：
- **Sideloadly / AltStore / 爱思助手**：直接拖入 `.ipa`，填入 Apple ID 即可自签安装到 iPhone（免费账号每 7 天续签一次，付费开发者账号有效期 1 年）。
- **TrollStore 设备**：直接导入即可永久免签安装。
