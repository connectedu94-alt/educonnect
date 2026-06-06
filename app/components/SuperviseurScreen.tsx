'use client'
import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import {
  ArrowLeft, Users, MessageSquare, FileText, BookOpen,
  Bell, Shield, Trash2, RefreshCw, Eye, Activity,
  UserX, UserCheck, Key, ChevronDown, ChevronUp,
  AlertTriangle, CheckCircle, Clock, TrendingUp,
  Database, Settings, LogOut
} from 'lucide-react'

type TabSup = 'dashboard' | 'utilisateurs' | 'activite' | 'contenu' | 'systeme'

interface LogEntry {
  id: string
  type: 'connexion' | 'message' | 'forum' | 'fichier' | 'note' | 'blocage' | 'inscription' | 'annonce'
  user: string
  role: string
  action: string
  detail: string
  time: string
  color: string
}

const ROLE_COLORS: Record<string, string> = {
  superviseur: '#7c3aed',
  admin: '#1a3a5c',
  prof: '#2e7d32',
  eleve: '#e8821a',
}

const ROLE_LABELS: Record<string, string> = {
  superviseur: 'Superviseur',
  admin: 'Admin',
  prof: 'Professeur',
  eleve: 'Élève',
}

function StatCard({ icon, label, value, color, sub }: { icon: React.ReactNode; label: string; value: number | string; color: string; sub?: string }) {
  return (
    <div className="rounded-2xl p-4 flex flex-col gap-1" style={{ background: 'white', border: '1px solid #f0f0f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: color + '18' }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <span className="text-2xl font-bold" style={{ color: '#111827' }}>{value}</span>
      </div>
      <div className="text-xs font-semibold mt-1" style={{ color: '#374151' }}>{label}</div>
      {sub && <div className="text-xs" style={{ color: '#9ca3af' }}>{sub}</div>}
    </div>
  )
}

export default function SuperviseurScreen() {
  const {
    users, channels, forumPosts, files, notes, annonces,
    currentUser, setScreen, logout,
    blockUser, unblockUser, deleteUser, resetPassword,
    deleteAllUsers, loadUsers, sendAnnonce
  } = useStore()

  const [tab, setTab] = useState<TabSup>('dashboard')
  const [searchUser, setSearchUser] = useState('')
  const [filterRole, setFilterRole] = useState<string>('tous')
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [blockDays, setBlockDays] = useState(7)
  const [blockReason, setBlockReason] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showResetFor, setShowResetFor] = useState<string | null>(null)
  const [showDeleteAll, setShowDeleteAll] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filterLog, setFilterLog] = useState<string>('tous')
  const [annonceTitle, setAnnonceTitle] = useState('')
  const [annonceBody, setAnnonceBody] = useState('')
  const [annonceSent, setAnnonceSent] = useState(false)
  const [expandUser, setExpandUser] = useState<string | null>(null)

  useEffect(() => { loadUsers() }, [])

  // Générer les logs d'activité depuis les données existantes
  useEffect(() => {
    const generated: LogEntry[] = []

    // Logs depuis les messages
    channels.forEach(ch => {
      ch.messages?.slice(-5).forEach(msg => {
        if (!msg.isAnnonce) {
          generated.push({
            id: `msg-${msg.id}`,
            type: 'message',
            user: msg.userName,
            role: 'eleve',
            action: `Message dans #${ch.name}`,
            detail: msg.text.slice(0, 60) + (msg.text.length > 60 ? '…' : ''),
            time: msg.time,
            color: '#4a9eff'
          })
        }
      })
    })

    // Logs depuis forum
    forumPosts.slice(0, 10).forEach(post => {
      generated.push({
        id: `post-${post.id}`,
        type: 'forum',
        user: post.authorName,
        role: 'eleve',
        action: 'Question forum',
        detail: post.title.slice(0, 60),
        time: post.time,
        color: '#9b59b6'
      })
      post.replies?.slice(0, 3).forEach(r => {
        generated.push({
          id: `reply-${r.id}`,
          type: 'forum',
          user: r.authorName,
          role: 'eleve',
          action: 'Réponse forum',
          detail: r.text.slice(0, 60),
          time: r.time,
          color: '#9b59b6'
        })
      })
    })

    // Logs depuis fichiers
    files.slice(0, 10).forEach(f => {
      generated.push({
        id: `file-${f.id}`,
        type: 'fichier',
        user: f.authorName,
        role: 'prof',
        action: `Fichier uploadé`,
        detail: `${f.name} (${f.size}) — ${f.subject}`,
        time: f.date,
        color: '#27ae60'
      })
    })

    // Logs depuis annonces
    annonces.slice(0, 5).forEach(a => {
      generated.push({
        id: `ann-${a.id}`,
        type: 'annonce',
        user: a.authorName,
        role: 'admin',
        action: `Annonce envoyée`,
        detail: `${a.icon} ${a.title}`,
        time: a.time,
        color: '#e8821a'
      })
    })

    // Logs depuis notes
    const uniqueNotes = notes.slice(0, 8)
    uniqueNotes.forEach(n => {
      generated.push({
        id: `note-${n.id}`,
        type: 'note',
        user: n.saisieParNom,
        role: 'prof',
        action: `Note saisie`,
        detail: `${n.eleveName} — ${n.matiere} : ${n.note}/20 (${n.trimestre})`,
        time: 'Récemment',
        color: '#f39c12'
      })
    })

    // Logs utilisateurs bloqués
    users.filter(u => u.blocked).forEach(u => {
      generated.push({
        id: `block-${u.id}`,
        type: 'blocage',
        user: u.name,
        role: u.role,
        action: '🚫 Compte bloqué',
        detail: u.blockedReason || 'Raison non précisée',
        time: u.blockedUntil ? `jusqu'au ${new Date(u.blockedUntil).toLocaleDateString('fr-FR')}` : '',
        color: '#e74c3c'
      })
    })

    generated.sort(() => Math.random() - 0.5)
    setLogs(generated.slice(0, 40))
  }, [channels, forumPosts, files, notes, annonces, users])

  const isUserBlocked = (u: any) => u.blocked && u.blockedUntil && new Date(u.blockedUntil) > new Date()

  const filteredUsers = users.filter(u => {
    const matchSearch = searchUser === '' || u.name.toLowerCase().includes(searchUser.toLowerCase())
    const matchRole = filterRole === 'tous' || u.role === filterRole
    return matchSearch && matchRole
  })

  const filteredLogs = filterLog === 'tous' ? logs : logs.filter(l => l.type === filterLog)

  const stats = {
    total: users.length,
    eleves: users.filter(u => u.role === 'eleve').length,
    profs: users.filter(u => u.role === 'prof').length,
    admins: users.filter(u => u.role === 'admin').length,
    bloques: users.filter(u => isUserBlocked(u)).length,
    messages: channels.reduce((acc, ch) => acc + (ch.messages?.length || 0), 0),
    posts: forumPosts.length,
    fichiers: files.length,
  }

  const handleBlock = (userId: string) => {
    blockUser(userId, blockDays, blockReason)
    setSelectedUser(null); setBlockReason(''); setExpandUser(null)
  }
  const handleReset = (userId: string) => {
    if (!newPassword.trim()) return
    resetPassword(userId, newPassword)
    setShowResetFor(null); setNewPassword('')
  }
  const handleSendAnnonce = () => {
    if (!annonceTitle.trim()) return
    sendAnnonce(annonceTitle, annonceBody, 'TOUS', '📢')
    setAnnonceTitle(''); setAnnonceBody('')
    setAnnonceSent(true); setTimeout(() => setAnnonceSent(false), 3000)
  }

  const tabs: { key: TabSup; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Vue d\'ensemble', icon: <TrendingUp size={14} /> },
    { key: 'utilisateurs', label: 'Utilisateurs', icon: <Users size={14} /> },
    { key: 'activite', label: 'Activité', icon: <Activity size={14} /> },
    { key: 'contenu', label: 'Contenu', icon: <Database size={14} /> },
    { key: 'systeme', label: 'Système', icon: <Settings size={14} /> },
  ]

  const LOG_TYPE_ICONS: Record<string, string> = {
    message: '💬', forum: '🗣️', fichier: '📎', note: '📊',
    blocage: '🚫', inscription: '👤', annonce: '📢', connexion: '🔑'
  }

  return (
    <div className="flex flex-col h-full" style={{ background: '#f5f6fa' }}>

      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ background: 'linear-gradient(135deg, #4c1d95, #7c3aed)' }}>
        <button onClick={() => setScreen('profile')} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
          <ArrowLeft size={18} color="white" />
        </button>
        <div className="flex-1">
          <div className="font-semibold text-sm flex items-center gap-2">
            <Shield size={15} /> Panel Superviseur
          </div>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>
            {currentUser?.name} · Accès total
          </div>
        </div>
        <button onClick={() => { logout() }} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
          <LogOut size={16} color="white" />
        </button>
      </div>

      {/* Tabs scrollables */}
      <div className="flex overflow-x-auto scrollbar-hide" style={{ background: 'white', borderBottom: '1px solid #e5e7eb' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="flex-shrink-0 flex items-center gap-1.5 px-4 py-3 text-xs font-medium transition-all whitespace-nowrap"
            style={{
              color: tab === t.key ? '#7c3aed' : '#9ca3af',
              borderBottom: tab === t.key ? '2px solid #7c3aed' : '2px solid transparent'
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-3 flex flex-col gap-3">

        {/* ===== DASHBOARD ===== */}
        {tab === 'dashboard' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#9ca3af' }}>Vue globale</p>
            <div className="grid grid-cols-2 gap-2">
              <StatCard icon={<Users size={18} />} label="Utilisateurs" value={stats.total} color="#7c3aed" sub={`${stats.bloques} bloqué(s)`} />
              <StatCard icon={<MessageSquare size={18} />} label="Messages" value={stats.messages} color="#4a9eff" sub="tous canaux" />
              <StatCard icon={<BookOpen size={18} />} label="Posts forum" value={stats.posts} color="#9b59b6" sub="questions & réponses" />
              <StatCard icon={<FileText size={18} />} label="Fichiers" value={stats.fichiers} color="#27ae60" sub="uploadés" />
            </div>

            {/* Répartition par rôle */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>📊 Répartition des membres</p>
              {[
                { label: 'Élèves', count: stats.eleves, color: '#e8821a', pct: stats.total ? Math.round(stats.eleves / stats.total * 100) : 0 },
                { label: 'Professeurs', count: stats.profs, color: '#2e7d32', pct: stats.total ? Math.round(stats.profs / stats.total * 100) : 0 },
                { label: 'Admins', count: stats.admins, color: '#1a3a5c', pct: stats.total ? Math.round(stats.admins / stats.total * 100) : 0 },
              ].map(r => (
                <div key={r.label} className="mb-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: '#374151', fontWeight: 500 }}>{r.label}</span>
                    <span style={{ color: '#9ca3af' }}>{r.count} · {r.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: '#f3f4f6' }}>
                    <div className="h-2 rounded-full transition-all" style={{ width: `${r.pct}%`, background: r.color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Dernière activité */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>🕐 Activité récente</p>
              {logs.slice(0, 5).map(log => (
                <div key={log.id} className="flex items-start gap-2 mb-2 pb-2" style={{ borderBottom: '1px solid #f9fafb' }}>
                  <span className="text-base">{LOG_TYPE_ICONS[log.type] || '📌'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate" style={{ color: '#111827' }}>{log.action}</div>
                    <div className="text-xs truncate" style={{ color: '#9ca3af' }}>{log.user} · {log.time}</div>
                  </div>
                </div>
              ))}
              {logs.length === 0 && <p className="text-xs text-center" style={{ color: '#9ca3af' }}>Aucune activité enregistrée</p>}
            </div>

            {/* Comptes bloqués */}
            {stats.bloques > 0 && (
              <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #fee2e2' }}>
                <p className="text-xs font-bold mb-3 flex items-center gap-1" style={{ color: '#dc2626' }}>
                  <AlertTriangle size={13} /> {stats.bloques} compte(s) bloqué(s)
                </p>
                {users.filter(u => isUserBlocked(u)).map(u => (
                  <div key={u.id} className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-xs font-medium" style={{ color: '#111827' }}>{u.name}</div>
                      <div className="text-xs" style={{ color: '#9ca3af' }}>{u.blockedReason || '—'}</div>
                    </div>
                    <button onClick={() => unblockUser(u.id)} className="text-xs px-2 py-1 rounded-lg font-medium" style={{ background: '#d1fae5', color: '#065f46' }}>
                      Débloquer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== UTILISATEURS ===== */}
        {tab === 'utilisateurs' && (
          <>
            <input value={searchUser} onChange={e => setSearchUser(e.target.value)}
              placeholder="🔍 Rechercher un utilisateur..."
              className="w-full px-3 py-2 rounded-xl text-sm outline-none bg-white"
              style={{ border: '1px solid #e5e7eb' }} />

            {/* Filtre rôle */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {['tous', 'eleve', 'prof', 'admin'].map(r => (
                <button key={r} onClick={() => setFilterRole(r)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: filterRole === r ? '#7c3aed' : 'white',
                    color: filterRole === r ? 'white' : '#6b7280',
                    border: `1px solid ${filterRole === r ? '#7c3aed' : '#e5e7eb'}`
                  }}>
                  {r === 'tous' ? 'Tous' : ROLE_LABELS[r]} ({r === 'tous' ? users.length : users.filter(u => u.role === r).length})
                </button>
              ))}
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#9ca3af' }}>{filteredUsers.length} membre(s)</p>

            {filteredUsers.map(u => {
              const blocked = isUserBlocked(u)
              const isExpanded = expandUser === u.id
              return (
                <div key={u.id} className="bg-white rounded-xl overflow-hidden" style={{ border: '0.5px solid #e5e7eb' }}>
                  <div className="flex items-center gap-3 p-3" onClick={() => setExpandUser(isExpanded ? null : u.id)}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: u.color }}>
                      {u.avatar ? <img src={u.avatar} className="w-10 h-10 rounded-full object-cover" alt="" /> : u.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium flex items-center gap-1.5" style={{ color: '#111827' }}>
                        {u.name}
                        {blocked && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: '#fee2e2', color: '#dc2626' }}>🚫</span>}
                      </div>
                      <div className="text-xs flex items-center gap-1.5" style={{ color: '#9ca3af' }}>
                        <span className="px-1.5 py-0.5 rounded-full text-white" style={{ background: ROLE_COLORS[u.role], fontSize: '10px' }}>{ROLE_LABELS[u.role]}</span>
                        {u.classe && <span>{u.classe}</span>}
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={16} color="#9ca3af" /> : <ChevronDown size={16} color="#9ca3af" />}
                  </div>

                  {isExpanded && (
                    <div className="px-3 pb-3 flex flex-col gap-2" style={{ borderTop: '1px solid #f9fafb' }}>
                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {blocked ? (
                          <button onClick={() => unblockUser(u.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: '#d1fae5', color: '#065f46' }}>
                            <UserCheck size={13} /> Débloquer
                          </button>
                        ) : (
                          <button onClick={() => setSelectedUser(selectedUser === u.id ? null : u.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: '#fee2e2', color: '#dc2626' }}>
                            <UserX size={13} /> Bloquer
                          </button>
                        )}
                        <button onClick={() => setShowResetFor(showResetFor === u.id ? null : u.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: '#ede9fe', color: '#7c3aed' }}>
                          <Key size={13} /> Mot de passe
                        </button>
                        {u.role !== 'superviseur' && (
                          <button onClick={() => deleteUser(u.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: '#f3f4f6', color: '#374151' }}>
                            <Trash2 size={13} /> Supprimer
                          </button>
                        )}
                      </div>

                      {/* Bloquer */}
                      {selectedUser === u.id && (
                        <div className="p-3 rounded-xl flex flex-col gap-2" style={{ background: '#fff5f5', border: '1px solid #fecaca' }}>
                          <div className="flex gap-2">
                            {[1, 3, 7, 30].map(d => (
                              <button key={d} onClick={() => setBlockDays(d)}
                                className="flex-1 text-xs py-1.5 rounded-lg font-medium transition-all"
                                style={{ background: blockDays === d ? '#dc2626' : '#fee2e2', color: blockDays === d ? 'white' : '#dc2626' }}>
                                {d}j
                              </button>
                            ))}
                          </div>
                          <input value={blockReason} onChange={e => setBlockReason(e.target.value)} placeholder="Raison du blocage..."
                            className="w-full px-3 py-2 rounded-lg text-xs outline-none" style={{ border: '1px solid #fecaca', background: 'white' }} />
                          <button onClick={() => handleBlock(u.id)} className="text-xs py-2 rounded-lg text-white font-medium" style={{ background: '#dc2626' }}>
                            Confirmer le blocage
                          </button>
                        </div>
                      )}

                      {/* Reset password */}
                      {showResetFor === u.id && (
                        <div className="p-3 rounded-xl flex gap-2" style={{ background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                          <input value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Nouveau mot de passe"
                            className="flex-1 px-2 py-1.5 rounded-lg text-xs outline-none" style={{ border: '1px solid #ddd6fe', background: 'white' }} />
                          <button onClick={() => handleReset(u.id)} className="text-xs px-3 py-1.5 rounded-lg text-white font-medium" style={{ background: '#7c3aed' }}>OK</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            {filteredUsers.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: '#9ca3af' }}>Aucun utilisateur trouvé</p>
              </div>
            )}
          </>
        )}

        {/* ===== ACTIVITÉ ===== */}
        {tab === 'activite' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#9ca3af' }}>Journal d'activité — {logs.length} entrées</p>

            {/* Filtre type */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {['tous', 'message', 'forum', 'fichier', 'note', 'annonce', 'blocage'].map(type => (
                <button key={type} onClick={() => setFilterLog(type)}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: filterLog === type ? '#7c3aed' : 'white',
                    color: filterLog === type ? 'white' : '#6b7280',
                    border: `1px solid ${filterLog === type ? '#7c3aed' : '#e5e7eb'}`
                  }}>
                  {LOG_TYPE_ICONS[type] || '📋'} {type === 'tous' ? 'Tout' : type}
                </button>
              ))}
            </div>

            {filteredLogs.length === 0 ? (
              <div className="text-center py-8">
                <Activity size={32} color="#e5e7eb" className="mx-auto mb-2" />
                <p className="text-sm" style={{ color: '#9ca3af' }}>Aucune activité enregistrée</p>
                <p className="text-xs mt-1" style={{ color: '#d1d5db' }}>Les actions apparaîtront ici</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredLogs.map(log => (
                  <div key={log.id} className="bg-white rounded-xl p-3 flex items-start gap-3" style={{ border: '0.5px solid #e5e7eb' }}>
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-base" style={{ background: log.color + '18' }}>
                      {LOG_TYPE_ICONS[log.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-xs font-semibold" style={{ color: '#111827' }}>{log.action}</span>
                      </div>
                      <div className="text-xs truncate" style={{ color: '#6b7280' }}>{log.detail}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xs font-medium" style={{ color: log.color }}>{log.user}</span>
                        <span className="text-xs" style={{ color: '#d1d5db' }}>·</span>
                        <Clock size={10} color="#d1d5db" />
                        <span className="text-xs" style={{ color: '#9ca3af' }}>{log.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== CONTENU ===== */}
        {tab === 'contenu' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#9ca3af' }}>Contenu de la plateforme</p>

            {/* Stats contenu */}
            <div className="grid grid-cols-2 gap-2">
              <StatCard icon={<MessageSquare size={18} />} label="Messages" value={stats.messages} color="#4a9eff" />
              <StatCard icon={<BookOpen size={18} />} label="Posts forum" value={stats.posts} color="#9b59b6" />
              <StatCard icon={<FileText size={18} />} label="Fichiers" value={stats.fichiers} color="#27ae60" />
              <StatCard icon={<Bell size={18} />} label="Annonces" value={annonces.length} color="#e8821a" />
            </div>

            {/* Canaux actifs */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>📡 Canaux ({channels.length})</p>
              {channels.slice(0, 8).map(ch => (
                <div key={ch.id} className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid #f9fafb' }}>
                  <div className="flex items-center gap-2">
                    <span>{ch.icon}</span>
                    <div>
                      <div className="text-xs font-medium" style={{ color: '#111827' }}>{ch.name}</div>
                      <div className="text-xs" style={{ color: '#9ca3af' }}>{ch.classe}</div>
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: '#f3f4f6', color: '#374151' }}>
                    {ch.messages?.length || 0} msg
                  </span>
                </div>
              ))}
              {channels.length > 8 && <p className="text-xs text-center mt-2" style={{ color: '#9ca3af' }}>+ {channels.length - 8} autres canaux</p>}
            </div>

            {/* Derniers fichiers */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>📎 Derniers fichiers</p>
              {files.slice(0, 5).map(f => (
                <div key={f.id} className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid #f9fafb' }}>
                  <div>
                    <div className="text-xs font-medium truncate max-w-[180px]" style={{ color: '#111827' }}>{f.name}</div>
                    <div className="text-xs" style={{ color: '#9ca3af' }}>{f.authorName} · {f.size}</div>
                  </div>
                  <span className="text-xs" style={{ color: '#9ca3af' }}>{f.date}</span>
                </div>
              ))}
              {files.length === 0 && <p className="text-xs" style={{ color: '#9ca3af' }}>Aucun fichier</p>}
            </div>

            {/* Envoyer annonce globale */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>📢 Annonce globale superviseur</p>
              <input value={annonceTitle} onChange={e => setAnnonceTitle(e.target.value)} placeholder="Titre de l'annonce..."
                className="w-full px-3 py-2 rounded-xl text-sm outline-none mb-2"
                style={{ border: '1px solid #e5e7eb', background: '#f9fafb' }} />
              <textarea value={annonceBody} onChange={e => setAnnonceBody(e.target.value)} placeholder="Message (optionnel)..."
                rows={3} className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none mb-2"
                style={{ border: '1px solid #e5e7eb', background: '#f9fafb' }} />
              <button onClick={handleSendAnnonce}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: annonceSent ? '#27ae60' : 'linear-gradient(135deg, #4c1d95, #7c3aed)' }}>
                {annonceSent ? '✅ Annonce envoyée !' : '📢 Envoyer à tous'}
              </button>
            </div>
          </>
        )}

        {/* ===== SYSTÈME ===== */}
        {tab === 'systeme' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#9ca3af' }}>Paramètres système</p>

            {/* Infos plateforme */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>ℹ️ Informations plateforme</p>
              {[
                { label: 'Application', value: 'EduConnect v3' },
                { label: 'Établissement', value: 'Collège Moderne Bouaké Dar Es Salam' },
                { label: 'Base de données', value: 'Supabase (atgxqrawctufpazdkhow)' },
                { label: 'Superviseur', value: currentUser?.name || '—' },
                { label: 'Utilisateurs total', value: String(users.length) },
                { label: 'Canaux actifs', value: String(channels.length) },
              ].map(item => (
                <div key={item.label} className="flex justify-between py-1.5" style={{ borderBottom: '1px solid #f9fafb' }}>
                  <span className="text-xs" style={{ color: '#9ca3af' }}>{item.label}</span>
                  <span className="text-xs font-medium" style={{ color: '#111827' }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Actions système */}
            <div className="bg-white rounded-2xl p-4" style={{ border: '1px solid #f0f0f0' }}>
              <p className="text-xs font-bold mb-3" style={{ color: '#374151' }}>⚙️ Actions système</p>

              <button onClick={() => { loadUsers() }}
                className="w-full flex items-center justify-between py-3 px-3 rounded-xl mb-2"
                style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <div className="flex items-center gap-2">
                  <RefreshCw size={16} color="#16a34a" />
                  <span className="text-sm font-medium" style={{ color: '#16a34a' }}>Actualiser les données</span>
                </div>
                <CheckCircle size={16} color="#16a34a" />
              </button>

              <button onClick={() => setShowDeleteAll(!showDeleteAll)}
                className="w-full flex items-center justify-between py-3 px-3 rounded-xl"
                style={{ background: '#fff5f5', border: '1px solid #fecaca' }}>
                <div className="flex items-center gap-2">
                  <Trash2 size={16} color="#dc2626" />
                  <span className="text-sm font-medium" style={{ color: '#dc2626' }}>Supprimer tous les comptes</span>
                </div>
                <AlertTriangle size={16} color="#dc2626" />
              </button>

              {showDeleteAll && (
                <div className="mt-3 p-3 rounded-xl" style={{ background: '#fff5f5', border: '1px solid #fca5a5' }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#dc2626' }}>⚠️ Action irréversible !</p>
                  <p className="text-xs mb-3" style={{ color: '#6b7280' }}>
                    Tous les élèves, profs et admins seront supprimés. Le compte superviseur sera conservé.
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowDeleteAll(false)} className="flex-1 py-2 rounded-xl text-xs font-medium" style={{ background: '#f3f4f6', color: '#374151' }}>
                      Annuler
                    </button>
                    <button onClick={() => { deleteAllUsers(); setShowDeleteAll(false) }} className="flex-1 py-2 rounded-xl text-xs font-medium text-white" style={{ background: '#dc2626' }}>
                      Confirmer la suppression
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Déconnexion */}
            <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg, #4c1d95, #7c3aed)' }}>
              <LogOut size={16} /> Se déconnecter
            </button>
          </>
        )}
      </div>
    </div>
  )
}
