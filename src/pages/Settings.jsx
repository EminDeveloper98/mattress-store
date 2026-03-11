import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { settingsAPI } from '../services/api';

const Settings = () => {
  const [settings, setSettings] = useState({
    companyName: 'Магазин матрасов',
    companyAddress: '',
    companyPhone: '',
    companyEmail: '',
    ownerName: '',
    ownerPosition: '',
    ownerPhone: '',
    ownerEmail: '',
    printerName: '',
    receiptHeader: 'ЧЕК ПРОДАЖИ',
    receiptFooter: 'Спасибо за покупку!',
    priceMultiplier2_0_2_1: 1.1,
    priceMultiplier2_1_2_2: 1.2,
    autoPrintReceipts: true,
    requireCustomerInfo: true,
    defaultPaymentMethod: 'cash',
  });

  const [passwordSettings, setPasswordSettings] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [activeTab, setActiveTab] = useState('company');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.get();
      if (response.data) {
        setSettings((prev) => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await settingsAPI.save(settings);
      toast.success('Настройки сохранены');
    } catch (error) {
      toast.error('Ошибка сохранения настроек');
      console.error('Ошибка:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordSettings.oldPassword || !passwordSettings.newPassword) {
      toast.error('Заполните все поля');
      return;
    }

    if (passwordSettings.newPassword !== passwordSettings.confirmPassword) {
      toast.error('Новые пароли не совпадают');
      return;
    }

    if (passwordSettings.newPassword.length < 6) {
      toast.error('Пароль должен содержать минимум 6 символов');
      return;
    }

    try {
      setLoading(true);
      await settingsAPI.changePassword(
        passwordSettings.oldPassword,
        passwordSettings.newPassword
      );
      toast.success('Пароль успешно изменен');
      setPasswordSettings({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Ошибка изменения пароля');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Вы уверены, что хотите сбросить все настройки?')) {
      setSettings({
        companyName: 'Магазин матрасов',
        companyAddress: '',
        companyPhone: '',
        companyEmail: '',
        ownerName: '',
        ownerPosition: '',
        ownerPhone: '',
        ownerEmail: '',
        printerName: '',
        receiptHeader: 'ЧЕК ПРОДАЖИ',
        receiptFooter: 'Спасибо за покупку!',
        priceMultiplier2_0_2_1: 1.1,
        priceMultiplier2_1_2_2: 1.2,
        autoPrintReceipts: true,
        requireCustomerInfo: true,
        defaultPaymentMethod: 'cash',
      });
      toast.success('Настройки сброшены');
    }
  };

  const tabs = [
    { id: 'company', label: 'Компания', icon: '🏢' },
    { id: 'owner', label: 'Личная информация', icon: '👤' },
    { id: 'security', label: 'Безопасность', icon: '🔒' },
    { id: 'pricing', label: 'Ценообразование', icon: '💰' },
    { id: 'printing', label: 'Печать', icon: '🖨️' },
    { id: 'system', label: 'Система', icon: '⚙️' },
  ];

  return (
    <div>
      <div className="mb-3">
        <h1>Настройки системы</h1>
        <p>Конфигурация параметров приложения</p>
      </div>

      {/* Вкладки */}
      <div className="flex gap-2 mb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`btn ${
              activeTab === tab.id ? 'btn-primary' : 'btn-secondary'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span style={{ marginRight: '0.5rem' }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Информация о компании */}
      {activeTab === 'company' && (
        <div className="card">
          <h3>Информация о компании</h3>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Название компании *</label>
              <input
                type="text"
                className="form-input"
                value={settings.companyName}
                onChange={(e) =>
                  setSettings({ ...settings, companyName: e.target.value })
                }
                placeholder="Введите название компании"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Телефон</label>
              <input
                type="tel"
                className="form-input"
                value={settings.companyPhone}
                onChange={(e) =>
                  setSettings({ ...settings, companyPhone: e.target.value })
                }
                placeholder="+994 XX XXX XX XX"
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Адрес</label>
              <textarea
                className="form-input"
                rows="2"
                value={settings.companyAddress}
                onChange={(e) =>
                  setSettings({ ...settings, companyAddress: e.target.value })
                }
                placeholder="Введите адрес компании"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={settings.companyEmail}
                onChange={(e) =>
                  setSettings({ ...settings, companyEmail: e.target.value })
                }
                placeholder="company@example.com"
              />
            </div>
          </div>
        </div>
      )}

      {/* Личная информация */}
      {activeTab === 'owner' && (
        <div className="card">
          <h3>Личная информация</h3>
          <p className="text-muted">
            Эта информация будет отображаться в чеках продаж
          </p>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">ФИО владельца/менеджера</label>
              <input
                type="text"
                className="form-input"
                value={settings.ownerName}
                onChange={(e) =>
                  setSettings({ ...settings, ownerName: e.target.value })
                }
                placeholder="Иванов Иван Иванович"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Должность</label>
              <input
                type="text"
                className="form-input"
                value={settings.ownerPosition}
                onChange={(e) =>
                  setSettings({ ...settings, ownerPosition: e.target.value })
                }
                placeholder="Директор / Менеджер"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Телефон</label>
              <input
                type="tel"
                className="form-input"
                value={settings.ownerPhone}
                onChange={(e) =>
                  setSettings({ ...settings, ownerPhone: e.target.value })
                }
                placeholder="+7 (999) 123-45-67"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={settings.ownerEmail}
                onChange={(e) =>
                  setSettings({ ...settings, ownerEmail: e.target.value })
                }
                placeholder="owner@example.com"
              />
            </div>
          </div>
        </div>
      )}

      {/* Настройки безопасности */}
      {activeTab === 'security' && (
        <div className="card">
          <h3>Безопасность</h3>

          <div className="form-group">
            <label className="form-label">Смена пароля</label>
            <div className="grid grid-2">
              <input
                type="password"
                className="form-input"
                placeholder="Текущий пароль"
                value={passwordSettings.oldPassword}
                onChange={(e) =>
                  setPasswordSettings({
                    ...passwordSettings,
                    oldPassword: e.target.value,
                  })
                }
              />
              <div></div>
            </div>

            <div className="grid grid-2">
              <input
                type="password"
                className="form-input"
                placeholder="Новый пароль (минимум 6 символов)"
                value={passwordSettings.newPassword}
                onChange={(e) =>
                  setPasswordSettings({
                    ...passwordSettings,
                    newPassword: e.target.value,
                  })
                }
              />
              <input
                type="password"
                className="form-input"
                placeholder="Подтвердите новый пароль"
                value={passwordSettings.confirmPassword}
                onChange={(e) =>
                  setPasswordSettings({
                    ...passwordSettings,
                    confirmPassword: e.target.value,
                  })
                }
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={handleChangePassword}
              disabled={loading}
            >
              {loading ? 'Изменение...' : 'Изменить пароль'}
            </button>
          </div>
        </div>
      )}

      {/* Настройки ценообразования */}
      {activeTab === 'pricing' && (
        <div className="card">
          <h3>Правила ценообразования</h3>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Надбавка для длины 2.0-2.1м</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max="2"
                  className="form-input"
                  value={settings.priceMultiplier2_0_2_1}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      priceMultiplier2_0_2_1: parseFloat(e.target.value),
                    })
                  }
                />
                <span style={{ alignSelf: 'center' }}>
                  ({(settings.priceMultiplier2_0_2_1 * 100 - 100).toFixed(0)}%
                  надбавка)
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Надбавка для длины 2.1-2.2м</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max="2"
                  className="form-input"
                  value={settings.priceMultiplier2_1_2_2}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      priceMultiplier2_1_2_2: parseFloat(e.target.value),
                    })
                  }
                />
                <span style={{ alignSelf: 'center' }}>
                  ({(settings.priceMultiplier2_1_2_2 * 100 - 100).toFixed(0)}%
                  надбавка)
                </span>
              </div>
            </div>
          </div>

          <div className="card mt-3" style={{ backgroundColor: '#f8f9ff' }}>
            <h4>Примеры расчета цен</h4>
            <div className="grid grid-3">
              <div style={{ textAlign: 'center' }}>
                <h5>Базовая цена: 100 ₼</h5>
                <p>Длина менее 2.0м</p>
                <p
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#28a745',
                  }}
                >
                  {100} ₼
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <h5>Длина 2.0-2.1м</h5>
                <p>Коэффициент: {settings.priceMultiplier2_0_2_1}</p>
                <p
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#ffc107',
                  }}
                >
                  {(100 * settings.priceMultiplier2_0_2_1).toFixed(2)} ₼
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <h5>Длина 2.1-2.2м</h5>
                <p>Коэффициент: {settings.priceMultiplier2_1_2_2}</p>
                <p
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#dc3545',
                  }}
                >
                  {(100 * settings.priceMultiplier2_1_2_2).toFixed(2)} ₼
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Настройки печати */}
      {activeTab === 'printing' && (
        <div className="card">
          <h3>Настройки печати</h3>

          <div className="form-group">
            <label className="form-label">Принтер по умолчанию</label>
            <select
              className="form-input"
              value={settings.printerName}
              onChange={(e) =>
                setSettings({ ...settings, printerName: e.target.value })
              }
            >
              <option value="">Автоматический выбор</option>
              <option value="printer1">Принтер 1</option>
              <option value="printer2">Принтер 2</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Заголовок чека</label>
            <input
              type="text"
              className="form-input"
              value={settings.receiptHeader}
              onChange={(e) =>
                setSettings({ ...settings, receiptHeader: e.target.value })
              }
              placeholder="ЧЕК ПРОДАЖИ"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Подпись чека</label>
            <input
              type="text"
              className="form-input"
              value={settings.receiptFooter}
              onChange={(e) =>
                setSettings({ ...settings, receiptFooter: e.target.value })
              }
              placeholder="Спасибо за покупку!"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                checked={settings.autoPrintReceipts}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    autoPrintReceipts: e.target.checked,
                  })
                }
                style={{ marginRight: '0.5rem' }}
              />
              Автоматическая печать чеков
            </label>
          </div>

          <div className="card mt-3" style={{ backgroundColor: '#fff3cd' }}>
            <h4>Информация о печати</h4>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li>Чеки печатаются на бумаге A4</li>
              <li>Создается 2 экземпляра чека</li>
              <li>Поддерживается печать на любом принтере</li>
              <li>Можно настроить автоматическую печать</li>
            </ul>
          </div>
        </div>
      )}

      {/* Системные настройки */}
      {activeTab === 'system' && (
        <div className="card">
          <h3>Системные настройки</h3>

          <div className="form-group">
            <label className="form-label">Способ оплаты по умолчанию</label>
            <select
              className="form-input"
              value={settings.defaultPaymentMethod}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  defaultPaymentMethod: e.target.value,
                })
              }
            >
              <option value="cash">Наличные</option>
              <option value="card">Банковская карта</option>
              <option value="transfer">Перевод</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                checked={settings.requireCustomerInfo}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    requireCustomerInfo: e.target.checked,
                  })
                }
                style={{ marginRight: '0.5rem' }}
              />
              Обязательно заполнение данных клиента
            </label>
          </div>

          <div className="card mt-3" style={{ backgroundColor: '#f8f9ff' }}>
            <h4>Информация о системе</h4>
            <div className="grid grid-2">
              <div>
                <p>
                  <strong>Версия:</strong> 1.0.0
                </p>
                <p>
                  <strong>Платформа:</strong> Electron + React
                </p>
                <p>
                  <strong>База данных:</strong> SQLite
                </p>
              </div>
              <div>
                <p>
                  <strong>Backend:</strong> Node.js + Express
                </p>
                <p>
                  <strong>Frontend:</strong> Vite + React
                </p>
                <p>
                  <strong>Статус:</strong> Активен
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Кнопки управления */}
      <div className="flex gap-2 mt-3">
        <button className="btn btn-success" onClick={handleSave}>
          💾 Сохранить настройки
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          🔄 Сбросить настройки
        </button>
      </div>

      {/* Предупреждение */}
      <div
        className="card mt-3"
        style={{ backgroundColor: '#f8d7da', border: '1px solid #f5c6cb' }}
      >
        <h4 style={{ color: '#721c24' }}>Важно!</h4>
        <ul style={{ color: '#721c24', paddingLeft: '1.5rem' }}>
          <li>Изменения настроек вступают в силу после сохранения</li>
          <li>Рекомендуется сделать резервную копию настроек</li>
          <li>Некоторые изменения могут потребовать перезапуска приложения</li>
        </ul>
      </div>
    </div>
  );
};

export default Settings;
