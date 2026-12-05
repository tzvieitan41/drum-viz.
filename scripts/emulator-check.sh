#!/usr/bin/env bash
# Runs on the CI emulator: installs the test APK, opens it, taps a few things and keeps screenshots and the log.
set -x
mkdir -p shots
adb install -r out/StikkoDrum-test.apk > shots/install.txt 2>&1
adb logcat -c
adb shell am start -W -n com.stikkodrum.app/.MainActivity > shots/start.txt 2>&1
sleep 25
adb exec-out screencap -p > shots/1-launch.png
W=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1); echo "screen $W" > shots/info.txt
WX=${W%x*}; WY=${W#*x}
adb shell input tap $((WX/2)) $((WY*88/100))      # the intro's "let's go" button, near the bottom
sleep 3; adb exec-out screencap -p > shots/2-after-intro.png
adb shell input keyevent KEYCODE_BACK              # back on the main screen: should leave the app
sleep 3; adb shell dumpsys activity activities | grep -E "mResumedActivity|topResumedActivity" > shots/after-back.txt
adb shell am start -W -n com.stikkodrum.app/.MainActivity >/dev/null 2>&1
sleep 8; adb exec-out screencap -p > shots/3-reopen.png
adb shell dumpsys package com.stikkodrum.app | grep -E "versionCode|versionName|targetSdk|minSdk" > shots/package.txt
adb logcat -d | grep -iE "chromium|Capacitor|Console|AndroidRuntime|stikkodrum|FATAL" | tail -300 > shots/logcat.txt
exit 0
