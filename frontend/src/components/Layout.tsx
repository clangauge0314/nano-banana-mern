import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './Navbar'
import { useUserStore } from '../stores/userStore'

function Layout() {
  const visitorId = useUserStore((state) => state.visitorId)
  const isLoading = useUserStore((state) => state.isLoadingVisitorId)

  useEffect(() => {
    if (!isLoading && visitorId) {
      console.log('전역 사용자 ID:', visitorId)
    }
  }, [visitorId, isLoading])

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">
      <Navbar />
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout

