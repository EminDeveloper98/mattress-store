import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { settingsAPI } from '../services/api';

const LoginModal = ({ onLogin, isOpen, title = 'Вход в систему' }) => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('admin123');

  useEffect(() => {
    if (isOpen) {
      // Загружаем текущий пароль из настроек
      settingsAPI
        .get()
        .then((response) => {
          if (response.data.admin_password) {
            setCurrentPassword(response.data.admin_password);
          }
        })
        .catch((error) => {
          console.error('Ошибка загрузки пароля:', error);
          // Используем пароль по умолчанию
        });
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      toast.error('Введите пароль');
      return;
    }

    setIsLoading(true);

    // Проверка пароля
    if (password === currentPassword) {
      onLogin(true);
      toast.success('Вход выполнен успешно');
      setPassword('');
    } else {
      toast.error('Неверный пароль');
      setPassword('');
    }
    setIsLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="login-modal-overlay">
      <div className="login-modal">
        <div className="login-modal-header">
          <h2>{title}</h2>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Пароль:</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              autoFocus
              disabled={isLoading}
            />
          </div>
          <div className="login-buttons">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Проверка...' : 'Войти'}
            </button>
          </div>
        </form>
        <div className="login-hint">
          <small>Подсказка: пароль по умолчанию - admin123</small>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
