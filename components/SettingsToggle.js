'use client'

import { useAppSettings } from '@/contexts/AppSettingsContext'

export default function SettingsToggle() {
  const { theme, language, toggleTheme, toggleLanguage } = useAppSettings()

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleTheme}
        className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/20"
      >
        {theme === 'light' ? '🌙 Tối' : '☀️ Sáng'}
      </button>
      <button
        type="button"
        onClick={toggleLanguage}
        className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/20"
      >
        {language === 'vi' ? 'EN' : 'VI'}
      </button>
    </div>
  )
}
