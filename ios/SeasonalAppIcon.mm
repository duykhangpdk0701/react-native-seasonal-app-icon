#import "SeasonalAppIcon.h"
#import <UIKit/UIKit.h>

@implementation SeasonalAppIcon

// ── setIcon ────────────────────────────────────────────────────────────────

- (void)setIcon:(NSString * _Nullable)iconName
        resolve:(RCTPromiseResolveBlock)resolve
         reject:(RCTPromiseRejectBlock)reject
{
    if (![UIApplication.sharedApplication supportsAlternateIcons]) {
        resolve(@{
            @"success": @NO,
            @"error": @"Alternate icons are not supported on this device"
        });
        return;
    }

    // setAlternateIconName must be called on the main thread.
    dispatch_async(dispatch_get_main_queue(), ^{
        [UIApplication.sharedApplication
            setAlternateIconName:iconName
            completionHandler:^(NSError * _Nullable error) {
                if (error) {
                    resolve(@{
                        @"success": @NO,
                        @"error": error.localizedDescription
                    });
                } else {
                    NSMutableDictionary *result = [@{@"success": @YES} mutableCopy];
                    if (iconName) {
                        result[@"iconName"] = iconName;
                    }
                    resolve(result);
                }
            }];
    });
}

// ── getCurrentIcon ─────────────────────────────────────────────────────────

- (void)getCurrentIcon:(RCTPromiseResolveBlock)resolve
                reject:(RCTPromiseRejectBlock)reject
{
    // alternateIconName is nil when the default icon is active; passing nil to
    // resolve() translates to JS null.
    resolve(UIApplication.sharedApplication.alternateIconName);
}

// ── supportsAlternateIcons ─────────────────────────────────────────────────

- (NSNumber *)supportsAlternateIcons
{
    return @(UIApplication.sharedApplication.supportsAlternateIcons);
}

// ── getAvailableIcons ──────────────────────────────────────────────────────

- (void)getAvailableIcons:(RCTPromiseResolveBlock)resolve
                   reject:(RCTPromiseRejectBlock)reject
{
    NSDictionary *info = NSBundle.mainBundle.infoDictionary;
    NSDictionary *icons = info[@"CFBundleIcons"];
    NSDictionary *alternateIcons = icons[@"CFBundleAlternateIcons"];
    resolve(alternateIcons ? alternateIcons.allKeys : @[]);
}

// ── TurboModule glue ───────────────────────────────────────────────────────

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<facebook::react::NativeSeasonalAppIconSpecJSI>(params);
}

+ (NSString *)moduleName
{
    return @"SeasonalAppIcon";
}

@end
