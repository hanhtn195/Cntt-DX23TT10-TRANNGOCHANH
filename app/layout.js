import './globals.css'
import { AppSettingsProvider } from '@/contexts/AppSettingsContext'

export const metadata = {
  title: 'Quản lý kho thiết bị CNTT',
  description: 'Hệ thống quản lý kho thiết bị Khoa CNTT - Đại học Trà Vinh'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppSettingsProvider>
          {children}
        </AppSettingsProvider>
      </body>
    </html>
  )
}
