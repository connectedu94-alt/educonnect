'use client'
import { useStore } from '@/lib/store'
import { Home, BookOpen, Sparkles, FolderOpen, User, BarChart2 } from 'lucide-react'

export default function BottomNav() {
  const { screen, setScreen, notifications } = useStore()
  const unread = notifications.filter(n => !n.read).length

  const tabs = [
    { key: 'home',    icon: <Home size={20} />,       label: 'Accueil',
      activeColor: '#ffffff', activeBg: '#1a3a5c',
      restColor: '#1a3a5c',  restBg: '#dce8ff' },
    { key: 'forum',   icon: <BookOpen size={20} />,   label: 'Forum',
      activeColor: '#ffffff', activeBg: '#2e7d32',
      restColor: '#2e7d32',  restBg: '#d4edda' },
    { key: 'notes',   icon: <BarChart2 size={20} />,  label: 'Notes',
      activeColor: '#ffffff', activeBg: '#856404',
      restColor: '#856404',  restBg: '#fff3cd' },
    { key: 'ai',      icon: <Sparkles size={20} />,   label: 'IA',
      activeColor: '#ffffff', activeBg: '#6a1b9a',
      restColor: '#6a1b9a',  restBg: '#f3e5f5' },
    { key: 'files',   icon: <FolderOpen size={20} />, label: 'Fichiers',
      activeColor: '#ffffff', activeBg: '#e8821a',
      restColor: '#e8821a',  restBg: '#fff0e0' },
    { key: 'profile', icon: <User size={20} />,       label: 'Profil',
      activeColor: '#ffffff', activeBg: '#c62828',
      restColor: '#c62828',  restBg: '#fde8e8' },
  ]

  return (
    <div className="flex items-center bg-white border-t"
      style={{ borderColor: '#e5e7eb', paddingBottom: 'env(safe-area-inset-bottom, 0px)', boxShadow: '0 -2px 12px rgba(0,0,0,0.08)' }}>
      {tabs.map(t => {
        const isActive = screen === t.key
        return (
          <button key={t.key} onClick={() => setScreen(t.key as any)}
            className="flex-1 flex flex-col items-center pt-2 pb-1.5 gap-0.5 transition-all relative">

            {/* Badge notifications */}
            {t.key === 'home' && unread > 0 && (
              <div className="absolute top-1 right-1/4 w-2 h-2 rounded-full z-10" style={{ background: '#e74c3c' }} />
            )}

            {/* Icône avec fond coloré — actif = plein, repos = léger */}
            <div className="w-10 h-7 flex items-center justify-center rounded-xl transition-all"
              style={{
                background: isActive ? t.activeBg : t.restBg,
                color: isActive ? t.activeColor : t.restColor,
                transform: isActive ? 'scale(1.08)' : 'scale(1)',
                boxShadow: isActive ? `0 2px 8px ${t.activeBg}60` : 'none',
              }}>
              {t.icon}
            </div>

            {/* Label */}
            <span style={{
              fontSize: '9px',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? t.activeBg : t.restColor,
              letterSpacing: '0.2px'
            }}>
              {t.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
