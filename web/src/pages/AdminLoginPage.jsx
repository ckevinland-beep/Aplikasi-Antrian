import { useNavigate } from 'react-router-dom';

import Layout from '../components/Layout.jsx';
import AdminLogin from '../components/AdminLogin.jsx';

export default function AdminLoginPage({ onLogin, onLogout }) {
  const navigasi = useNavigate();

  async function handleLogin(email, password) {
    const user = await onLogin(email, password);

    if (user?.role !== 'ADMIN') {
      onLogout();
      throw new Error(
        'Akun ini tidak memiliki hak akses sebagai ADMIN.'
      );
    }

    navigasi('/admin/dashboard', { replace: true });
  }

  return (
    <Layout
      judul="Masuk sebagai Petugas"
      catatan="Minggu 13: autentikasi petugas menggunakan verifikasi kredensial dan JSON Web Token (JWT)."
    >
      <AdminLogin onLogin={handleLogin} />
    </Layout>
  );
}
