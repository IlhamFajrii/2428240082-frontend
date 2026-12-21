import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import Home from '@/pages/Home'
import Detail from '@/pages/Detail'
import PolisForm from '@/pages/PolisForm'
import PelangganForm from '@/pages/PelangganForm'
import Pelanggan from '@/pages/Pelanggan'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import NotFound from '@/pages/NotFound'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/polis/:id', element: <Detail /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/polis/baru', element: <PolisForm /> },
          { path: '/polis/:id/edit', element: <PolisForm key="edit" /> },
          { path: '/pelanggan', element: <Pelanggan /> },
          { path: '/pelanggan/baru', element: <PelangganForm /> },
          { path: '/pelanggan/:id/edit', element: <PelangganForm key="edit" /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
