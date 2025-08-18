import UIKit
import React
import React_RCTAppDelegate
import FirebaseCore

@main
class AppDelegate: UIResponder, UIApplicationDelegate, RCTBridgeDelegate {
  
  var window: UIWindow?
  var bridge: RCTBridge?
  
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // ✅ Firebase 초기화 (에러 처리 추가)
    if FirebaseApp.app() == nil {
      FirebaseApp.configure()
      print("✅ Firebase 초기화 성공")
    } else {
      print("✅ Firebase 이미 초기화됨")
    }

    // React Native 초기화 전에 에러 핸들링 설정
    NSSetUncaughtExceptionHandler { exception in
      print("🚨 Uncaught Exception: \(exception.name) - \(exception.reason ?? "Unknown")")
      print("🚨 Stack Trace: \(exception.callStackSymbols)")
    }

    // 🔥 완전히 새로운 방식: 직접 RCTBridge 생성
    self.bridge = RCTBridge(delegate: self, launchOptions: launchOptions)
    
    let rootView = RCTRootView(bridge: self.bridge!, moduleName: "MyApp", initialProperties: nil)
    rootView.backgroundColor = UIColor.systemBackground
    
    self.window = UIWindow(frame: UIScreen.main.bounds)
    let rootViewController = UIViewController()
    rootViewController.view = rootView
    self.window?.rootViewController = rootViewController
    self.window?.makeKeyAndVisible()
    
    print("✅ AppDelegate 초기화 완료")
    return true
  }
  
  // 🔥 RCTBridgeDelegate 메서드 - 이제 여기서 직접 제어!
  func sourceURL(for bridge: RCTBridge) -> URL? {
#if DEBUG
    // 8083 포트에서 Metro bundler 사용 - 안전한 방식
    let bundleURL = URL(string: "http://localhost:8083/index.bundle?platform=ios&dev=true&minify=false")
    print("✅ 8083 포트 번들 URL: \(bundleURL?.absoluteString ?? "nil")")
    return bundleURL
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
