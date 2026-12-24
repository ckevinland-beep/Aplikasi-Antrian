import { useEffect, useRef } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { useQueue } from './useQueue.js';
import { useAuth } from './useAuth.js';

import HomePage from './pages/HomePage.jsx';
import TakeQueuePage from './pages/TakeQueuePage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  useFokusSetelahBerpindah();

  const navigasi = useNavigate();

  const {
    sesi,
    user,
    token,
    sudahLogin,
    login,
    logout,
  } = useAuth();

  function handleLogout() {
    logout();
    navigasi('/admin/login', { replace: true });
  }

  function handleSesiTidakValid() {
    logout();
    navigasi('/admin/login', { replace: true });
  }

  const {
    status,
    antrean,
    galat,
    nomorSaya,
    pesan,
    sibuk,
    muatUlang,
    ambilNomor,
    panggilBerikutnya,
    selesaikan,
  } = useQueue(handleSesiTidakValid);

  const adminBerwenang =
    sudahLogin && user?.role === 'ADMIN';

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            status={status}
            galat={galat}
            antrean={antrean}
            nomorSaya={nomorSaya}
            onMuatUlang={muatUlang}
          />
        }
      />

      <Route
        path="/queue"
        element={
          <TakeQueuePage
            status={status}
            galat={galat}
            antrean={antrean}
            nomorSaya={nomorSaya}
            pesan={pesan}
            sibuk={sibuk}
            onAmbil={ambilNomor}
            onMuatUlang={muatUlang}
          />
        }
      />

      <Route
        path="/admin/login"
        element={
          adminBerwenang
            ? <Navigate to="/admin/dashboard" replace />
            : <AdminLoginPage
                onLogin={login}
                onLogout={logout}
              />
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          adminBerwenang ? (
            <AdminDashboardPage
              status={status}
              galat={galat}
              antrean={antrean}
              pesan={pesan}
              sibuk={sibuk}
              onPanggil={() => panggilBerikutnya(token)}
              onSelesaikan={(id) => selesaikan(id, token)}
              onMuatUlang={muatUlang}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}

function useFokusSetelahBerpindah() {
  const lokasi = useLocation();
  const alamatSebelumnya = useRef(lokasi.pathname);

  useEffect(() => {
    if (alamatSebelumnya.current === lokasi.pathname) {
      return;
    }

    alamatSebelumnya.current = lokasi.pathname;

    document.getElementById('konten-utama')?.focus();
  }, [lokasi.pathname]);
}
