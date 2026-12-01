// swift-tools-version: 5.9
import PackageDescription

// Local SPM wrapper for @perfood/capacitor-healthkit (CocoaPods-only upstream).
// Mirrors the podspec: compiles the Swift plugin + ObjC bridge registration,
// links HealthKit, and depends on the same capacitor-swift-pm version as CapApp-SPM.
let package = Package(
    name: "CapacitorHealthkitPlugin",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "CapacitorHealthkitPlugin", targets: ["CapacitorHealthkitPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", exact: "8.3.0"),
    ],
    targets: [
        .target(
            name: "CapacitorHealthkitPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
            ],
            path: "Sources",
            publicHeadersPath: "include",
            linkerSettings: [
                .linkedFramework("HealthKit")
            ]
        )
    ]
)
