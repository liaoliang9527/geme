#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

if ! xcodebuild -version >/dev/null 2>&1; then
  echo "错误：未检测到 Xcode。请先从 Mac App Store 安装 Xcode，然后执行："
  echo "  sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"
  exit 1
fi

verCode=$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' ../AndroidManifest.xml)
verName=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' ../AndroidManifest.xml)
verCode=${verCode:-37}
verName=${verName:-2.26}

outDir="build"
rm -rf "$outDir"
mkdir -p "$outDir/Payload"

echo "正在编译 BlockZero iOS ${verName} (${verCode})..."
xcodebuild \
  -project BlockZero.xcodeproj \
  -scheme BlockZero \
  -configuration Release \
  -sdk iphoneos \
  -derivedDataPath "$outDir/DerivedData" \
  MARKETING_VERSION="$verName" \
  CURRENT_PROJECT_VERSION="$verCode" \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  build

appPath="$outDir/DerivedData/Build/Products/Release-iphoneos/BlockZero.app"
cp -R "$appPath" "$outDir/Payload/BlockZero.app"

ipaName="BlockZero-${verName}-unsigned.ipa"
(cd "$outDir" && zip -qry "../$ipaName" Payload)
ls -lh "$ipaName"
echo "已生成未签名 IPA：${ipaName}（可用 Sideloadly / AltStore / 爱思助手 / TrollStore 自签安装，或在 Xcode 中打开 BlockZero.xcodeproj 直接真机运行）"
