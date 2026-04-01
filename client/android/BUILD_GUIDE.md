# Android APK 本地打包指南

## 一、环境准备

### 1. 安装 Java 17
```bash
# macOS (Homebrew)
brew install openjdk@17

# Ubuntu/Debian
sudo apt install openjdk-17-jdk

# Windows (下载安装包)
# https://adoptium.net/temurin/releases/?version=17
```

### 2. 安装 Android SDK
- 下载 Android Studio: https://developer.android.com/studio
- 或仅下载 Command-line Tools: https://developer.android.com/studio#command-line-tools-only

### 3. 设置环境变量
```bash
# macOS/Linux (~/.bashrc 或 ~/.zshrc)
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64  # Linux
# 或
export JAVA_HOME=/opt/homebrew/opt/openjdk@17  # macOS

export ANDROID_HOME=$HOME/Android/Sdk  # Linux
# 或
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS

export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/build-tools/36.0.0
```

### 4. 安装必要 SDK 组件
```bash
sdkmanager "platforms;android-36" "build-tools;36.0.0"
```

## 二、项目文件

### 需要导出的目录结构
```
client/
├── android/           # Android 原生项目
│   ├── app/
│   ├── build.gradle
│   ├── gradle/
│   ├── gradle.properties
│   ├── gradlew
│   ├── settings.gradle
│   └── local.properties  (需创建)
├── src/               # React Native 源码
├── app/               # Expo Router 路由
├── assets/            # 静态资源
├── components/        # 组件
├── screens/           # 页面
├── contexts/          # 上下文
├── hooks/             # 自定义 Hooks
├── i18n/              # 国际化
├── utils/             # 工具函数
├── types/             # 类型定义
├── app.config.ts
├── package.json
├── tsconfig.json
├── metro.config.js
└── babel.config.js

server/                # 后端代码（可选，如需本地测试）
```

### 创建 local.properties
在 `client/android/` 目录下创建 `local.properties` 文件：
```properties
# Linux
sdk.dir=/home/用户名/Android/Sdk

# macOS
sdk.dir=/Users/用户名/Library/Android/sdk

# Windows
sdk.dir=C:\\Users\\用户名\\AppData\\Local\\Android\\Sdk
```

## 三、打包命令

### 1. 进入项目目录
```bash
cd client/android
```

### 2. 赋予执行权限（macOS/Linux）
```bash
chmod +x gradlew
```

### 3. 构建 Release APK
```bash
# 首次构建（较慢）
./gradlew assembleRelease

# 后续构建（增量）
./gradlew assembleRelease --no-daemon
```

### 4. APK 输出位置
```
client/android/app/build/outputs/apk/release/app-release.apk
```

## 四、签名配置（可选）

### 1. 生成正式签名密钥
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore my-release-key.keystore \
  -alias my-key-alias \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### 2. 修改 app/build.gradle
```gradle
android {
    signingConfigs {
        release {
            storeFile file('my-release-key.keystore')
            storePassword '你的密钥库密码'
            keyAlias 'my-key-alias'
            keyPassword '你的密钥密码'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            // ... 其他配置
        }
    }
}
```

## 五、常见问题

### 1. JAVA_HOME 未设置
```
ERROR: JAVA_HOME is set to an invalid directory
```
**解决方案**: 检查 JAVA_HOME 环境变量是否正确指向 Java 17 安装路径

### 2. Android SDK 未找到
```
SDK location not found
```
**解决方案**: 创建 `local.properties` 文件并设置正确的 SDK 路径

### 3. 内存不足
```
Expiring Daemon because JVM heap space is exhausted
```
**解决方案**: 修改 `gradle.properties` 增加内存
```properties
org.gradle.jvmargs=-Xmx4g -XX:MaxMetaspaceSize=1g
```

### 4. 网络问题（下载依赖慢）
使用国内镜像，修改 `build.gradle`:
```gradle
allprojects {
    repositories {
        maven { url 'https://maven.aliyun.com/repository/google' }
        maven { url 'https://maven.aliyun.com/repository/public' }
        google()
        mavenCentral()
    }
}
```

## 六、快速测试

构建完成后，安装到设备：
```bash
adb install app/build/outputs/apk/release/app-release.apk
```

或在 Android Studio 中打开 `client/android` 目录，点击 Run 按钮。
