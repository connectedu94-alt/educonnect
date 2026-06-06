'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import BottomNav from './BottomNav'
import { ThumbsUp, MessageCircle, Plus, X, ArrowLeft, Send } from 'lucide-react'

const SUBJECTS = ['Maths', 'SVT', 'Physique', 'Français', 'Histoire-Géo', 'Annonces', 'Autre']

export default function ForumScreen() {
  const { forumPosts, upvotePost, upvoteReply, addForumPost, addReply, activePost, openPost, setScreen, currentUser, selectedClasse } = useStore()
  const [showNew, setShowNew] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [subject, setSubject] = useState('Maths')
  const [replyText, setReplyText] = useState('')
  const [filterSubject, setFilterSubject] = useState('Tout')

  const handlePost = () => {
    if (!title.trim()) return
    addForumPost(title, body, subject)
    setTitle(''); setBody(''); setSubject('Maths'); setShowNew(false)
  }

  const handleReply = () => {
    if (!activePost || !replyText.trim()) return
    addReply(activePost.id, replyText)
    setReplyText('')
  }

  const filtered = forumPosts.filter(p =>
    p.classe === selectedClasse && (filterSubject === 'Tout' || p.subject === filterSubject)
  )

  if (activePost) {
    const post = forumPosts.find(p => p.id === activePost.id) || activePost
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 px-4 py-3 text-white" style={{ background: '#1a3a5c' }}>
          <button onClick={() => setScreen('forum')} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
            <ArrowLeft size={18} color="white" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm truncate">{post.title}</div>
            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{post.replies.length} réponse(s)</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide p-3 flex flex-col gap-3" style={{ background: '#f0f4f8' }}>
          <div className="bg-white rounded-xl p-4" style={{ border: '0.5px solid #e5e7eb' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: post.color }}>{post.initials}</div>
              <div>
                <div className="text-sm font-medium" style={{ color: '#111827' }}>{post.author}</div>
                <div className="text-xs" style={{ color: '#9ca3af' }}>{post.time}</div>
              </div>
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${post.subjectColor}`}>{post.subject}</span>
            </div>
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#111827' }}>{post.title}</h3>
            {post.body && <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>{post.body}</p>}
            <button onClick={() => upvotePost(post.id)} className="flex items-center gap-1 mt-3 text-xs" style={{ color: '#6b7280' }}>
              <ThumbsUp size={14} /> {post.votes} j'aime
            </button>
          </div>

          {post.replies.map(reply => (
            <div key={reply.id} className="bg-white rounded-xl p-4 ml-3" style={{ border: '0.5px solid #e5e7eb' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: reply.color }}>{reply.initials}</div>
                <div>
                  <div className="text-sm font-medium" style={{ color: '#111827' }}>{reply.author}</div>
                  <div className="text-xs" style={{ color: '#9ca3af' }}>{reply.time}</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>{reply.text}</p>
              <button onClick={() => upvoteReply(post.id, reply.id)} className="flex items-center gap-1 mt-2 text-xs" style={{ color: '#6b7280' }}>
                <ThumbsUp size={13} /> {reply.votes}
              </button>
            </div>
          ))}

          {post.replies.length === 0 && (
            <p className="text-center text-xs py-4" style={{ color: '#9ca3af' }}>Sois le premier à répondre !</p>
          )}
        </div>

        <div className="flex items-center gap-2 px-3 py-2 bg-white border-t" style={{ borderColor: '#e5e7eb' }}>
          <input type="text" value={replyText} onChange={e => setReplyText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleReply()}
            placeholder="Écrire une réponse..."
            className="flex-1 px-4 py-2 rounded-full text-sm outline-none"
            style={{ background: '#f3f4f6', border: 'none', fontSize: '14px' }} />
          <button onClick={handleReply}
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: '#1a3a5c' }}>
            <Send size={16} color="white" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 text-white" style={{ background: '#1a3a5c' }}>
        <h1 className="text-base font-semibold">Forum — {selectedClasse}</h1>
        <button onClick={() => setShowNew(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
          style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
          <Plus size={14} /> Question
        </button>
      </div>

      <div className="flex gap-2 px-3 pt-3 pb-1 overflow-x-auto scrollbar-hide">
        {['Tout', ...SUBJECTS].map(s => (
          <button key={s} onClick={() => setFilterSubject(s)}
            className="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all"
            style={{ background: filterSubject === s ? '#1a3a5c' : '#f3f4f6', color: filterSubject === s ? 'white' : '#6b7280' }}>
            {s}
          </button>
        ))}
      </div>

      {showNew && (
        <div className="mx-3 mt-2 p-4 rounded-xl bg-white" style={{ border: '1px solid #e5e7eb' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium" style={{ color: '#111827' }}>Nouvelle question</span>
            <button onClick={() => setShowNew(false)}><X size={18} color="#6b7280" /></button>
          </div>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ta question (titre)..."
            className="w-full px-3 py-2 rounded-lg text-sm outline-none mb-2"
            style={{ background: '#f9fafb', border: '1px solid #e5e7eb', fontSize: '14px' }} />
          <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Explique ta question en détail (optionnel)..."
            rows={3}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none mb-3 resize-none"
            style={{ background: '#f9fafb', border: '1px solid #e5e7eb', fontSize: '14px' }} />
          <div className="flex flex-wrap gap-2 mb-3">
            {SUBJECTS.map(s => (
              <button key={s} onClick={() => setSubject(s)}
                className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                style={{ background: subject === s ? '#1a3a5c' : '#f3f4f6', color: subject === s ? 'white' : '#6b7280' }}>
                {s}
              </button>
            ))}
          </div>
          <button onClick={handlePost} className="w-full py-2.5 rounded-lg text-sm font-medium text-white" style={{ background: '#1a3a5c' }}>
            Publier →
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide p-3 flex flex-col gap-3">
        {filtered.length === 0 && (
          <p className="text-center text-sm py-8" style={{ color: '#9ca3af' }}>Aucune question pour l'instant. Sois le premier !</p>
        )}
        {filtered.map(post => (
          <button key={post.id} onClick={() => openPost(post)} className="bg-white rounded-xl p-4 text-left w-full" style={{ border: '0.5px solid #e5e7eb' }}>
            <div className="flex gap-2 flex-wrap mb-2">
              {post.tags.map(tag => (
                <span key={tag} className={`text-xs px-2 py-0.5 rounded-full font-medium ${post.subjectColor}`}>{tag}</span>
              ))}
            </div>
            <p className="text-sm font-medium leading-snug mb-2" style={{ color: '#111827' }}>{post.title}</p>
            {post.body && <p className="text-xs leading-snug mb-2 line-clamp-2" style={{ color: '#6b7280' }}>{post.body}</p>}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: post.color }}>{post.initials}</div>
                <span className="text-xs" style={{ color: '#9ca3af' }}>{post.author} · {post.time}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs" style={{ color: '#6b7280' }}><ThumbsUp size={13} /> {post.votes}</span>
                <span className="flex items-center gap-1 text-xs" style={{ color: '#6b7280' }}><MessageCircle size={13} /> {post.replies.length}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
      <BottomNav />
    </div>
  )
}
