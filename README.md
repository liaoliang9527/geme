# 潜海突围 1.0
单关竖屏离线游戏，Android 8.0 起，建议使用已更新的 Android System WebView。无需联网或额外权限。
拖动移动，自动射击。拾取绿色晶体升级，可叠加 8 类强化。震爆冷却 9 秒，清除附近弹幕并短暂无敌。90 秒时出现海沟女王，击败即通关。每击破 3 只海怪结算 1 金币，胜利另奖 50。主动放弃没有奖励。改装及战绩保存在本机，清除应用数据会重置。
## 开发
在浏览器打开 assets/index.html 可试玩。node test.cjs 使用模拟画布执行战斗逻辑断言及五组模拟，不能替代设备测试。
macOS/Linux 使用 JDK、Android SDK platform android-35、build-tools 35.0.0。设置 ANDROID_HOME 指向 SDK，在本目录执行 bash build.sh 生成 ReefDive.apk。默认使用本机 Android 调试密钥，不存在时在 out 下生成。测试包仅供本地安装，正式上架需重新配置签名。使用不同密钥重装时需卸载旧包，注意本地存档会丢失。
