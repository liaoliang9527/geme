#!/bin/bash
set -eu
sdk=${ANDROID_HOME:-$HOME/Library/Android/sdk}
export PATH="$sdk/build-tools/35.0.0:$PATH"
jar="$sdk/platforms/android-35/android.jar"
verCode=$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' AndroidManifest.xml)
verName=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' AndroidManifest.xml)
apk="BlockZero-${verName}.apk"
ossBase="https://zygll.oss-cn-shanghai.aliyuncs.com"
mkdir -p out
rm -rf out/studio
javac --release 8 -classpath "$jar" -d out Watch.java ApkProvider.java
d8 --min-api 26 --lib "$jar" --output out out/studio/watch/block/*.class
aapt package -f -M AndroidManifest.xml -I "$jar" -S res -A assets -F out/base.apk
(cd out && aapt add base.apk classes.dex)
zipalign -f 4 out/base.apk out/aligned.apk
key=${DEBUG_KEYSTORE:-$HOME/.android/debug.keystore}
if [ ! -f "$key" ]; then
 key=out/debug.keystore
 [ -f "$key" ] || keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname CN=Debug
fi
apksigner sign --ks "$key" --ks-key-alias androiddebugkey --ks-pass pass:android --out "$apk" out/aligned.apk
apksigner verify --verbose "$apk"
sha=$(shasum -a 256 "$apk" | awk '{print $1}')
node -e '
const fs=require("fs");
const notes=fs.existsSync("CHANGELOG.txt")?fs.readFileSync("CHANGELOG.txt","utf8").trim():"1. 优化游戏体验与战斗手感\n2. 修复已知问题";
const meta={versionCode:Number(process.argv[1]),versionName:process.argv[2],apkUrl:process.argv[3],sha256:process.argv[4],changelog:notes,force:false};
fs.writeFileSync("version.json",JSON.stringify(meta,null,2)+"\n");
' "$verCode" "$verName" "${ossBase}/${apk}" "$sha"
echo "Generated version.json -> ${ossBase}/${apk}"
