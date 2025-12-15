#ifdef _WIN32
#include "windows_utils.h"
#include <sstream>
#include <iomanip>

std::string GetWindowsSystemInfo() {
    std::ostringstream info;
    
    // Get Windows Version
    OSVERSIONINFOEX osvi;
    ZeroMemory(&osvi, sizeof(OSVERSIONINFOEX));
    osvi.dwOSVersionInfoSize = sizeof(OSVERSIONINFOEX);
    
    if (GetVersionEx((OSVERSIONINFO*)&osvi)) {
        info << "Windows Version: " << osvi.dwMajorVersion << "." << osvi.dwMinorVersion;
        if (osvi.dwBuildNumber > 0) {
            info << " (Build " << osvi.dwBuildNumber << ")";
        }
        info << "\n";
    }
    
    // Get Computer Name
    char computerName[MAX_COMPUTERNAME_LENGTH + 1];
    DWORD size = sizeof(computerName);
    if (GetComputerNameA(computerName, &size)) {
        info << "Computer Name: " << computerName << "\n";
    }
    
    // Get User Name
    char userName[UNLEN + 1];
    size = sizeof(userName);
    if (GetUserNameA(userName, &size)) {
        info << "User Name: " << userName << "\n";
    }
    
    // Get System Directory
    char systemDir[MAX_PATH];
    if (GetSystemDirectoryA(systemDir, MAX_PATH)) {
        info << "System Directory: " << systemDir << "\n";
    }
    
    // Get Windows Directory
    char windowsDir[MAX_PATH];
    if (GetWindowsDirectoryA(windowsDir, MAX_PATH)) {
        info << "Windows Directory: " << windowsDir << "\n";
    }
    
    // Get Memory Info
    MEMORYSTATUSEX memInfo;
    memInfo.dwLength = sizeof(MEMORYSTATUSEX);
    if (GlobalMemoryStatusEx(&memInfo)) {
        info << "Total Physical Memory: " 
             << std::fixed << std::setprecision(2)
             << (memInfo.ullTotalPhys / (1024.0 * 1024.0 * 1024.0)) 
             << " GB\n";
        info << "Available Physical Memory: " 
             << (memInfo.ullAvailPhys / (1024.0 * 1024.0 * 1024.0)) 
             << " GB\n";
    }
    
    return info.str();
}

#endif // _WIN32

