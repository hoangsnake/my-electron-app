#ifndef WINDOWS_UTILS_H
#define WINDOWS_UTILS_H

#ifdef _WIN32
#include <windows.h>
#include <Lmcons.h> // for UNLEN
#include <string>

std::string GetWindowsSystemInfo();

#endif // _WIN32

#endif // WINDOWS_UTILS_H

