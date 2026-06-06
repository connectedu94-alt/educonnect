'use client'
import { useState } from 'react'
import { useStore, CLASSES_BY_LEVEL } from '@/lib/store'
import { ArrowLeft, UserX, UserCheck, Trash2, Key, Plus, Send, Users, BookOpen, Bell, X, ChevronDown } from 'lucide-react'

type Tab = 'membres' | 'classes' | 'annonces'

const ANNONCE_ICONS = ['📌','📢','⚠️','📅','🏆','📝','🎓','🔔']

export default function AdminScreen() {
  const { users, customClasses, currentUser, setScreen, blockUser, unblockUser, deleteUser, resetPassword, addCustomClass, removeCustomClass, sendAnnonce, isUserBlocked, channels, annonces } = useStore()
  const [tab, setTab] = useState<Tab>('membres')
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [blockDays, setBlockDays] = useState(7)
  const [blockReason, setBlockReason] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showResetFor, setShowResetFor] = useState<string | null>(null)
  const [newClassName, setNewClassName] = useState('')
  const [annonceTitle, setAnnonceTitle] = useState('')
  const [annonceBody, setAnnonceBody] = useState('')
  const [annonceClasse, setAnnonceClasse] = useState('TOUS')
  const [annonceIcon, setAnnonceIcon] = useState('📌')
  const [sent, setSent] = useState(false)
  const [searchUser, setSearchUser] = useState('')

  const allClasses = ['TOUS', ...Object.values(CLASSES_BY_LEVEL).flat(), ...customClasses]
  const nonAdminUsers = users.filter(u => u.id !== currentUser?.id && (searchUser === '' || u.name.toLowerCase().includes(searchUser.toLowerCase())))

  const handleBlock = (userId: string) => {
    blockUser(userId, blockDays, blockReason)
    setSelectedUser(null); setBlockReason('')
  }

  const handleReset = (userId: string) => {
    if (!newPassword.trim()) return
    resetPassword(userId, newPassword)
    setShowResetFor(null); setNewPassword('')
  }

  const handleSendAnnonce = () => {
    if (!annonceTitle.trim()) return
    sendAnnonce(annonceTitle, annonceBody, annonceClasse, annonceIcon)
    setAnnonceTitle(''); setAnnonceBody(''); setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'membres', label: 'Membres', icon: <Users size={16} /> },
    { key: 'classes', label: 'Classes', icon: <BookOpen size={16} /> },
    { key: 'annonces', label: 'Annonces', icon: <Bell size={16} /> },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ background: 'linear-gradient(135deg, #1a3a5c, #0d5c8a)' }}>
        <button onClick={() => setScreen('profile')} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
          <ArrowLeft size={18} color="white" />
        </button>
        <div>
          <div className="font-semibold text-sm">Panel Administrateur</div>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>{users.length} membres · {channels.length} canaux</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: '#e5e7eb', background: 'white' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-all"
            style={{ color: tab === t.key ? '#1a3a5c' : '#9ca3af', borderBottom: tab === t.key ? '2px solid #1a3a5c' : '2px solid transparent' }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide bg-gray-50 p-3">

        {/* ===== MEMBRES ===== */}
        {tab === 'membres' && (
          <div className="flex flex-col gap-3">
            <input value={searchUser} onChange={e => setSearchUser(e.target.value)} placeholder="🔍 Rechercher un membre..."
              className="w-full px-3 py-2 rounded-lg text-sm outline-none bg-white"
              style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />

            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#9ca3af' }}>{nonAdminUsers.length} membre(s)</p>

            {nonAdminUsers.map(u => {
              const blocked = isUserBlocked(u.id)
              const blockedUntil = u.blockedUntil ? new Date(u.blockedUntil).toLocaleDateString('fr-FR') : ''
              return (
                <div key={u.id} className="bg-white rounded-xl p-3" style={{ border: '0.5px solid #e5e7eb' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0" style={{ background: u.color }}>{u.initials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium flex items-center gap-1.5" style={{ color: '#111827' }}>
                        {u.name}
                        {blocked && <span className="text-xs px-1.5 py-0.5 rounded-full font-medium" style={{ background: '#fee2e2', color: '#dc2626' }}>🚫 Bloqué</span>}
                      </div>
                      <div className="text-xs" style={{ color: '#9ca3af' }}>
                        {u.classe} · {u.role === 'prof' ? '📚 Prof' : '🎓 Élève'}
                        {blocked && ` · jusqu'au ${blockedUntil}`}
                      </div>
                    </div>
                  </div>

                  {/* Infos compte (mdp visible admin) */}
                  <div className="px-2 py-1.5 rounded-lg mb-2 text-xs flex items-center gap-2" style={{ background: '#f8faff', border: '1px solid #dce8ff' }}>
                    <span style={{ color: '#6b7280' }}>🔑 Mot de passe :</span>
                    <span className="font-mono font-semibold" style={{ color: '#1a3a5c' }}>{u.password}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {!blocked ? (
                      <button onClick={() => setSelectedUser(selectedUser === u.id ? null : u.id)}
                        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: '#fee2e2', color: '#dc2626' }}>
                        <UserX size={13} /> Bloquer
                      </button>
                    ) : (
                      <button onClick={() => unblockUser(u.id)}
                        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: '#d4edda', color: '#155724' }}>
                        <UserCheck size={13} /> Débloquer
                      </button>
                    )}
                    <button onClick={() => setShowResetFor(showResetFor === u.id ? null : u.id)}
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium"
                      style={{ background: '#fff3cd', color: '#856404' }}>
                      <Key size={13} /> Réinitialiser
                    </button>
                    <button onClick={() => { if (confirm(`Supprimer le compte de ${u.name} ?`)) deleteUser(u.id) }}
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium"
                      style={{ background: '#f3f4f6', color: '#6b7280' }}>
                      <Trash2 size={13} /> Supprimer
                    </button>
                  </div>

                  {/* Panel bloquer */}
                  {selectedUser === u.id && (
                    <div className="mt-2 p-3 rounded-xl" style={{ background: '#fff5f5', border: '1px solid #fecaca' }}>
                      <p className="text-xs font-medium mb-2" style={{ color: '#dc2626' }}>🚫 Bloquer {u.name}</p>
                      <div className="flex gap-2 mb-2">
                        {[7, 14, 30].map(d => (
                          <button key={d} onClick={() => setBlockDays(d)}
                            className="flex-1 py-1.5 rounded-lg text-xs font-medium"
                            style={{ background: blockDays === d ? '#dc2626' : '#f3f4f6', color: blockDays === d ? 'white' : '#374151' }}>
                            {d} jours
                          </button>
                        ))}
                      </div>
                      <input value={blockReason} onChange={e => setBlockReason(e.target.value)} placeholder="Raison du blocage..."
                        className="w-full px-3 py-2 rounded-lg text-xs outline-none mb-2"
                        style={{ border: '1px solid #fecaca', fontSize: '13px' }} />
                      <button onClick={() => handleBlock(u.id)}
                        className="w-full py-2 rounded-lg text-xs font-semibold text-white"
                        style={{ background: '#dc2626' }}>
                        Confirmer le blocage →
                      </button>
                    </div>
                  )}

                  {/* Panel reset password */}
                  {showResetFor === u.id && (
                    <div className="mt-2 p-3 rounded-xl" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                      <p className="text-xs font-medium mb-2" style={{ color: '#856404' }}>🔑 Nouveau mot de passe pour {u.name}</p>
                      <input value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Nouveau mot de passe..."
                        className="w-full px-3 py-2 rounded-lg text-xs outline-none mb-2"
                        style={{ border: '1px solid #fde68a', fontSize: '13px' }} />
                      <button onClick={() => handleReset(u.id)}
                        className="w-full py-2 rounded-lg text-xs font-semibold text-white"
                        style={{ background: '#d97706' }}>
                        Changer le mot de passe →
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* ===== CLASSES ===== */}
        {tab === 'classes' && (
          <div className="flex flex-col gap-3">
            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-sm font-semibold mb-3" style={{ color: '#111827' }}>➕ Ajouter une nouvelle classe</p>
              <input value={newClassName} onChange={e => setNewClassName(e.target.value)} placeholder="ex: 2ndeB1, TleE3, CPGE1..."
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none mb-2"
                style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />
              <button onClick={() => { if (newClassName.trim()) { addCustomClass(newClassName.trim()); setNewClassName('') } }}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: '#1a3a5c' }}>
                <Plus size={15} /> Ajouter la classe
              </button>
            </div>

            {customClasses.length > 0 && (
              <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>Classes personnalisées ({customClasses.length})</p>
                <div className="flex flex-col gap-2">
                  {customClasses.map(c => (
                    <div key={c} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ background: '#f0f7ff' }}>
                      <span className="text-sm font-medium" style={{ color: '#1a3a5c' }}>📚 {c}</span>
                      <button onClick={() => { if (confirm(`Supprimer la classe ${c} ?`)) removeCustomClass(c) }} className="text-xs px-2 py-1 rounded-lg" style={{ background: '#fee2e2', color: '#dc2626' }}>
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>Classes standard</p>
              {Object.entries(CLASSES_BY_LEVEL).map(([level, cls]) => (
                <div key={level} className="mb-2">
                  <p className="text-xs font-medium mb-1" style={{ color: '#6b7280' }}>{level}</p>
                  <div className="flex flex-wrap gap-1">
                    {cls.map(c => <span key={c} className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#f3f4f6', color: '#374151' }}>{c}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== ANNONCES ===== */}
        {tab === 'annonces' && (
          <div className="flex flex-col gap-3">
            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-sm font-semibold mb-3" style={{ color: '#111827' }}>📢 Envoyer une annonce</p>

              {/* Icône */}
              <p className="text-xs mb-1" style={{ color: '#6b7280' }}>Icône :</p>
              <div className="flex gap-2 mb-3 flex-wrap">
                {ANNONCE_ICONS.map(ic => (
                  <button key={ic} onClick={() => setAnnonceIcon(ic)}
                    className="w-9 h-9 rounded-lg text-lg flex items-center justify-center"
                    style={{ background: annonceIcon === ic ? '#1a3a5c' : '#f3f4f6' }}>
                    {ic}
                  </button>
                ))}
              </div>

              {/* Titre */}
              <input value={annonceTitle} onChange={e => setAnnonceTitle(e.target.value)} placeholder="Titre de l'annonce..."
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none mb-2"
                style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />

              {/* Corps */}
              <textarea value={annonceBody} onChange={e => setAnnonceBody(e.target.value)} placeholder="Détails (optionnel)..." rows={3}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none mb-2 resize-none"
                style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />

              {/* Destinataire */}
              <p className="text-xs mb-1" style={{ color: '#6b7280' }}>Envoyer à :</p>
              <div className="relative mb-3">
                <select value={annonceClasse} onChange={e => setAnnonceClasse(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none appearance-none"
                  style={{ border: '1px solid #e5e7eb', fontSize: '14px' }}>
                  <option value="TOUS">🏫 Tout l'établissement</option>
                  {Object.values(CLASSES_BY_LEVEL).flat().map(c => <option key={c} value={c}>{c}</option>)}
                  {useStore.getState().customClasses.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} color="#9ca3af" className="absolute right-3 top-3 pointer-events-none" />
              </div>

              {sent && (
                <div className="mb-2 px-3 py-2 rounded-lg text-xs text-center font-medium" style={{ background: '#d4edda', color: '#155724' }}>
                  ✅ Annonce envoyée avec succès !
                </div>
              )}

              <button onClick={handleSendAnnonce}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #e8821a, #f5a623)' }}>
                <Send size={15} /> Envoyer l'annonce
              </button>
            </div>

            {/* Historique annonces */}
            {annonces.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wider px-1" style={{ color: '#9ca3af' }}>Annonces envoyées ({annonces.length})</p>
                {annonces.map(a => (
                  <div key={a.id} className="bg-white rounded-xl p-3 mb-2" style={{ border: '0.5px solid #e5e7eb' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{a.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium" style={{ color: '#111827' }}>{a.title}</div>
                        {a.body && <div className="text-xs truncate" style={{ color: '#6b7280' }}>{a.body}</div>}
                        <div className="text-xs mt-0.5" style={{ color: '#9ca3af' }}>
                          {a.classe === 'TOUS' ? '🏫 Tout l\'établissement' : `📚 ${a.classe}`} · {a.time}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
