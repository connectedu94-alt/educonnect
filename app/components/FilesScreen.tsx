'use client'
import { useState, useRef } from 'react'
import { useStore } from '@/lib/store'
import BottomNav from './BottomNav'
import { Download, Upload, FileText, FileImage, File, FileSpreadsheet, X, Search } from 'lucide-react'

const iconMap = {
  pdf: <FileText size={20} />,
  doc: <File size={20} />,
  img: <FileImage size={20} />,
  xls: <FileSpreadsheet size={20} />,
  other: <File size={20} />,
}

const SUBJECTS_FILE = ['Maths', 'SVT', 'Physique', 'Français', 'Histoire-Géo', 'Admin', 'Autre']

export default function FilesScreen() {
  const { files, uploadFile, currentUser, selectedClasse } = useStore()
  const [showUpload, setShowUpload] = useState(false)
  const [subject, setSubject] = useState('Maths')
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState('Tout')
  const fileRef = useRef<HTMLInputElement>(null)

  const classFiles = files.filter(f =>
    (f.classe === selectedClasse || f.classe === 'Terminale D') &&
    (filterSubject === 'Tout' || f.subject === filterSubject) &&
    (search === '' || f.name.toLowerCase().includes(search.toLowerCase()) || f.author.toLowerCase().includes(search.toLowerCase()))
  )

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadFile(file, subject)
    setShowUpload(false)
    e.target.value = ''
  }

  const handleDownload = (f: typeof files[0]) => {
    if (f.dataUrl) {
      const a = document.createElement('a')
      a.href = f.dataUrl
      a.download = f.name
      a.click()
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 text-white" style={{ background: '#1a3a5c' }}>
        <h1 className="text-base font-semibold">Fichiers — {selectedClasse}</h1>
        <button onClick={() => setShowUpload(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
          style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
          <Upload size={14} /> Partager
        </button>
      </div>

      <div className="px-3 pt-3 pb-1">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-2.5" color="#9ca3af" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un fichier..."
            className="w-full pl-8 pr-3 py-2 rounded-lg text-sm outline-none"
            style={{ background: '#f3f4f6', border: 'none', fontSize: '14px' }} />
        </div>
      </div>

      <div className="flex gap-2 px-3 pt-2 pb-1 overflow-x-auto scrollbar-hide">
        {['Tout', ...SUBJECTS_FILE].map(s => (
          <button key={s} onClick={() => setFilterSubject(s)}
            className="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0"
            style={{ background: filterSubject === s ? '#1a3a5c' : '#f3f4f6', color: filterSubject === s ? 'white' : '#6b7280' }}>
            {s}
          </button>
        ))}
      </div>

      {showUpload && (
        <div className="mx-3 mt-2 p-4 rounded-xl bg-white" style={{ border: '1px solid #e5e7eb' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium" style={{ color: '#111827' }}>Partager un fichier</span>
            <button onClick={() => setShowUpload(false)}><X size={18} color="#6b7280" /></button>
          </div>
          <p className="text-xs mb-2" style={{ color: '#6b7280' }}>Matière :</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {SUBJECTS_FILE.map(s => (
              <button key={s} onClick={() => setSubject(s)}
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ background: subject === s ? '#1a3a5c' : '#f3f4f6', color: subject === s ? 'white' : '#6b7280' }}>
                {s}
              </button>
            ))}
          </div>
          <input ref={fileRef} type="file" className="hidden" onChange={handleFileSelect} />
          <button onClick={() => fileRef.current?.click()}
            className="w-full py-3 rounded-xl border-2 border-dashed text-sm font-medium transition-all"
            style={{ borderColor: '#1a3a5c', color: '#1a3a5c', background: '#f0f7ff' }}>
            📁 Choisir un fichier depuis mon téléphone
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide bg-gray-50">
        <p className="text-xs font-semibold px-4 pt-4 pb-2 uppercase tracking-wider" style={{ color: '#9ca3af' }}>
          {classFiles.length} fichier(s)
        </p>
        {classFiles.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm" style={{ color: '#9ca3af' }}>Aucun fichier trouvé</p>
            <button onClick={() => setShowUpload(true)} className="mt-2 text-xs underline" style={{ color: '#1a3a5c' }}>Partager le premier fichier</button>
          </div>
        ) : (
          <div className="px-3 flex flex-col gap-2 pb-4">
            {classFiles.map(f => (
              <div key={f.id} className="flex items-center gap-3 p-3 rounded-xl bg-white" style={{ border: '0.5px solid #e5e7eb' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: f.color, color: f.textColor }}>
                  {iconMap[f.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: '#111827' }}>{f.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{f.author} · {f.size} · {f.date}</div>
                  <span className="text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block" style={{ background: f.color, color: f.textColor }}>{f.subject}</span>
                </div>
                <button onClick={() => handleDownload(f)}
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: f.dataUrl ? '#1a3a5c' : '#f3f4f6' }}>
                  <Download size={16} color={f.dataUrl ? 'white' : '#9ca3af'} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
