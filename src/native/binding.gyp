{
  "targets": [
    {
      "target_name": "native_module",
      "sources": [
        "src/native_module.cpp",
        "src/windows_utils.cpp"
      ],
      "include_dirs": [
        "<!@(node -p \"require('node-addon-api').include\")"
      ],
      "dependencies": [
        "<!(node -p \"require('node-addon-api').gyp\")"
      ],
      "cflags!": [ "-fno-exceptions" ],
      "cflags_cc!": [ "-fno-exceptions" ],
      "defines": [ "NAPI_DISABLE_CPP_EXCEPTIONS" ],
      "conditions": [
        ["OS=='win'", {
          "libraries": [
            "-ladvapi32",
            "-luser32",
            "-lshell32"
          ]
        }]
      ]
    }
  ]
}

