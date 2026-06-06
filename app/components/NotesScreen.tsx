'use client'
import { useState } from 'react'
import { useStore, Trimestre, getMatieresByClasse, COEFFICIENTS_DEFAULT, CLASSES_BY_LEVEL } from '@/lib/store'
import { ArrowLeft, Plus, Trash2, ChevronDown, Award, TrendingUp, Users } from 'lucide-react'

type View = 'saisie' | 'bulletin' | 'classement'

const TRIMESTRES: { key: Trimestre; label: string }[] = [
  { key: 'T1', label: '1er Trimestre' },
  { key: 'T2', label: '2ème Trimestre' },
  { key: 'T3', label: '3ème Trimestre' },
]

const getMention = (moy: number) => {
  if (moy >= 16) return { label: 'Très Bien', color: '#155724', bg: '#d4edda' }
  if (moy >= 14) return { label: 'Bien', color: '#1a3a5c', bg: '#dce8ff' }
  if (moy >= 12) return { label: 'Assez Bien', color: '#856404', bg: '#fff3cd' }
  if (moy >= 10) return { label: 'Passable', color: '#e8821a', bg: '#fff0e0' }
  return { label: 'Insuffisant', color: '#721c24', bg: '#f8d7da' }
}

const getNoteColor = (note: number) => {
  if (note >= 16) return '#155724'
  if (note >= 12) return '#1a3a5c'
  if (note >= 10) return '#856404'
  return '#721c24'
}

export default function NotesScreen() {
  const { currentUser, users, notes, setScreen, addNote, deleteNote, getMoyenneEleve, getRangEleve, getNotesByEleve, selectedClasse, setSelectedClasse } = useStore()
  const [view, setView] = useState<View>(currentUser?.role === 'eleve' ? 'bulletin' : 'saisie')
  const [trimestre, setTrimestre] = useState<Trimestre>('T1')
  const [selectedEleve, setSelectedEleve] = useState<string>('')
  const [selectedMatiere, setSelectedMatiere] = useState('')
  const [noteValue, setNoteValue] = useState('')
  const [coeff, setCoeff] = useState(2)
  const [saved, setSaved] = useState(false)
  const [viewEleveId, setViewEleveId] = useState(currentUser?.role === 'eleve' ? currentUser.id : '')

  const allClasses = Object.values(CLASSES_BY_LEVEL).flat()
  const elevesClasse = users.filter(u => u.classe === selectedClasse && u.role === 'eleve')
  const matieres = getMatieresByClasse(selectedClasse)

  const handleSave = () => {
    if (!selectedEleve || !selectedMatiere || noteValue === '') return
    const n = parseFloat(noteValue)
    if (isNaN(n) || n < 0 || n > 20) return
    addNote(selectedEleve, selectedMatiere, n, trimestre, coeff)
    setNoteValue(''); setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const canAccessNotes = currentUser?.role === 'prof' || currentUser?.role === 'admin'

  // Bulletin d'un élève
  const renderBulletin = (eleveId: string) => {
    const eleve = users.find(u => u.id === eleveId)
    if (!eleve) return null
    const notesEleve = getNotesByEleve(eleveId, trimestre)
    const moyenne = getMoyenneEleve(eleveId, trimestre)
    const rang = getRangEleve(eleveId, eleve.classe, trimestre)
    const mention = getMention(moyenne)
    const totalEleves = users.filter(u => u.classe === eleve.classe && u.role === 'eleve').length

    return (
      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #e5e7eb' }}>
        {/* En-tête bulletin */}
        <div className="px-4 py-3 text-white text-center" style={{ background: 'linear-gradient(135deg, #1a3a5c, #0d5c8a)' }}>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>Collège Moderne Bouaké Dar Es Salam</p>
          <h3 className="text-sm font-bold mt-0.5">BULLETIN DE NOTES</h3>
          <p className="text-xs mt-0.5" style={{ color: '#FFD700' }}>{TRIMESTRES.find(t => t.key === trimestre)?.label} — Année 2025-2026</p>
        </div>

        {/* Infos élève */}
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: '#f3f4f6' }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold text-white" style={{ background: eleve.color }}>
            {eleve.initials}
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: '#111827' }}>{eleve.name}</div>
            <div className="text-xs" style={{ color: '#6b7280' }}>Classe : {eleve.classe}</div>
          </div>
          {rang > 0 && (
            <div className="ml-auto text-center">
              <div className="text-lg font-bold" style={{ color: '#1a3a5c' }}>{rang}e</div>
              <div className="text-xs" style={{ color: '#9ca3af' }}>/ {totalEleves} élèves</div>
            </div>
          )}
        </div>

        {/* Tableau des notes */}
        {notesEleve.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm" style={{ color: '#9ca3af' }}>Aucune note saisie pour ce trimestre</p>
          </div>
        ) : (
          <>
            <div className="px-4 pt-3">
              <div className="flex text-xs font-semibold mb-1 px-1" style={{ color: '#9ca3af' }}>
                <span className="flex-1">Matière</span>
                <span className="w-12 text-center">Coeff</span>
                <span className="w-14 text-right">Note/20</span>
              </div>
              {matieres.map(mat => {
                const noteEntry = notesEleve.find(n => n.matiere === mat)
                if (!noteEntry) return null
                return (
                  <div key={mat} className="flex items-center py-2 border-b last:border-0 px-1" style={{ borderColor: '#f3f4f6' }}>
                    <span className="flex-1 text-sm" style={{ color: '#374151' }}>{mat}</span>
                    <span className="w-12 text-center text-xs" style={{ color: '#9ca3af' }}>{noteEntry.coefficient}</span>
                    <span className="w-14 text-right text-sm font-bold" style={{ color: getNoteColor(noteEntry.note) }}>
                      {noteEntry.note.toFixed(1)}
                    </span>
                    {canAccessNotes && (
                      <button onClick={() => deleteNote(noteEntry.id)} className="ml-2">
                        <Trash2 size={13} color="#e74c3c" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Moyenne et mention */}
            <div className="mx-4 my-3 p-3 rounded-xl" style={{ background: mention.bg }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium" style={{ color: mention.color }}>Moyenne générale</div>
                  <div className="text-2xl font-bold" style={{ color: mention.color }}>{moyenne.toFixed(2)}<span className="text-sm">/20</span></div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium" style={{ color: mention.color }}>Mention</div>
                  <div className="text-sm font-bold px-2 py-1 rounded-lg" style={{ background: mention.color, color: 'white' }}>
                    {mention.label}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ background: 'linear-gradient(135deg, #1a3a5c, #0d5c8a)' }}>
        <button onClick={() => setScreen('home')} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
          <ArrowLeft size={18} color="white" />
        </button>
        <div className="flex-1">
          <div className="font-semibold text-sm">📊 Bulletins de Notes</div>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>Année scolaire 2025-2026</div>
        </div>
      </div>

      {/* Trimestre selector */}
      <div className="flex gap-1 p-2 bg-white border-b" style={{ borderColor: '#e5e7eb' }}>
        {TRIMESTRES.map(t => (
          <button key={t.key} onClick={() => setTrimestre(t.key)}
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
            style={{ background: trimestre === t.key ? '#1a3a5c' : '#f3f4f6', color: trimestre === t.key ? 'white' : '#6b7280' }}>
            {t.key}
          </button>
        ))}
      </div>

      {/* Tabs pour prof/admin */}
      {canAccessNotes && (
        <div className="flex border-b bg-white" style={{ borderColor: '#e5e7eb' }}>
          {[
            { key: 'saisie', icon: <Plus size={15} />, label: 'Saisir' },
            { key: 'bulletin', icon: <Award size={15} />, label: 'Bulletins' },
            { key: 'classement', icon: <TrendingUp size={15} />, label: 'Classement' },
          ].map(t => (
            <button key={t.key} onClick={() => setView(t.key as View)}
              className="flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-medium"
              style={{ color: view === t.key ? '#1a3a5c' : '#9ca3af', borderBottom: view === t.key ? '2px solid #1a3a5c' : '2px solid transparent' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide bg-gray-50 p-3">

        {/* ===== SAISIE DES NOTES ===== */}
        {view === 'saisie' && canAccessNotes && (
          <div className="flex flex-col gap-3">
            {/* Classe */}
            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-xs font-semibold mb-2" style={{ color: '#6b7280' }}>CLASSE</p>
              <div className="relative">
                <select value={selectedClasse} onChange={e => { setSelectedClasse(e.target.value); setSelectedEleve('') }}
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none appearance-none"
                  style={{ border: '1px solid #e5e7eb', fontSize: '14px' }}>
                  {allClasses.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} color="#9ca3af" className="absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-xs font-semibold mb-3" style={{ color: '#6b7280' }}>SAISIR UNE NOTE</p>

              {/* Élève */}
              <div className="mb-3">
                <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Élève :</label>
                <div className="relative">
                  <select value={selectedEleve} onChange={e => setSelectedEleve(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none appearance-none"
                    style={{ border: '1px solid #e5e7eb', fontSize: '14px' }}>
                    <option value="">-- Choisir un élève --</option>
                    {elevesClasse.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                  <ChevronDown size={14} color="#9ca3af" className="absolute right-3 top-3 pointer-events-none" />
                </div>
                {elevesClasse.length === 0 && <p className="text-xs mt-1" style={{ color: '#e74c3c' }}>Aucun élève inscrit dans {selectedClasse}</p>}
              </div>

              {/* Matière */}
              <div className="mb-3">
                <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Matière :</label>
                <div className="flex flex-wrap gap-1.5">
                  {matieres.map(m => (
                    <button key={m} onClick={() => { setSelectedMatiere(m); setCoeff(COEFFICIENTS_DEFAULT[m] || 2) }}
                      className="px-2 py-1 rounded-lg text-xs font-medium transition-all"
                      style={{ background: selectedMatiere === m ? '#1a3a5c' : '#f3f4f6', color: selectedMatiere === m ? 'white' : '#374151' }}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note + Coeff */}
              <div className="flex gap-2 mb-3">
                <div className="flex-1">
                  <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Note /20 :</label>
                  <input type="number" min="0" max="20" step="0.5" value={noteValue}
                    onChange={e => setNoteValue(e.target.value)}
                    placeholder="ex: 14.5"
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none text-center font-bold"
                    style={{ border: '1px solid #e5e7eb', fontSize: '18px', color: noteValue ? getNoteColor(parseFloat(noteValue)) : '#111827' }} />
                </div>
                <div className="w-20">
                  <label className="text-xs mb-1 block" style={{ color: '#6b7280' }}>Coeff :</label>
                  <input type="number" min="1" max="5" value={coeff} onChange={e => setCoeff(parseInt(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none text-center"
                    style={{ border: '1px solid #e5e7eb', fontSize: '14px' }} />
                </div>
              </div>

              {saved && <div className="mb-2 px-3 py-2 rounded-lg text-xs text-center font-medium" style={{ background: '#d4edda', color: '#155724' }}>✅ Note enregistrée !</div>}

              <button onClick={handleSave} disabled={!selectedEleve || !selectedMatiere || noteValue === ''}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white"
                style={{ background: (!selectedEleve || !selectedMatiere || noteValue === '') ? '#e5e7eb' : 'linear-gradient(135deg, #1a3a5c, #0d5c8a)' }}>
                💾 Enregistrer la note
              </button>
            </div>

            {/* Notes saisies pour ce trimestre/classe */}
            {elevesClasse.length > 0 && (
              <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
                <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: '#9ca3af' }}>Notes saisies — {selectedClasse} — {trimestre}</p>
                {elevesClasse.map(eleve => {
                  const notesEleve = getNotesByEleve(eleve.id, trimestre)
                  if (notesEleve.length === 0) return null
                  const moy = getMoyenneEleve(eleve.id, trimestre)
                  return (
                    <div key={eleve.id} className="flex items-center gap-2 py-2 border-b last:border-0" style={{ borderColor: '#f3f4f6' }}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: eleve.color }}>{eleve.initials}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium" style={{ color: '#111827' }}>{eleve.name}</div>
                        <div className="text-xs" style={{ color: '#9ca3af' }}>{notesEleve.length} note(s)</div>
                      </div>
                      <div className="text-sm font-bold" style={{ color: getNoteColor(moy) }}>{moy.toFixed(2)}/20</div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ===== BULLETIN ELEVE ===== */}
        {(view === 'bulletin' || currentUser?.role === 'eleve') && (
          <div className="flex flex-col gap-3">
            {canAccessNotes && (
              <div className="bg-white rounded-xl p-3" style={{ border: '0.5px solid #e5e7eb' }}>
                <div className="relative">
                  <select value={viewEleveId} onChange={e => setViewEleveId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none appearance-none"
                    style={{ border: '1px solid #e5e7eb', fontSize: '14px' }}>
                    <option value="">-- Sélectionner un élève --</option>
                    {elevesClasse.map(e => <option key={e.id} value={e.id}>{e.name} — {e.classe}</option>)}
                  </select>
                  <ChevronDown size={14} color="#9ca3af" className="absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>
            )}
            {viewEleveId && renderBulletin(viewEleveId)}
            {!viewEleveId && currentUser?.role !== 'eleve' && (
              <div className="text-center py-8">
                <p className="text-3xl mb-2">📊</p>
                <p className="text-sm" style={{ color: '#9ca3af' }}>Sélectionne un élève pour voir son bulletin</p>
              </div>
            )}
          </div>
        )}

        {/* ===== CLASSEMENT ===== */}
        {view === 'classement' && canAccessNotes && (
          <div className="flex flex-col gap-3">
            <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
              <p className="text-xs font-semibold mb-3 uppercase tracking-wider flex items-center gap-1" style={{ color: '#9ca3af' }}>
                <Users size={14} /> Classement {selectedClasse} — {trimestre}
              </p>
              {elevesClasse.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: '#9ca3af' }}>Aucun élève dans cette classe</p>
              ) : (
                [...elevesClasse]
                  .map(e => ({ ...e, moy: getMoyenneEleve(e.id, trimestre) }))
                  .sort((a, b) => b.moy - a.moy)
                  .map((eleve, idx) => {
                    const mention = getMention(eleve.moy)
                    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`
                    return (
                      <div key={eleve.id} className="flex items-center gap-3 py-2.5 border-b last:border-0" style={{ borderColor: '#f3f4f6' }}>
                        <span className="text-lg w-8 text-center">{medal}</span>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: eleve.color }}>{eleve.initials}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium" style={{ color: '#111827' }}>{eleve.name}</div>
                          <div className="text-xs px-1.5 py-0.5 rounded-full inline-block mt-0.5 font-medium" style={{ background: mention.bg, color: mention.color }}>{mention.label}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-bold" style={{ color: getNoteColor(eleve.moy) }}>{eleve.moy > 0 ? eleve.moy.toFixed(2) : '—'}</div>
                          <div className="text-xs" style={{ color: '#9ca3af' }}>/20</div>
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
