import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import DocumentWorkspace from './pages/DocumentWorkspace';
import Assistant from './pages/Assistant';
import Analysis from './pages/Analysis';
import Search from './pages/Search';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: 'documents', element: <Documents /> },
      { path: 'documents/:id', element: <DocumentWorkspace /> },
      { path: 'assistant', element: <Assistant /> },
      { path: 'analysis', element: <Analysis /> },
      { path: 'search', element: <Search /> },
      { path: '*', element: <Dashboard /> },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <RouterProvider router={router} />
      </AppProvider>
    </AuthProvider>
  );
}
