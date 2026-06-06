'use client'
import { useState, useRef, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { ArrowLeft, Paperclip, Send, MoreVertical, FileText, Image as ImageIcon, File } from 'lucide-react'

export default function ChatScreen() {
  const { currentUser, activeChannel, setScreen, sendMessage } = useStore()
  const [text, setText] = useState('')
  const [showAttach, setShowAttach] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeChannel?.messages])

  if (!activeChannel) { setScreen('home'); return null }

  const handleSend = () => {
    if (!text.trim()) return
    sendMessage(activeChannel.id, text)
    setText('')
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      sendMessage(activeChannel.id, '', {
        name: file.name,
        size: file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} Mo` : `${Math.round(file.size / 1024)} Ko`,
        type: file.type,
        dataUrl: ev.target?.result as string,
      })
    }
    reader.readAsDataURL(file)
    setShowAttach(false)
    e.target.value = ''
  }

  const getFileIcon = (type?: string) => {
    if (!type) return <File size={16} />
    if (type.includes('pdf')) return <FileText size={16} />
    if (type.includes('image')) return <ImageIcon size={16} />
    return <File size={16} />
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ background: '#1a3a5c' }}>
        <button onClick={() => setScreen('home')} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
          <ArrowLeft size={18} color="white" />
        </button>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0" style={{ background: 'rgba(255,255,255,0.15)' }}>
          {activeChannel.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">{activeChannel.name} — {activeChannel.subject}</div>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{activeChannel.classe} · actif</div>
        </div>
        <button><MoreVertical size={20} color="rgba(255,255,255,0.8)" /></button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-3 flex flex-col gap-3" style={{ background: '#f0f4f8' }}>
        {activeChannel.messages.map(msg => {
          const isMe = msg.userId === currentUser?.id
          return (
            <div key={msg.id} className={`flex gap-2 items-end ${isMe ? 'flex-row-reverse' : ''}`}>
              {!isMe && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0" style={{ background: msg.color }}>
                  {msg.initials}
                </div>
              )}
              <div className={`max-w-[72%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                {!isMe && <span className="text-xs mb-1" style={{ color: '#6b7280' }}>{msg.userName}</span>}
                {msg.isFile ? (
                  <div className="px-3 py-2 rounded-2xl flex items-center gap-2" style={{
                    background: isMe ? '#1a3a5c' : 'white',
                    borderBottomRightRadius: isMe ? '4px' : '16px',
                    borderBottomLeftRadius: isMe ? '16px' : '4px',
                    border: isMe ? 'none' : '1px solid #e5e7eb'
                  }}>
                    <div style={{ color: isMe ? 'rgba(255,255,255,0.8)' : '#1a3a5c' }}>
                      {getFileIcon(msg.fileType)}
                    </div>
                    <div>
                      <div className="text-xs font-medium" style={{ color: isMe ? 'white' : '#111827' }}>{msg.fileName}</div>
                      {msg.fileSize && <div className="text-xs" style={{ color: isMe ? 'rgba(255,255,255,0.6)' : '#9ca3af' }}>{msg.fileSize}</div>}
                    </div>
                  </div>
                ) : (
                  <div className="px-3 py-2 rounded-2xl text-sm leading-relaxed" style={{
                    background: isMe ? '#1a3a5c' : 'white',
                    color: isMe ? 'white' : '#111827',
                    borderBottomRightRadius: isMe ? '4px' : '16px',
                    borderBottomLeftRadius: isMe ? '16px' : '4px',
                  }}>
                    {msg.text}
                  </div>
                )}
                <span className="text-xs mt-1" style={{ color: '#9ca3af' }}>{msg.time} {isMe ? '✓✓' : ''}</span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {showAttach && (
        <div className="bg-white border-t px-3 py-2 flex gap-2" style={{ borderColor: '#e5e7eb' }}>
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium"
            style={{ background: '#f3f4f6', color: '#374151' }}>
            <FileText size={15} /> Document
          </button>
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium"
            style={{ background: '#f3f4f6', color: '#374151' }}>
            <ImageIcon size={15} /> Image
          </button>
          <input ref={fileRef} type="file" className="hidden" onChange={handleFile} />
        </div>
      )}

      <div className="flex items-center gap-2 px-3 py-2 bg-white border-t" style={{ borderColor: '#e5e7eb' }}>
        <button onClick={() => setShowAttach(!showAttach)}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: showAttach ? '#1a3a5c' : '#f3f4f6' }}>
          <Paperclip size={18} color={showAttach ? 'white' : '#6b7280'} />
        </button>
        <input
          type="text" value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Écrire un message..."
          className="flex-1 px-4 py-2 rounded-full text-sm outline-none"
          style={{ background: '#f3f4f6', border: 'none', fontSize: '14px' }} />
        <button onClick={handleSend}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90"
          style={{ background: '#1a3a5c' }}>
          <Send size={16} color="white" />
        </button>
      </div>
    </div>
  )
}
