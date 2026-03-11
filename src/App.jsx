import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import LoginModal from './components/LoginModal';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import SalesInterface from './pages/SalesInterface';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { checkBackendConnection } from './services/api';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await checkBackendConnection();

        // Проверяем аутентификацию
        const savedAuth = localStorage.getItem('mercury_auth');
        if (savedAuth) {
          try {
            const authData = JSON.parse(savedAuth);
            const now = new Date().getTime();
            if (now - authData.timestamp < 8 * 60 * 60 * 1000) {
              setIsAuthenticated(true);
            } else {
              localStorage.removeItem('mercury_auth');
              // Показываем окно входа при истечении сессии
              setShowLoginModal(true);
            }
          } catch (error) {
            localStorage.removeItem('mercury_auth');
            setShowLoginModal(true);
          }
        } else {
          // Показываем окно входа при первом запуске
          setShowLoginModal(true);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Ошибка подключения к серверу:', error);
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  useEffect(() => {
    // Проверяем, нужна ли аутентификация для текущей страницы
    const protectedRoutes = ['/reports'];
    const needsAuth = protectedRoutes.includes(location.pathname);

    if (needsAuth && !isAuthenticated && !isLoading) {
      setShowLoginModal(true);
    }
  }, [location.pathname, isAuthenticated, isLoading]);

  const handleLogin = (success) => {
    if (success) {
      setIsAuthenticated(true);
      localStorage.setItem(
        'mercury_auth',
        JSON.stringify({
          timestamp: new Date().getTime(),
        })
      );
      setShowLoginModal(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('mercury_auth');
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="app">
        <div className="header">
          <h1>Система продажи матрасов</h1>
        </div>
        <div
          className="main-content"
          style={{ justifyContent: 'center', alignItems: 'center' }}
        >
          <div className="text-center">
            <h2>Загрузка приложения...</h2>
            <p>Подключение к серверу...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Заказы и продажи матрасов</h1>
        <div className="header-info">
          Версия 1.0 | {new Date().toLocaleDateString('ru-RU')}
          {isAuthenticated && (
            <button
              className="btn btn-small"
              onClick={handleLogout}
              style={{
                marginLeft: '16px',
                background: 'rgba(255,255,255,0.1)',
              }}
            >
              Выйти
            </button>
          )}
        </div>
      </header>

      <div className="main-content">
        <Sidebar currentPath={location.pathname} />

        <div className="content-area">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/sales" element={<SalesInterface />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onLogin={handleLogin}
        title={
          location.pathname === '/reports'
            ? 'Вход в систему - Отчеты'
            : 'Вход в систему'
        }
      />

      <Toaster position="top-right" />
    </div>
  );
}

export default App;
