#include <napi.h>
#include "windows_utils.h"

// Use a unique name to avoid collision with WinAPI GetSystemInfo macro
Napi::Value GetSystemInfoWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

#ifdef _WIN32
    std::string systemInfo = GetWindowsSystemInfo();
    return Napi::String::New(env, systemInfo);
#else
    return Napi::String::New(env, "Native module loaded (Non-Windows)");
#endif
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
    exports.Set(
        "getSystemInfo",
        // Napi::Function::New only needs env + callback + optional name
        Napi::Function::New(env, GetSystemInfoWrapped, "getSystemInfo")
    );

    return exports;
}

NODE_API_MODULE(native_module, Init)
