'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const AppSettingsContext = createContext(null)

const translations = {
  vi: {
    home: 'Trang chủ',
    devices: 'Xem thiết bị',
    borrow: 'Mượn thiết bị',
    history: 'Lịch sử',
    map: 'Bản đồ',
    logout: 'Đăng xuất',
    profile: 'Hồ sơ',
    warehouseTitle: 'Kho thiết bị CNTT',
    university: 'Đại học Trà Vinh',
    userPortal: 'Cổng người dùng',
    adminPortal: 'Trang quản trị kho thiết bị',
    adminOnly: 'Chỉ tài khoản Admin mới được truy cập',
    hello: 'Xin chào',
    role: 'Vai trò',
    status: 'Trạng thái',
    searchDevices: 'Tra cứu thiết bị',
    deviceList: 'Danh sách thiết bị',
    totalDevices: 'Tổng thiết bị',
    available: 'Còn sử dụng',
    broken: 'Thiết bị hỏng',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    light: 'Sáng',
    dark: 'Tối',
    language: 'Ngôn ngữ'
  },
  en: {
    home: 'Home',
    devices: 'Devices',
    borrow: 'Borrow',
    history: 'History',
    map: 'Map',
    logout: 'Logout',
    profile: 'Profile',
    warehouseTitle: 'IT Equipment Warehouse',
    university: 'Tra Vinh University',
    userPortal: 'User portal',
    adminPortal: 'Equipment warehouse admin',
    adminOnly: 'Admin account only',
    hello: 'Hello',
    role: 'Role',
    status: 'Status',
    searchDevices: 'Search devices',
    deviceList: 'Device list',
    totalDevices: 'Total devices',
    available: 'Available',
    broken: 'Broken devices',
    login: 'Login',
    register: 'Register',
    light: 'Light',
    dark: 'Dark',
    language: 'Language'
  }
}

export function AppSettingsProvider({ children }) {
  const [theme, setTheme] = useState('light')
  const [language, setLanguage] = useState('vi')

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light'
    const savedLanguage = localStorage.getItem('language') || 'vi'

    setTheme(savedTheme)
    setLanguage(savedLanguage)

    document.documentElement.setAttribute('data-theme', savedTheme)
    document.documentElement.setAttribute('data-language', savedLanguage)
  }, [])

  function toggleTheme() {
    const newTheme = theme === 'light' ? 'dark' : 'light'

    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  function toggleLanguage() {
    const newLanguage = language === 'vi' ? 'en' : 'vi'

    setLanguage(newLanguage)
    localStorage.setItem('language', newLanguage)
    document.documentElement.setAttribute('data-language', newLanguage)
  }

  function t(key) {
    return translations[language]?.[key] || key
  }

  return (
    <AppSettingsContext.Provider value={{ theme, language, toggleTheme, toggleLanguage, t }}>
      {children}
    </AppSettingsContext.Provider>
  )
}

export function useAppSettings() {
  return useContext(AppSettingsContext)
}
