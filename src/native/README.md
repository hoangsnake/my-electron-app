# Native C++ Module

Module C++ native để thao tác với hệ điều hành Windows.

## Yêu cầu

- Node.js (v16+)
- Python 3.x
- Visual Studio Build Tools (Windows) hoặc Visual Studio với C++ workload
- node-gyp

## Cài đặt

```bash
npm install
```

## Build

```bash
npm run build
```

## Sử dụng

Module sẽ được tự động build khi chạy `npm install` ở root project.

Sau khi build, file `.node` sẽ được tạo trong `build/Release/native_module.node`

## API

- `getSystemInfo()`: Lấy thông tin hệ thống Windows

