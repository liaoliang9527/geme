#!/bin/bash
set -eu
sdk=${ANDROID_HOME:-$HOME/Library/Android/sdk}
export PATH="$sdk/build-tools/35.0.0:$PATH"
jar="$sdk/platforms/android-35/android.jar"
mkdir -p out
javac --release 8 -classpath "$jar" -d out Dive.java
d8 --min-api 26 --lib "$jar" --output out out/studio/reef/dive/*.class
aapt package -f -M AndroidManifest.xml -I "$jar" -S res -A assets -F out/base.apk
(cd out && aapt add base.apk classes.dex)
zipalign -f 4 out/base.apk out/aligned.apk
key=${DEBUG_KEYSTORE:-$HOME/.android/debug.keystore}
if [ ! -f "$key" ]; then
 key=out/debug.keystore
 [ -f "$key" ] || keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname CN=Debug
fi
apksigner sign --ks "$key" --ks-key-alias androiddebugkey --ks-pass pass:android --out ReefDive.apk out/aligned.apk
apksigner verify --verbose ReefDive.apk
