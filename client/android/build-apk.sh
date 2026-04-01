#!/bin/bash
# Android APK 打包脚本

set -e

echo "=========================================="
echo "  Android APK 打包脚本"
echo "=========================================="

# 检查 Java
if ! command -v java &> /dev/null; then
    echo "❌ 错误: Java 未安装，请先安装 Java 17"
    echo "   macOS: brew install openjdk@17"
    echo "   Linux: sudo apt install openjdk-17-jdk"
    exit 1
fi

# 检查 JAVA_HOME
if [ -z "$JAVA_HOME" ]; then
    echo "⚠️  JAVA_HOME 未设置，尝试自动检测..."
    export JAVA_HOME=$(dirname $(dirname $(readlink -f $(which java))))
    echo "   使用: $JAVA_HOME"
fi

# 检查 Android SDK
if [ -z "$ANDROID_HOME" ]; then
    echo "❌ 错误: ANDROID_HOME 未设置"
    echo "   请设置 ANDROID_HOME 环境变量指向你的 Android SDK 目录"
    echo "   macOS: export ANDROID_HOME=\$HOME/Library/Android/sdk"
    echo "   Linux: export ANDROID_HOME=\$HOME/Android/Sdk"
    exit 1
fi

# 检查 local.properties
if [ ! -f "local.properties" ]; then
    echo "⚠️  local.properties 不存在，正在创建..."
    echo "sdk.dir=$ANDROID_HOME" > local.properties
    echo "   已创建 local.properties"
fi

# 显示环境信息
echo ""
echo "环境信息:"
echo "  Java: $(java -version 2>&1 | head -1)"
echo "  JAVA_HOME: $JAVA_HOME"
echo "  ANDROID_HOME: $ANDROID_HOME"
echo ""

# 清理旧构建
echo "清理旧构建..."
./gradlew clean 2>/dev/null || true

# 构建 APK
echo ""
echo "开始构建 Release APK..."
./gradlew assembleRelease --no-daemon

# 检查输出
APK_PATH="app/build/outputs/apk/release/app-release.apk"
if [ -f "$APK_PATH" ]; then
    echo ""
    echo "=========================================="
    echo "✅ 构建成功!"
    echo "=========================================="
    echo "APK 路径: $APK_PATH"
    echo "文件大小: $(du -h $APK_PATH | cut -f1)"
    echo ""
    echo "安装命令: adb install $APK_PATH"
else
    echo "❌ 构建失败，未找到 APK 文件"
    exit 1
fi
