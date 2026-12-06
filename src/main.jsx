import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import AdDetail from './pages/AdDetail.jsx';
import { EditAd, NewAd } from './pages/AdEditor.jsx';
import AdList from './pages/AdList.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Chat from './pages/Chat.jsx';
import Home from './pages/Home.jsx';
import Profile from './pages/Profile.jsx';
import { Favorites, MyAds } from './pages/SavedAds.jsx';
import AdminAds from './pages/admin/AdminAds.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminReports from './pages/admin/AdminReports.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="ads" element={<AdList />} />
              <Route path="ads/:id" element={<AdDetail />} />
              <Route path="login" element={<AuthPage key="login" />} />
              <Route path="register" element={<AuthPage key="register" registering />} />
              <Route element={<ProtectedRoute />}>
                <Route path="profile" element={<Profile />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="my-ads" element={<MyAds />} />
                <Route path="chat/:id?" element={<Chat />} />
                <Route path="post-ad" element={<NewAd />} />
                <Route path="ads/:id/edit" element={<EditAd />} />
                <Route element={<AdminRoute />}>
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="ads" element={<AdminAds />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="reports" element={<AdminReports />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={(
                <section className="space-y-4">
                  <h1 className="page-heading">Page not found</h1>
                  <Link className="text-link" to="/">Back to QuickSell</Link>
                </section>
              )} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
