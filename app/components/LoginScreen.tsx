'use client'
import { useState } from 'react'
import { useStore, Role, CLASSES_BY_LEVEL } from '@/lib/store'
import { GraduationCap, Eye, EyeOff, UserPlus, LogIn, Crown } from 'lucide-react'

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<Role | 'superviseur'>('eleve')
  const [niveau, setNiveau] = useState(Object.keys(CLASSES_BY_LEVEL)[0])
  const [classe, setClasse] = useState(Object.values(CLASSES_BY_LEVEL)[0][0])
  const [showPwd, setShowPwd] = useState(false)
  const [showSuperviseur, setShowSuperviseur] = useState(false)
  const { login, register, authError } = useStore()
  const [localError, setLocalError] = useState('')

  const handleNiveauChange = (n: string) => { setNiveau(n); setClasse(CLASSES_BY_LEVEL[n][0]) }

  const roles = [
    { key: 'eleve' as Role,  label: 'Élève',     emoji: '🎓', activeBg: '#e8821a' },
    { key: 'prof' as Role,   label: 'Professeur', emoji: '📚', activeBg: '#2e7d32' },
    { key: 'admin' as Role,  label: 'Admin',      emoji: '⚙️', activeBg: '#1a3a5c' },
  ]

  const handleSubmit = () => {
    setLocalError('')
    if (!name.trim() || !password.trim()) { setLocalError('Remplis tous les champs'); return }
    if (mode === 'register') {
      if (password !== confirmPassword) { setLocalError('Les mots de passe ne correspondent pas'); return }
      if (password.length < 4) { setLocalError('Mot de passe trop court (4 min)'); return }
      const classeFinale = role === 'eleve' ? classe : role === 'prof' ? 'Professeur' : 'Administration'
      const ok = register(name.trim(), password, role as Role, classeFinale)
      if (ok) { setMode('login'); setPassword(''); setConfirmPassword(''); setLocalError('✅ Compte créé ! Connecte-toi.') }
    } else {
      login(name.trim(), password, role)
    }
  }

  const error = localError || authError
  const activeRole = roles.find(r => r.key === role)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: 'linear-gradient(160deg, #1a3a5c 0%, #0d5c8a 55%, #1a7a6e 100%)' }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'rgba(255,255,255,0.15)' }}>
            <GraduationCap size={38} color="white" />
          </div>
          <h1 className="text-2xl font-semibold text-white">EduConnect</h1>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>Collège Moderne Bouaké Dar Es Salam</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.1)' }}>
          {[{ key: 'login', label: 'Se connecter', icon: <LogIn size={14} /> },
            { key: 'register', label: "S'inscrire", icon: <UserPlus size={14} /> }].map(m => (
            <button key={m.key} onClick={() => { setMode(m.key as any); setLocalError('') }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium"
              style={{ background: mode === m.key ? 'white' : 'transparent', color: mode === m.key ? '#1a3a5c' : 'rgba(255,255,255,0.8)' }}>
              {m.icon} {m.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xl">
          {error && (
            <div className="mb-3 px-3 py-2 rounded-lg text-xs"
              style={{ background: error.includes('✅') ? '#d4edda' : '#f8d7da', color: error.includes('✅') ? '#155724' : '#721c24' }}>
              {error}
            </div>
          )}

          {/* Rôle — sauf superviseur qui a son propre espace */}
          {!showSuperviseur && (
            <div className="mb-4">
              <label className="text-xs font-semibold mb-2 block" style={{ color: '#374151' }}>Je suis :</label>
              <div className="flex gap-2">
                {roles.map(r => (
                  <button key={r.key} onClick={() => setRole(r.key)}
                    className="flex-1 flex flex-col items-center py-3 rounded-xl text-xs font-semibold transition-all"
                    style={{ background: role === r.key ? r.activeBg : '#f9fafb', color: role === r.key ? 'white' : '#6b7280', border: `2px solid ${role === r.key ? r.activeBg : '#e5e7eb'}`, transform: role === r.key ? 'scale(1.03)' : 'scale(1)' }}>
                    <span className="text-xl mb-0.5">{r.emoji}</span>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Connexion Superviseur */}
          {showSuperviseur && (
            <div className="mb-4 p-3 rounded-xl text-center" style={{ background: 'linear-gradient(135deg, #1a3a5c15, #FFD70015)', border: '2px solid #FFD700' }}>
              <Crown size={24} color="#FFD700" className="mx-auto mb-1" />
              <p className="text-sm font-bold" style={{ color: '#1a3a5c' }}>Espace Superviseur</p>
              <p className="text-xs" style={{ color: '#6b7280' }}>Accès réservé à Sylla Junior</p>
            </div>
          )}

          {/* Nom */}
          <div className="mb-3">
            <label className="text-xs font-medium mb-1 block" style={{ color: '#6b7280' }}>Nom complet</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder={showSuperviseur ? 'Sylla Junior' : role === 'eleve' ? 'ex: Koné Aminata' : role === 'prof' ? 'ex: Prof. Koné' : 'ex: Sangare Mamadou'}
              className="w-full px-3 py-2.5 rounded-lg text-sm border outline-none"
              style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />
          </div>

          <div className="mb-3 relative">
            <label className="text-xs font-medium mb-1 block" style={{ color: '#6b7280' }}>Mot de passe</label>
            <input type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full px-3 py-2.5 rounded-lg text-sm border outline-none pr-10"
              style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />
            <button onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-8">
              {showPwd ? <EyeOff size={16} color="#9ca3af" /> : <Eye size={16} color="#9ca3af" />}
            </button>
          </div>

          {mode === 'register' && !showSuperviseur && (
            <>
              <div className="mb-3">
                <label className="text-xs font-medium mb-1 block" style={{ color: '#6b7280' }}>Confirmer le mot de passe</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••"
                  className="w-full px-3 py-2.5 rounded-lg text-sm border outline-none" style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />
              </div>
              {role === 'eleve' && (
                <div className="mb-3 p-3 rounded-xl" style={{ background: '#f8faff', border: '1px solid #dce8ff' }}>
                  <label className="text-xs font-semibold mb-2 block" style={{ color: '#1a3a5c' }}>📚 Ma classe</label>
                  <div className="mb-2">
                    <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Niveau :</label>
                    <select value={niveau} onChange={e => handleNiveauChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                      style={{ border: '1px solid #e5e7eb', fontSize: '14px', background: 'white' }}>
                      {Object.keys(CLASSES_BY_LEVEL).map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Classe :</label>
                    <select value={classe} onChange={e => setClasse(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                      style={{ border: '1px solid #e5e7eb', fontSize: '14px', background: 'white' }}>
                      {CLASSES_BY_LEVEL[niveau].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="mt-2 text-center text-xs font-medium px-3 py-1.5 rounded-lg" style={{ background: '#1a3a5c', color: 'white' }}>
                    ✓ Classe : <span style={{ color: '#FFD700' }}>{classe}</span>
                  </div>
                </div>
              )}
              {role !== 'eleve' && (
                <div className="mb-3 p-3 rounded-xl" style={{ background: role === 'prof' ? '#e8f5e9' : '#e8f0ff', border: `1px solid ${role === 'prof' ? '#a5d6a7' : '#90caf9'}` }}>
                  <p className="text-xs font-medium" style={{ color: role === 'prof' ? '#2e7d32' : '#1a3a5c' }}>
                    {role === 'prof' ? '📚 Espace Professeur' : '⚙️ Espace Administrateur'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: '#6b7280' }}>
                    {role === 'prof' ? 'Accès aux canaux et saisie des notes.' : 'Gestion des membres et annonces.'}
                  </p>
                </div>
              )}
            </>
          )}

          <button onClick={handleSubmit}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all active:scale-95 mb-3"
            style={{ background: showSuperviseur ? 'linear-gradient(135deg, #1a3a5c, #FFD700)' : activeRole ? `linear-gradient(135deg, ${activeRole.activeBg}, ${activeRole.activeBg}dd)` : '#1a3a5c' }}>
            {mode === 'login' ? (showSuperviseur ? '👑 Accès Superviseur' : 'Se connecter →') : 'Créer mon compte →'}
          </button>

          {/* Lien discret Superviseur */}
          {mode === 'login' && (
            <button onClick={() => { setShowSuperviseur(!showSuperviseur); setRole(showSuperviseur ? 'eleve' : 'superviseur' as any); setName(''); setPassword('') }}
              className="w-full text-xs py-1.5 rounded-lg transition-all"
              style={{ color: showSuperviseur ? '#e74c3c' : '#9ca3af', background: 'transparent' }}>
              {showSuperviseur ? '← Retour connexion normale' : '👑 Espace Superviseur'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
