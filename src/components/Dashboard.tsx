import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, Shield } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [userInfo, setUserInfo] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Token kontrolü
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Kullanıcı bilgilerini al (örnek)
    setUserInfo({
      email: 'kullanici@example.com',
      name: 'Kullanıcı Adı'
    });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!userInfo) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo">
            <Shield size={32} />
            <h1>AI Uygulaması</h1>
          </div>
          <div className="user-menu">
            <div className="user-info">
              <User size={20} />
              <span>{userInfo.name}</span>
            </div>
            <button onClick={handleLogout} className="logout-button">
              <LogOut size={20} />
              Çıkış Yap
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="welcome-section">
          <h2>Hoş Geldiniz, {userInfo.name}!</h2>
          <p>AI uygulamanıza başarıyla giriş yaptınız.</p>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Profil Bilgileri</h3>
            <p><strong>E-posta:</strong> {userInfo.email}</p>
            <p><strong>Ad:</strong> {userInfo.name}</p>
          </div>

          <div className="dashboard-card">
            <h3>Son Aktiviteler</h3>
            <ul>
              <li>Giriş yapıldı - {new Date().toLocaleString('tr-TR')}</li>
              <li>Profil güncellendi - 2 saat önce</li>
              <li>Yeni özellik eklendi - 1 gün önce</li>
            </ul>
          </div>

          <div className="dashboard-card">
            <h3>Hızlı İşlemler</h3>
            <div className="quick-actions">
              <button className="action-button">Profil Düzenle</button>
              <button className="action-button">Ayarlar</button>
              <button className="action-button">Yardım</button>
            </div>
          </div>

          <div className="dashboard-card">
            <h3>İstatistikler</h3>
            <div className="stats">
              <div className="stat-item">
                <span className="stat-number">12</span>
                <span className="stat-label">Toplam İşlem</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">5</span>
                <span className="stat-label">Bu Hafta</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
