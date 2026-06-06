'use client'
import { useStore } from '@/lib/store'
import LoginScreen from './components/LoginScreen'
import HomeScreen from './components/HomeScreen'
import ChatScreen from './components/ChatScreen'
import ForumScreen from './components/ForumScreen'
import FilesScreen from './components/FilesScreen'
import ProfileScreen from './components/ProfileScreen'
import AIScreen from './components/AIScreen'
import AdminScreen from './components/AdminScreen'
import NotesScreen from './components/NotesScreen'
import SuperviseurScreen from './components/SuperviseurScreen'

export default function App() {
  const { screen, currentUser } = useStore()
  if (!currentUser || screen === 'login') return <div className="min-h-screen"><LoginScreen /></div>
  return (
    <div className="flex justify-center min-h-screen" style={{ background: '#e8edf2' }}>
      <div className="w-full max-w-sm bg-white flex flex-col" style={{ minHeight: '100svh' }}>
        {screen === 'home' && <HomeScreen />}
        {screen === 'chat' && <ChatScreen />}
        {screen === 'forum' && <ForumScreen />}
        {screen === 'files' && <FilesScreen />}
        {screen === 'profile' && <ProfileScreen />}
        {screen === 'ai' && <AIScreen />}
        {screen === 'admin' && <AdminScreen />}
        {screen === 'notes' && <NotesScreen />}
        {screen === 'superviseur' && <SuperviseurScreen />}
      </div>
    </div>
  )
}
