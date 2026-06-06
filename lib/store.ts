import { create } from 'zustand'
import { supabase } from './supabase'

export type Role = 'superviseur' | 'admin' | 'prof' | 'eleve'
export type Screen = 'login' | 'home' | 'chat' | 'forum' | 'files' | 'profile' | 'ai' | 'admin' | 'notes' | 'superviseur'
export type Trimestre = 'T1' | 'T2' | 'T3'

export interface User {
  id: string
  name: string
  username: string
  initials: string
  role: Role
  classe: string
  color: string
  password: string
  blocked?: boolean
  blockedUntil?: string
  blockedReason?: string
  avatar?: string
}

export interface Message {
  id: string
  channelId: string
  userId: string
  userName: string
  userInitials: string
  userColor: string
  text: string
  time: string
  isFile?: boolean
  fileName?: string
  fileSize?: string
  isAnnonce?: boolean
}

export interface Channel {
  id: string
  name: string
  icon: string
  color: string
  textColor: string
  classe: string
  unread: number
  lastMessage: string
  lastSender: string
  messages: Message[]
}

export interface ForumReply {
  id: string
  postId: string
  authorName: string
  authorInitials: string
  authorColor: string
  text: string
  time: string
  votes: number
}

export interface ForumPost {
  id: string
  title: string
  body: string
  authorId: string
  authorName: string
  authorInitials: string
  authorColor: string
  subject: string
  classe: string
  votes: number
  replies: ForumReply[]
  time: string
}

export interface FileItem {
  id: string
  name: string
  authorName: string
  size: string
  date: string
  type: string
  subject: string
  color: string
  textColor: string
  classe: string
  dataUrl?: string
}

export interface NoteEntry {
  id: string
  eleveId: string
  eleveName: string
  classe: string
  matiere: string
  note: number
  trimestre: Trimestre
  coefficient: number
  saisieParNom: string
}

export interface Annonce {
  id: string
  title: string
  body: string
  classe: string
  authorName: string
  time: string
  icon: string
}

export interface Notification {
  id: string
  type: string
  text: string
  time: string
  read: boolean
}

const genClasses = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`)

export const CLASSES_BY_LEVEL: Record<string, string[]> = {
  '6ème': genClasses('6eme', 9), '5ème': genClasses('5eme', 9),
  '4ème': genClasses('4eme', 9), '3ème': genClasses('3eme', 9),
  '2nde A': genClasses('2ndeA', 9), '2nde C': genClasses('2ndeC', 9),
  '1ère A': genClasses('1ereA', 9), '1ère C': genClasses('1ereC', 9), '1ère D': genClasses('1ereD', 9),
  'Tle A': genClasses('TleA', 9), 'Tle C': genClasses('TleC', 9), 'Tle D': genClasses('TleD', 9),
}

export const MATIERES_PAR_NIVEAU: Record<string, string[]> = {
  'college': ['Mathématiques', 'Français', 'Histoire-Géo', 'SVT', 'Physique-Chimie', 'Anglais', 'EPS', 'Arts Plastiques'],
  'lycee_D': ['Mathématiques', 'SVT', 'Physique-Chimie', 'Français', 'Histoire-Géo', 'Anglais', 'Philosophie', 'EPS'],
  'lycee_A': ['Français', 'Philosophie', 'Histoire-Géo', 'Mathématiques', 'Anglais', 'Espagnol', 'EPS'],
  'lycee_C': ['Mathématiques', 'Physique-Chimie', 'SVT', 'Français', 'Histoire-Géo', 'Anglais', 'EPS'],
}

export const COEFFICIENTS_DEFAULT: Record<string, number> = {
  'Mathématiques': 3, 'SVT': 2, 'Physique-Chimie': 2, 'Français': 3,
  'Histoire-Géo': 2, 'Anglais': 2, 'Philosophie': 2, 'EPS': 1, 'Arts Plastiques': 1, 'Espagnol': 2,
}

export function getMatieresByClasse(classe: string): string[] {
  if (classe.startsWith('6') || classe.startsWith('5') || classe.startsWith('4') || classe.startsWith('3')) return MATIERES_PAR_NIVEAU['college']
  if (classe.includes('D')) return MATIERES_PAR_NIVEAU['lycee_D']
  if (classe.includes('A')) return MATIERES_PAR_NIVEAU['lycee_A']
  if (classe.includes('C')) return MATIERES_PAR_NIVEAU['lycee_C']
  return MATIERES_PAR_NIVEAU['college']
}

interface AppState {
  currentUser: User | null
  users: User[]
  screen: Screen
  activeChannel: Channel | null
  activePost: ForumPost | null
  channels: Channel[]
  forumPosts: ForumPost[]
  files: FileItem[]
  notes: NoteEntry[]
  annonces: Annonce[]
  notifications: Notification[]
  selectedClasse: string
  authError: string
  loading: boolean

  login: (name: string, password: string, role: string) => Promise<boolean>
  register: (name: string, password: string, role: Role, classe: string) => Promise<boolean>
  logout: () => void
  setScreen: (s: Screen) => void
  setSelectedClasse: (c: string) => void

  loadChannels: (classe: string) => Promise<void>
  openChannel: (ch: Channel) => Promise<void>
  sendMessage: (channelId: string, text: string, fileData?: {name:string;size:string;dataUrl:string}) => Promise<void>

  loadForumPosts: (classe: string) => Promise<void>
  openPost: (post: ForumPost) => void
  addForumPost: (title: string, body: string, subject: string) => Promise<void>
  addReply: (postId: string, text: string) => Promise<void>
  upvotePost: (id: string) => Promise<void>

  loadFiles: (classe: string) => Promise<void>
  uploadFile: (file: File, subject: string) => Promise<void>

  loadNotes: (classe: string, trimestre: Trimestre) => Promise<void>
  addNote: (eleveId: string, matiere: string, note: number, trimestre: Trimestre, coefficient: number) => Promise<void>
  deleteNote: (noteId: string) => Promise<void>
  getMoyenneEleve: (eleveId: string, trimestre: Trimestre) => number
  getRangEleve: (eleveId: string, classe: string, trimestre: Trimestre) => number

  loadUsers: () => Promise<void>
  blockUser: (userId: string, days: number, reason: string) => Promise<void>
  unblockUser: (userId: string) => Promise<void>
  deleteUser: (userId: string) => Promise<void>
  resetPassword: (userId: string, newPassword: string) => Promise<void>
  updateAvatar: (dataUrl: string) => Promise<void>

  sendAnnonce: (title: string, body: string, classe: string, icon: string) => Promise<void>
  loadAnnonces: () => Promise<void>

  markNotificationsRead: () => void
  addChannel: (name: string, icon: string, classe: string) => Promise<void>
  deleteAllUsers: () => Promise<void>
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return "à l'instant"
  if (diff < 3600000) return `il y a ${Math.floor(diff/60000)} min`
  if (diff < 86400000) return `il y a ${Math.floor(diff/3600000)}h`
  return `il y a ${Math.floor(diff/86400000)}j`
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  users: [],
  screen: 'login',
  activeChannel: null,
  activePost: null,
  channels: [],
  forumPosts: [],
  files: [],
  notes: [],
  annonces: [],
  notifications: [],
  selectedClasse: 'TleD1',
  authError: '',
  loading: false,

  login: async (name, password, role) => {
    set({ loading: true, authError: '' })
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .ilike('name', name.trim())
        .eq('password_hash', password)
        .eq('role', role)
        .single()

      if (error || !data) {
        set({ authError: 'Nom, mot de passe ou rôle incorrect', loading: false })
        return false
      }
      if (data.blocked && data.blocked_until && new Date(data.blocked_until) > new Date()) {
        set({ authError: `Compte bloqué jusqu'au ${new Date(data.blocked_until).toLocaleDateString('fr-FR')}. Raison: ${data.blocked_reason || ''}`, loading: false })
        return false
      }
      const user: User = {
        id: data.id, name: data.name, username: data.username || '',
        initials: data.initials || data.name.split(' ').map((w:string)=>w[0]).join('').toUpperCase().slice(0,2),
        role: data.role, classe: data.classe || '',
        color: data.color || '#1a7a6e', password: data.password_hash,
        avatar: data.avatar || '', blocked: data.blocked,
        blockedUntil: data.blocked_until, blockedReason: data.blocked_reason
      }
      const classeInit = data.role === 'eleve' ? data.classe : 'TleD1'
      set({ currentUser: user, screen: data.role === 'superviseur' ? 'superviseur' : 'home', loading: false, selectedClasse: classeInit })
      // Charger les canaux
      get().loadChannels(classeInit)
      return true
    } catch {
      set({ authError: 'Erreur de connexion', loading: false })
      return false
    }
  },

  register: async (name, password, role, classe) => {
    set({ loading: true, authError: '' })
    try {
      const initials = name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
      const colors = ['#1a7a6e','#4a9eff','#e74c3c','#f39c12','#9b59b6','#27ae60','#2980b9','#e67e22']
      const color = colors[Math.floor(Math.random()*colors.length)]
      const username = name.toLowerCase().replace(/\s+/g,'.')

      const { error } = await supabase.from('profiles').insert({
        name: name.trim(), username, password_hash: password,
        role, classe, color, initials
      })
      if (error) {
        set({ authError: error.message.includes('unique') ? 'Ce nom existe déjà' : error.message, loading: false })
        return false
      }
      set({ loading: false, authError: '' })
      return true
    } catch {
      set({ authError: 'Erreur lors de la création', loading: false })
      return false
    }
  },

  logout: () => set({ currentUser: null, screen: 'login', activeChannel: null, channels: [], forumPosts: [], files: [], notes: [] }),
  setScreen: (s) => set({ screen: s }),
  setSelectedClasse: (c) => { set({ selectedClasse: c }); get().loadChannels(c) },

  loadChannels: async (classe) => {
    const { data } = await supabase.from('channels').select('*').eq('classe', classe).order('created_at')
    if (!data) return
    const channels: Channel[] = data.map((ch: any) => ({
      id: ch.id, name: ch.name, icon: ch.icon || '📖',
      color: ch.color || '#dce8ff', textColor: ch.text_color || '#1a3a5c',
      classe: ch.classe, unread: 0, lastMessage: 'Cliquer pour voir', lastSender: '', messages: []
    }))
    set({ channels })
  },

  openChannel: async (ch) => {
    set({ screen: 'chat', activeChannel: { ...ch, messages: [] } })
    const { data } = await supabase.from('messages').select('*').eq('channel_id', ch.id).order('created_at').limit(100)
    if (!data) return
    const messages: Message[] = data.map((m: any) => ({
      id: m.id, channelId: m.channel_id, userId: m.user_id || '',
      userName: m.user_name, userInitials: m.user_initials || '??',
      userColor: m.user_color || '#1a7a6e', text: m.text,
      time: formatTime(m.created_at), isFile: m.is_file,
      fileName: m.file_name, isAnnonce: m.is_annonce
    }))
    const lastMsg = messages[messages.length-1]
    set({ activeChannel: { ...ch, messages, lastMessage: lastMsg?.text || '', lastSender: lastMsg?.userName || '' } })
  },

  sendMessage: async (channelId, text, fileData) => {
    const { currentUser, activeChannel, channels } = get()
    if (!currentUser) return
    const msgText = fileData ? `📎 ${fileData.name}` : text
    const { data } = await supabase.from('messages').insert({
      channel_id: channelId, user_id: currentUser.id,
      user_name: currentUser.name, user_initials: currentUser.initials,
      user_color: currentUser.color, text: msgText,
      is_file: !!fileData, file_name: fileData?.name || '', file_size: fileData?.size || ''
    }).select().single()
    if (!data) return
    const newMsg: Message = {
      id: data.id, channelId, userId: currentUser.id,
      userName: currentUser.name, userInitials: currentUser.initials,
      userColor: currentUser.color, text: msgText,
      time: formatTime(data.created_at), isFile: !!fileData, fileName: fileData?.name
    }
    const updatedChannel = activeChannel ? { ...activeChannel, messages: [...activeChannel.messages, newMsg], lastMessage: msgText, lastSender: currentUser.name } : null
    const updatedChannels = channels.map(ch => ch.id === channelId ? { ...ch, lastMessage: msgText, lastSender: currentUser.name } : ch)
    set({ activeChannel: updatedChannel, channels: updatedChannels })
  },

  loadForumPosts: async (classe) => {
    const { data } = await supabase.from('forum_posts').select('*, forum_replies(*)').eq('classe', classe).order('created_at', { ascending: false })
    if (!data) return
    const posts: ForumPost[] = data.map((p: any) => ({
      id: p.id, title: p.title, body: p.body || '', authorId: p.author_id || '',
      authorName: p.author_name, authorInitials: p.author_initials || '??',
      authorColor: p.author_color || '#1a7a6e', subject: p.subject,
      classe: p.classe, votes: p.votes || 0, time: formatDate(p.created_at),
      replies: (p.forum_replies || []).map((r: any) => ({
        id: r.id, postId: r.post_id, authorName: r.author_name,
        authorInitials: r.author_initials || '??', authorColor: r.author_color || '#1a7a6e',
        text: r.text, time: formatDate(r.created_at), votes: r.votes || 0
      }))
    }))
    set({ forumPosts: posts })
  },

  openPost: (post) => set({ activePost: post, screen: 'forum' }),

  addForumPost: async (title, body, subject) => {
    const { currentUser, selectedClasse, forumPosts } = get()
    if (!currentUser) return
    const { data } = await supabase.from('forum_posts').insert({
      title, body, subject, classe: selectedClasse,
      author_id: currentUser.id, author_name: currentUser.name,
      author_initials: currentUser.initials, author_color: currentUser.color
    }).select().single()
    if (!data) return
    const newPost: ForumPost = {
      id: data.id, title, body, authorId: currentUser.id,
      authorName: currentUser.name, authorInitials: currentUser.initials,
      authorColor: currentUser.color, subject, classe: selectedClasse,
      votes: 0, replies: [], time: "à l'instant"
    }
    set({ forumPosts: [newPost, ...forumPosts] })
  },

  addReply: async (postId, text) => {
    const { currentUser, forumPosts, activePost } = get()
    if (!currentUser || !text.trim()) return
    const { data } = await supabase.from('forum_replies').insert({
      post_id: postId, text, author_id: currentUser.id,
      author_name: currentUser.name, author_initials: currentUser.initials,
      author_color: currentUser.color
    }).select().single()
    if (!data) return
    const newReply: ForumReply = {
      id: data.id, postId, authorName: currentUser.name,
      authorInitials: currentUser.initials, authorColor: currentUser.color,
      text, time: "à l'instant", votes: 0
    }
    const updated = forumPosts.map(p => p.id === postId ? { ...p, replies: [...p.replies, newReply] } : p)
    set({ forumPosts: updated, activePost: updated.find(p => p.id === postId) || activePost })
  },

  upvotePost: async (id) => {
    const post = get().forumPosts.find(p => p.id === id)
    if (!post) return
    await supabase.from('forum_posts').update({ votes: post.votes + 1 }).eq('id', id)
    set({ forumPosts: get().forumPosts.map(p => p.id === id ? { ...p, votes: p.votes + 1 } : p) })
  },

  loadFiles: async (classe) => {
    const { data } = await supabase.from('files').select('*').eq('classe', classe).order('created_at', { ascending: false })
    if (!data) return
    const files: FileItem[] = data.map((f: any) => ({
      id: f.id, name: f.name, authorName: f.author_name,
      size: f.size || '', date: formatDate(f.created_at),
      type: f.type || 'other', subject: f.subject || '',
      color: f.color || '#f3f4f6', textColor: f.text_color || '#374151',
      classe: f.classe, dataUrl: f.data_url || ''
    }))
    set({ files })
  },

  uploadFile: async (file, subject) => {
    const { currentUser } = get()
    if (!currentUser) return
    const reader = new FileReader()
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string
      const sc: Record<string,{color:string;textColor:string}> = {
        'Maths':{color:'#dce8ff',textColor:'#1a3a5c'}, 'SVT':{color:'#d4edda',textColor:'#155724'},
        'Physique':{color:'#fff3cd',textColor:'#856404'}, 'Français':{color:'#f8d7da',textColor:'#721c24'}
      }
      const ext = file.name.split('.').pop()?.toLowerCase()
      const type = ext==='pdf'?'pdf':ext==='doc'||ext==='docx'?'doc':ext==='xls'||ext==='xlsx'?'xls':ext==='jpg'||ext==='png'?'img':'other'
      const size = file.size>1024*1024?`${(file.size/1024/1024).toFixed(1)} Mo`:`${Math.round(file.size/1024)} Ko`
      await supabase.from('files').insert({
        name: file.name, author_id: currentUser.id, author_name: currentUser.name,
        size, type, subject, classe: currentUser.classe,
        color: (sc[subject]||{color:'#f3f4f6'}).color,
        text_color: (sc[subject]||{textColor:'#374151'}).textColor,
        data_url: dataUrl
      })
      get().loadFiles(get().selectedClasse)
    }
    reader.readAsDataURL(file)
  },

  loadNotes: async (classe, trimestre) => {
    const { data } = await supabase.from('notes').select('*').eq('classe', classe).eq('trimestre', trimestre)
    if (!data) return
    const notes: NoteEntry[] = data.map((n: any) => ({
      id: n.id, eleveId: n.eleve_id, eleveName: n.eleve_name, classe: n.classe,
      matiere: n.matiere, note: n.note, trimestre: n.trimestre,
      coefficient: n.coefficient || 2, saisieParNom: n.saisi_par_nom
    }))
    set({ notes })
  },

  addNote: async (eleveId, matiere, note, trimestre, coefficient) => {
    const { currentUser } = get()
    if (!currentUser) return
    const eleve = get().users.find(u => u.id === eleveId)
    if (!eleve) return
    // Upsert (remplace si existe)
    await supabase.from('notes').upsert({
      eleve_id: eleveId, eleve_name: eleve.name, classe: eleve.classe,
      matiere, note, trimestre, coefficient,
      saisi_par_id: currentUser.id, saisi_par_nom: currentUser.name
    }, { onConflict: 'eleve_id,matiere,trimestre' })
    get().loadNotes(eleve.classe, trimestre)
  },

  deleteNote: async (noteId) => {
    await supabase.from('notes').delete().eq('id', noteId)
    set({ notes: get().notes.filter(n => n.id !== noteId) })
  },

  getMoyenneEleve: (eleveId, trimestre) => {
    const notesEleve = get().notes.filter(n => n.eleveId === eleveId && n.trimestre === trimestre)
    if (notesEleve.length === 0) return 0
    const totalPoints = notesEleve.reduce((acc, n) => acc + n.note * n.coefficient, 0)
    const totalCoeff = notesEleve.reduce((acc, n) => acc + n.coefficient, 0)
    return totalCoeff > 0 ? Math.round((totalPoints / totalCoeff) * 100) / 100 : 0
  },

  getRangEleve: (eleveId, classe, trimestre) => {
    const elevesClasse = get().users.filter(u => u.classe === classe && u.role === 'eleve')
    const moyennes = elevesClasse.map(e => ({ id: e.id, moy: get().getMoyenneEleve(e.id, trimestre) }))
    moyennes.sort((a, b) => b.moy - a.moy)
    const idx = moyennes.findIndex(m => m.id === eleveId)
    return idx === -1 ? 0 : idx + 1
  },

  loadUsers: async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at')
    if (!data) return
    const users: User[] = data.map((u: any) => ({
      id: u.id, name: u.name, username: u.username || '',
      initials: u.initials || '', role: u.role, classe: u.classe || '',
      color: u.color || '#1a7a6e', password: u.password_hash,
      avatar: u.avatar || '', blocked: u.blocked,
      blockedUntil: u.blocked_until, blockedReason: u.blocked_reason
    }))
    set({ users })
  },

  blockUser: async (userId, days, reason) => {
    const until = new Date(); until.setDate(until.getDate() + days)
    await supabase.from('profiles').update({ blocked: true, blocked_until: until.toISOString(), blocked_reason: reason }).eq('id', userId)
    set({ users: get().users.map(u => u.id === userId ? { ...u, blocked: true, blockedUntil: until.toISOString(), blockedReason: reason } : u) })
  },

  unblockUser: async (userId) => {
    await supabase.from('profiles').update({ blocked: false, blocked_until: null, blocked_reason: '' }).eq('id', userId)
    set({ users: get().users.map(u => u.id === userId ? { ...u, blocked: false, blockedUntil: undefined } : u) })
  },

  deleteUser: async (userId) => {
    await supabase.from('profiles').delete().eq('id', userId)
    set({ users: get().users.filter(u => u.id !== userId) })
  },

  resetPassword: async (userId, newPassword) => {
    await supabase.from('profiles').update({ password_hash: newPassword }).eq('id', userId)
    set({ users: get().users.map(u => u.id === userId ? { ...u, password: newPassword } : u) })
  },

  updateAvatar: async (dataUrl) => {
    const { currentUser } = get()
    if (!currentUser) return
    await supabase.from('profiles').update({ avatar: dataUrl }).eq('id', currentUser.id)
    const updatedUser = { ...currentUser, avatar: dataUrl }
    set({ currentUser: updatedUser, users: get().users.map(u => u.id === currentUser.id ? updatedUser : u) })
  },

  sendAnnonce: async (title, body, classe, icon) => {
    const { currentUser, channels } = get()
    if (!currentUser) return
    await supabase.from('annonces').insert({ title, body, classe, icon, author_id: currentUser.id, author_name: currentUser.name })
    // Envoyer dans les canaux concernés
    const targetChannels = classe === 'TOUS' ? channels : channels.filter(ch => ch.classe === classe)
    for (const ch of targetChannels) {
      await supabase.from('messages').insert({
        channel_id: ch.id, user_id: currentUser.id, user_name: `📢 ${currentUser.name}`,
        user_initials: '📢', user_color: '#e8821a',
        text: `📌 ${title}${body ? ' — '+body : ''}`, is_annonce: true
      })
    }
    get().loadAnnonces()
  },

  loadAnnonces: async () => {
    const { data } = await supabase.from('annonces').select('*').order('created_at', { ascending: false }).limit(20)
    if (!data) return
    const annonces: Annonce[] = data.map((a: any) => ({
      id: a.id, title: a.title, body: a.body || '', classe: a.classe,
      authorName: a.author_name, time: formatDate(a.created_at), icon: a.icon || '📌'
    }))
    set({ annonces })
  },

  markNotificationsRead: () => set({ notifications: get().notifications.map(n => ({ ...n, read: true })) }),

  addChannel: async (name, icon, classe) => {
    const { currentUser } = get()
    if (!currentUser) return
    const colors = ['#dce8ff','#d4edda','#fff3cd','#f8d7da','#e8f4f8']
    const textColors = ['#1a3a5c','#155724','#856404','#721c24','#0c5460']
    const idx = get().channels.length % colors.length
    await supabase.from('channels').insert({ name, icon, classe, color: colors[idx], text_color: textColors[idx], created_by: currentUser.id })
    get().loadChannels(classe)
  },

  deleteAllUsers: async () => {
    await supabase.from('profiles').delete().neq('role', 'superviseur')
    set({ users: [] })
    get().loadUsers()
  },
}))
