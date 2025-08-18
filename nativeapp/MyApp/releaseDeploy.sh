#!/bin/bash

# MyApp Release Build & Deploy Script
# 연결된 iOS 디바이스를 자동으로 감지하여 Release 빌드 후 배포

echo "🚀 MyApp Release Build & Deploy Script 시작"
echo "================================================="

# 현재 디렉토리 확인
if [[ ! -d "ios" ]]; then
    echo "❌ 오류: iOS 프로젝트 디렉토리를 찾을 수 없습니다."
    echo "   스크립트를 MyApp 프로젝트 루트에서 실행해주세요."
    exit 1
fi

# 연결된 iOS 디바이스 확인
echo "📱 연결된 iOS 디바이스 확인 중..."
DEVICE_INFO=$(xcrun xctrace list devices | grep "iPhone" | grep -v "Simulator" | head -1)

if [[ -z "$DEVICE_INFO" ]]; then
    echo "❌ 오류: 연결된 iPhone 디바이스를 찾을 수 없습니다."
    echo "   iPhone을 USB로 연결하고 다시 시도해주세요."
    exit 1
fi

# 디바이스 ID 추출
DEVICE_ID=$(echo "$DEVICE_INFO" | grep -o '[0-9A-F-]\{25,\}' | head -1)
DEVICE_NAME=$(echo "$DEVICE_INFO" | sed 's/.*} a.k.a. '\''//g' | sed 's/'\''.*//g')

if [[ -z "$DEVICE_ID" ]]; then
    echo "❌ 오류: 디바이스 ID를 추출할 수 없습니다."
    echo "   디바이스 정보: $DEVICE_INFO"
    exit 1
fi

echo "✅ 디바이스 발견: $DEVICE_NAME"
echo "   디바이스 ID: $DEVICE_ID"
echo ""

# Xcode 빌드 시작
echo "🔨 Release 빌드 시작..."
echo "   워크스페이스: ios/MyApp.xcworkspace"
echo "   스킴: MyApp"
echo "   구성: Release"
echo "   대상 디바이스: $DEVICE_ID"
echo ""

xcodebuild \
    -workspace ios/MyApp.xcworkspace \
    -scheme MyApp \
    -configuration Release \
    -destination "platform=iOS,id=$DEVICE_ID" \
    -allowProvisioningUpdates \
    -allowProvisioningDeviceRegistration \
    clean build

# 빌드 결과 확인
if [[ $? -ne 0 ]]; then
    echo "❌ 빌드 실패"
    echo "   Xcode 빌드 과정에서 오류가 발생했습니다."
    exit 1
fi

echo ""
echo "✅ 빌드 성공!"
echo ""

# 빌드된 앱 경로 확인
APP_PATH="/Users/kimjaehyeon/Library/Developer/Xcode/DerivedData/MyApp-gbfzskpmatdpbkbmmucfgoexkybo/Build/Products/Release-iphoneos/MyApp.app"

if [[ ! -d "$APP_PATH" ]]; then
    echo "❌ 오류: 빌드된 앱을 찾을 수 없습니다."
    echo "   예상 경로: $APP_PATH"
    exit 1
fi

# ios-deploy로 앱 설치
echo "📲 디바이스에 앱 설치 중..."
echo "   앱 경로: $APP_PATH"
echo "   대상 디바이스: $DEVICE_ID ($DEVICE_NAME)"
echo ""

ios-deploy --bundle "$APP_PATH" --id "$DEVICE_ID"

# 설치 결과 확인
if [[ $? -eq 0 ]]; then
    echo ""
    echo "🎉 배포 완료!"
    echo "================================================="
    echo "✅ MyApp이 성공적으로 $DEVICE_NAME 에 설치되었습니다."
    echo "   디바이스 ID: $DEVICE_ID"
    echo "   빌드 타입: Release"
    echo ""
    echo "📱 이제 디바이스에서 앱을 실행할 수 있습니다."
else
    echo ""
    echo "❌ 배포 실패"
    echo "   ios-deploy 과정에서 오류가 발생했습니다."
    exit 1
fi 