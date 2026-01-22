import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import LoadingScreen from './components/LoadingScreen'
import Home from './pages/Home'
import Community from './pages/Community'
import Profile from './pages/Profile'
import { useInitializeUser } from './stores/userStore'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'community',
        element: <Community />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
    ],
  },
])

function App() {
  useInitializeUser()

  return (
    <>
      <LoadingScreen />
      <RouterProvider router={router} />
    </>
  )
}

export default App