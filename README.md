# Electron Desktop App

Ứng dụng Desktop được xây dựng với Electron, React và TypeScript, bao gồm các tính năng:
- ✅ Build app Desktop với Electron
- ✅ Đóng gói thành package installer (Windows NSIS)
- ✅ Quản lý version tự động
- ✅ Auto Update với electron-updater
- ✅ Cấu trúc source code chuẩn
- ✅ Tích hợp Native C++ module để thao tác với Windows

## 📋 Yêu cầu

- Node.js (v16+)
- npm hoặc yarn
- Python 3.x (cho Native Module)
- Visual Studio Build Tools hoặc Visual Studio với C++ workload (Windows)

## 🚀 Cài đặt

```bash
# Cài đặt dependencies
npm install

# Build Native C++ Module (Windows)
npm run native:build
```

## 💻 Development

```bash
# Chạy app ở chế độ development
npm run dev
```

## 🏗️ Build

### Build cho Development

```bash
# Build TypeScript và bundle
npm run build
```

### Build Installer

```bash
# Build cho Windows (NSIS installer)
npm run dist:win

# Build cho macOS
npm run dist:mac

# Build cho Linux
npm run dist:linux

# Build cho tất cả platforms
npm run dist
```

File installer sẽ được tạo trong thư mục `dist/`

## 📦 Quản lý Version

Dự án sử dụng `package.json` version làm nguồn chính cho version management.

### Tăng Version

```bash
# Patch version (1.0.0 -> 1.0.1)
npm run version:patch

# Minor version (1.0.0 -> 1.1.0)
npm run version:minor

# Major version (1.0.0 -> 2.0.0)
npm run version:major
```

Các script này sẽ:
1. Tự động tăng version trong `package.json`
2. Tạo git tag
3. Push lên remote repository

### Xem Version hiện tại

Version được hiển thị trong UI của app, hoặc:

```bash
npm version
```

## 🔄 Auto Update

App sử dụng `electron-updater` để tự động kiểm tra và cài đặt updates.

### Cấu hình Auto Update

1. **Cấu hình publish provider** trong `electron-builder.yml`:
   - GitHub Releases (khuyên dùng)
   - Generic HTTP server
   - S3, Spaces, etc.

2. **Ví dụ với GitHub Releases**:
```yaml
publish:
  provider: github
  owner: your-username
  repo: your-repo-name
  releaseType: release
  token: ${GH_TOKEN}
```

### Sử dụng Auto Update

1. App sẽ tự động kiểm tra updates khi khởi động (chỉ trong production)
2. Người dùng có thể kiểm tra thủ công qua UI
3. Khi có update:
   - Click "Tải cập nhật" để download
   - Click "Cài đặt và khởi động lại" sau khi download xong

### Release Process

```bash
# 1. Tăng version
npm run version:patch

# 2. Build và đóng gói
npm run dist:win

# 3. Upload file installer lên server/GitHub Releases
# electron-builder sẽ tự động upload nếu cấu hình đúng
```

## 🔧 Native C++ Module

Module C++ native để thao tác với hệ điều hành Windows.

### Build Native Module

```bash
# Build module
npm run native:build

# Clean build files
npm run native:clean
```

### Sử dụng trong Code

Native module được tự động load khi app khởi động. Bạn có thể test qua UI:

1. Click "Kiểm tra Native Module" trong app
2. Module sẽ trả về thông tin hệ thống Windows

### API hiện có

- `getSystemInfo()`: Lấy thông tin hệ thống Windows (version, computer name, memory, etc.)

### Thêm Function mới

1. Thêm function trong `src/native/src/native_module.cpp`
2. Implement trong `src/native/src/windows_utils.cpp` (nếu cần)
3. Rebuild: `npm run native:build`
4. Expose qua IPC trong `src/main/index.ts`

## 📁 Cấu trúc Project

```
app_desktop_electron/
├── src/
│   ├── main/              # Main process (Electron)
│   │   └── index.ts      # Main entry point, auto-update config
│   ├── preload/          # Preload scripts
│   │   ├── index.ts      # Expose APIs to renderer
│   │   └── index.d.ts    # TypeScript definitions
│   ├── renderer/         # Renderer process (React UI)
│   │   └── src/
│   │       ├── App.tsx
│   │       └── components/
│   │           ├── VersionInfo.tsx
│   │           ├── AutoUpdate.tsx
│   │           └── NativeModule.tsx
│   └── native/           # Native C++ Module
│       ├── binding.gyp
│       └── src/
│           ├── native_module.cpp
│           └── windows_utils.cpp
├── build/                # Build resources (icons, etc.)
├── dist/                 # Output directory (installers)
├── out/                  # Compiled JavaScript
├── electron-builder.yml  # Electron Builder config
├── electron.vite.config.ts
└── package.json
```

## 🎨 UI Features

- **Version Info**: Hiển thị app version và runtime versions (Electron, Chromium, Node.js)
- **Auto Update**: Kiểm tra, download và cài đặt updates
- **Native Module**: Test và xem thông tin từ Native C++ module

## 🔐 Security

- Context Isolation: Enabled
- Node Integration: Disabled
- Sandbox: Disabled (có thể enable nếu cần)
- Preload scripts: Sử dụng `contextBridge` để expose APIs an toàn

## 📝 Scripts

| Script | Mô tả |
|--------|-------|
| `npm run dev` | Chạy app ở chế độ development |
| `npm run build` | Build TypeScript và bundle |
| `npm run dist:win` | Build Windows installer |
| `npm run dist:mac` | Build macOS installer |
| `npm run dist:linux` | Build Linux installer |
| `npm run native:build` | Build Native C++ module |
| `npm run version:patch` | Tăng patch version |
| `npm run version:minor` | Tăng minor version |
| `npm run version:major` | Tăng major version |
| `npm run release` | Build và đóng gói cho release |

## 🐛 Troubleshooting

### Native Module không load được

1. Đảm bảo đã build: `npm run native:build`
2. Kiểm tra file `.node` có trong `src/native/build/Release/`
3. Kiểm tra Visual Studio Build Tools đã được cài đặt

### Auto Update không hoạt động

1. Kiểm tra cấu hình `publish` trong `electron-builder.yml`
2. Đảm bảo app đã được ký số (code signing) cho production
3. Kiểm tra URL/endpoint của update server

### Build installer thất bại

1. Kiểm tra icon files trong `build/` directory
2. Đảm bảo đã chạy `npm run build` trước
3. Kiểm tra disk space đủ

## 📄 License

MIT

## 👥 Contributors

Your Name
