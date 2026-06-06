'use client'
import { useRef } from 'react'
import { useStore } from '@/lib/store'
import BottomNav from './BottomNav'
import { Bell, Lock, Users, LayoutDashboard, Settings, ShieldCheck, ChevronRight, LogOut, GraduationCap, Camera } from 'lucide-react'

export default function ProfileScreen() {
  const { currentUser, logout, users, channels, forumPosts, files, setScreen, updateAvatar } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  if (!currentUser) return null

  const stats = [
    { label: 'Membres', value: users.length },
    { label: 'Canaux', value: channels.length },
    { label: 'Posts', value: forumPosts.length },
    { label: 'Fichiers', value: files.length },
  ]

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (ev.target?.result) updateAvatar(ev.target.result as string)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const roleColor = currentUser.role === 'admin' ? '#1a3a5c' : currentUser.role === 'prof' ? '#2e7d32' : '#e8821a'

  return (
    <div className="flex flex-col h-full">
      {/* Header avec avatar */}
      <div className="text-white px-4 pt-6 pb-5 text-center" style={{ background: 'linear-gradient(160deg, #1a3a5c 0%, #0d5c8a 100%)' }}>

        {/* Avatar cliquable */}
        <div className="relative inline-block mx-auto mb-3">
          <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center text-2xl font-bold text-white"
            style={{ background: currentUser.avatar ? 'transparent' : currentUser.color, border: '3px solid rgba(255,255,255,0.3)' }}>
            {currentUser.avatar
              ? <img src={currentUser.avatar} alt="avatar" className="w-full h-full object-cover" />
              : currentUser.initials
            }
          </div>
          {/* Bouton caméra */}
          <button onClick={() => fileRef.current?.click()}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: '#e8821a', border: '2px solid white' }}>
            <Camera size={14} color="white" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        <h2 className="text-xl font-semibold" style={{ color: '#FFD700' }}>{currentUser.name}</h2>
        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.75)' }}>{currentUser.role === 'eleve' ? currentUser.classe + ' — ' : ''}Coll. Moderne Bouaké Dar Es Salam</p>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-white mt-3"
          style={{ background: 'rgba(255,255,255,0.15)' }}>
          {currentUser.role === 'admin' ? <ShieldCheck size={13} /> : currentUser.role === 'prof' ? '📚' : <GraduationCap size={13} />}
          {currentUser.role === 'admin' ? 'Administrateur' : currentUser.role === 'prof' ? 'Professeur' : 'Élève'}
        </div>

        {/* Tap pour changer photo */}
        <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
          📷 Appuie sur l'icône 🟠 pour changer ta photo
        </p>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-4">

        {/* Stats admin */}
        {currentUser.role === 'admin' && (
          <>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {stats.map(s => (
                <div key={s.label} className="rounded-xl p-3 text-center bg-white" style={{ border: '0.5px solid #e5e7eb' }}>
                  <div className="text-2xl font-semibold" style={{ color: '#1a3a5c' }}>{s.value}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#9ca3af' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setScreen('admin')}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl mb-4 text-sm font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #1a3a5c, #0d5c8a)', boxShadow: '0 4px 12px rgba(26,58,92,0.3)' }}>
              <ShieldCheck size={18} /> ⚙️ Panel Administrateur
            </button>
          </>
        )}

        {/* Mes identifiants */}
        <div className="p-3 rounded-xl mb-4" style={{ background: '#f8faff', border: '1px solid #dce8ff' }}>
          <p className="text-xs font-semibold mb-2" style={{ color: '#1a3a5c' }}>🔑 Mes identifiants</p>
          <div className="flex items-center justify-between py-1">
            <span className="text-xs" style={{ color: '#6b7280' }}>Nom :</span>
            <span className="text-xs font-mono font-semibold" style={{ color: '#111827' }}>{currentUser.name}</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-xs" style={{ color: '#6b7280' }}>Mot de passe :</span>
            <span className="text-xs font-mono font-semibold" style={{ color: '#111827' }}>{currentUser.password}</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-xs" style={{ color: '#6b7280' }}>Rôle :</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: roleColor }}>
              {currentUser.role === 'admin' ? 'Admin' : currentUser.role === 'prof' ? 'Professeur' : 'Élève'}
            </span>
          </div>
          <p className="text-xs mt-1.5" style={{ color: '#9ca3af' }}>💡 Note ces infos en cas d'oubli</p>
        </div>

        {/* Menu */}
        <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>Paramètres</p>
        <div className="flex flex-col gap-2 mb-4">
          {[
            { icon: <Camera size={18} />, label: 'Changer ma photo de profil', action: () => fileRef.current?.click() },
            { icon: <Bell size={18} />, label: 'Notifications', action: () => {} },
            { icon: <Lock size={18} />, label: 'Sécurité & mot de passe', action: () => {} },
          ].map(r => (
            <button key={r.label} onClick={r.action}
              className="flex items-center gap-3 p-3 rounded-xl bg-white text-left active:scale-98"
              style={{ border: '0.5px solid #e5e7eb' }}>
              <span style={{ color: '#1a3a5c' }}>{r.icon}</span>
              <span className="flex-1 text-sm" style={{ color: '#111827' }}>{r.label}</span>
              <ChevronRight size={16} color="#9ca3af" />
            </button>
          ))}
        </div>

        {/* Membres inscrits (admin) */}
        {currentUser.role === 'admin' && (
          <>
            <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>
              Membres ({users.length})
            </p>
            <div className="flex flex-col gap-2 mb-4">
              {users.slice(0, 5).map(u => (
                <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-white" style={{ border: '0.5px solid #e5e7eb' }}>
                  <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                    style={{ background: u.avatar ? 'transparent' : u.color }}>
                    {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: '#111827' }}>{u.name}</div>
                    <div className="text-xs" style={{ color: '#9ca3af' }}>{u.classe} · {u.role}</div>
                  </div>
                </div>
              ))}
              {users.length > 5 && (
                <button onClick={() => setScreen('admin')} className="text-xs text-center py-2" style={{ color: '#1a3a5c' }}>
                  Voir tous les {users.length} membres →
                </button>
              )}
            </div>
          </>
        )}

        <button onClick={logout}
          className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
          style={{ border: '1px solid #e74c3c', color: '#e74c3c', background: 'transparent' }}>
          <LogOut size={16} /> Se déconnecter
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
