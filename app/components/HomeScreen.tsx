'use client'
import { useState } from 'react'
import { useStore, CLASSES_BY_LEVEL } from '@/lib/store'
import BottomNav from './BottomNav'
import { Bell, X, Plus, ChevronDown } from 'lucide-react'

export default function HomeScreen() {
  const { currentUser, channels, openChannel, notifications, markNotificationsRead, selectedClasse, setSelectedClasse, addChannel, logout } = useStore()
  const [showNotifs, setShowNotifs] = useState(false)
  const [showAddChannel, setShowAddChannel] = useState(false)
  const [newChName, setNewChName] = useState('')
  const [newChIcon, setNewChIcon] = useState('📖')
  const [newChClasse, setNewChClasse] = useState(selectedClasse)

  const unreadNotifs = notifications.filter(n => !n.read).length
  const filteredChannels = channels.filter(ch => ch.classe === selectedClasse)
  const totalUnread = filteredChannels.reduce((acc, ch) => acc + ch.unread, 0)
  const allClasses = Object.values(CLASSES_BY_LEVEL).flat()

  const handleShowNotifs = () => { setShowNotifs(true); markNotificationsRead() }
  const handleAddChannel = () => {
    if (!newChName.trim()) return
    addChannel(newChName, newChName, newChIcon, newChClasse)
    setNewChName(''); setShowAddChannel(false)
  }

  const ICONS = ['📖', '∑', '🧬', '⚗️', '🌍', '💻', '🎨', '🏃', '🎵', '📐']

  return (
    <div className="flex flex-col h-full">
      <div className="text-white px-4 pb-4 pt-3" style={{ background: 'linear-gradient(135deg, #1a3a5c 0%, #0d5c8a 100%)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>Bonjour 👋</p>
            <h2 className="text-lg font-semibold" style={{ color: '#FFD700' }}>{currentUser?.name}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full inline-block mt-1" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
              {currentUser?.role === 'admin' ? '⚙️ Admin' : currentUser?.role === 'prof' ? '📚 Professeur' : '🎓 Élève'} · {currentUser?.classe}
            </span>
          </div>
          <button onClick={handleShowNotifs} className="relative w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
            <Bell size={20} color="white" />
            {unreadNotifs > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: '#e74c3c' }}>
                {unreadNotifs}
              </div>
            )}
          </button>
        </div>

        {/* Sélecteur de classe */}
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <select value={selectedClasse} onChange={e => setSelectedClasse(e.target.value)}
              className="w-full appearance-none text-xs font-medium px-3 py-2 rounded-lg pr-7 outline-none"
              style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none' }}>
              {allClasses.map(c => <option key={c} value={c} style={{ color: '#111827', background: 'white' }}>{c}</option>)}
            </select>
            <ChevronDown size={14} color="white" className="absolute right-2 top-2.5 pointer-events-none" />
          </div>
          {(currentUser?.role === 'admin' || currentUser?.role === 'prof') && (
            <button onClick={() => setShowAddChannel(true)}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
              <Plus size={13} /> Canal
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Canaux', value: filteredChannels.length },
            { label: 'Non lus', value: totalUnread },
            { label: 'Fichiers', value: useStore.getState().files.filter(f => f.classe === selectedClasse).length },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(255,255,255,0.12)' }}>
              <div className="text-xl font-semibold text-white">{s.value}</div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {showNotifs && (
        <div className="mx-3 mt-3 rounded-xl bg-white overflow-hidden" style={{ border: '1px solid #e5e7eb' }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: '#e5e7eb' }}>
            <span className="text-sm font-medium" style={{ color: '#111827' }}>Notifications</span>
            <button onClick={() => setShowNotifs(false)}><X size={16} color="#6b7280" /></button>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: '#9ca3af' }}>Aucune notification</p>
            ) : notifications.map(n => (
              <div key={n.id} className="flex gap-2 px-4 py-2.5 border-b last:border-0" style={{ borderColor: '#f3f4f6', background: n.read ? 'white' : '#f0f7ff' }}>
                <span>{n.type === 'message' ? '💬' : n.type === 'forum' ? '❓' : n.type === 'reply' ? '↩️' : '📁'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs leading-snug" style={{ color: '#374151' }}>{n.text}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#9ca3af' }}>{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddChannel && (
        <div className="mx-3 mt-3 p-4 rounded-xl bg-white" style={{ border: '1px solid #e5e7eb' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Nouveau canal</span>
            <button onClick={() => setShowAddChannel(false)}><X size={18} color="#6b7280" /></button>
          </div>
          <input value={newChName} onChange={e => setNewChName(e.target.value)} placeholder="Nom du canal (ex: Anglais)"
            className="w-full px-3 py-2 rounded-lg text-sm mb-2 outline-none"
            style={{ background: '#f9fafb', border: '1px solid #e5e7eb', fontSize: '14px' }} />
          <div className="flex gap-2 mb-2 flex-wrap">
            {ICONS.map(ic => (
              <button key={ic} onClick={() => setNewChIcon(ic)}
                className="w-9 h-9 rounded-lg text-lg flex items-center justify-center"
                style={{ background: newChIcon === ic ? '#1a3a5c' : '#f3f4f6' }}>
                {ic}
              </button>
            ))}
          </div>
          <select value={newChClasse} onChange={e => setNewChClasse(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm mb-3 outline-none"
            style={{ border: '1px solid #e5e7eb', fontSize: '14px' }}>
            {Object.values(CLASSES_BY_LEVEL).flat().map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={handleAddChannel} className="w-full py-2.5 rounded-lg text-sm font-medium text-white" style={{ background: '#1a3a5c' }}>
            Créer le canal →
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide bg-gray-50">
        <p className="text-xs font-semibold px-4 pt-4 pb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>
          Canaux — {selectedClasse}
        </p>
        {filteredChannels.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">📭</p>
            <p className="text-sm font-medium" style={{ color: '#6b7280' }}>Aucun canal pour {selectedClasse}</p>
            {(currentUser?.role === 'admin' || currentUser?.role === 'prof') && (
              <button onClick={() => setShowAddChannel(true)} className="mt-3 px-4 py-2 rounded-lg text-xs font-medium text-white" style={{ background: '#1a3a5c' }}>
                + Créer un canal
              </button>
            )}
          </div>
        ) : (
          <div className="px-3 flex flex-col gap-2 pb-4">
            {filteredChannels.map(ch => (
              <button key={ch.id} onClick={() => openChannel(ch)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all active:scale-98 bg-white"
                style={{ border: '0.5px solid #e5e7eb' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: ch.color }}>
                  {ch.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: '#111827' }}>{ch.name} — {ch.classe}</div>
                  <div className="text-xs truncate mt-0.5" style={{ color: '#6b7280' }}>
                    <span className="font-medium">{ch.lastSender}:</span> {ch.lastMessage}
                  </div>
                </div>
                {ch.unread > 0 && (
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: '#e74c3c' }}>
                    {ch.unread}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
