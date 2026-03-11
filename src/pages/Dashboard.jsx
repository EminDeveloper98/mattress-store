import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, saleAPI } from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    activeOrders: 0,
    todaySales: 0,
    todayRevenue: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];

      const [ordersResponse, salesResponse] = await Promise.all([
        orderAPI.getActive(),
        saleAPI.getByDate(today),
      ]);

      const activeOrders = ordersResponse.data.filter(
        (order) => order.status === 'active'
      ).length;
      const pendingOrders = ordersResponse.data.filter(
        (order) => order.status === 'pending'
      ).length;
      const todaySales = salesResponse.data.length;
      const todayRevenue = salesResponse.data.reduce(
        (sum, sale) => sum + sale.totalAmount,
        0
      );

      setStats({
        activeOrders,
        todaySales,
        todayRevenue,
        pendingOrders,
      });
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      toast.error('Ошибка загрузки данных дашборда');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Новая продажа',
      description: 'Начать новую продажу',
      icon: '🛒',
      action: () => navigate('/sales'),
      color: '#28a745',
    },
    {
      title: 'Управление заказами',
      description: 'Просмотр и управление заказами',
      icon: '📋',
      action: () => navigate('/orders'),
      color: '#007bff',
    },
    {
      title: 'Админ-панель',
      description: 'Управление матрасами и фирмами',
      icon: '⚙️',
      action: () => navigate('/admin'),
      color: '#6f42c1',
    },
    {
      title: 'Z-отчет',
      description: 'Создать отчет за день',
      icon: '📊',
      action: () => navigate('/reports'),
      color: '#fd7e14',
    },
  ];

  if (loading) {
    return (
      <div className="text-center">
        <h2>Загрузка дашборда...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="content-header">
        <h2>Панель управления</h2>
      </div>

      {/* Статистика */}
      <div className="grid grid-4 mb-2">
        <div className="card">
          <div className="card-header">
            <h3>Активные заказы</h3>
          </div>
          <div className="price-display">{stats.activeOrders}</div>
          <p className="text-muted">Заказы в работе</p>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Продажи сегодня</h3>
          </div>
          <div className="price-display">{stats.todaySales}</div>
          <p className="text-muted">Количество продаж</p>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Выручка сегодня</h3>
          </div>
          <div className="price-display">
            {stats.todayRevenue.toLocaleString('ru-RU')} ₽
          </div>
          <p className="text-muted">Сумма продаж</p>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Ожидающие заказы</h3>
          </div>
          <div className="price-display">{stats.pendingOrders}</div>
          <p className="text-muted">Требуют внимания</p>
        </div>
      </div>

      {/* Быстрые действия */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Быстрые действия</h3>
          </div>
          <div className="flex gap-1">
            <button
              className="btn btn-primary btn-small"
              onClick={() => navigate('/sales')}
            >
              Новая продажа
            </button>
            <button
              className="btn btn-secondary btn-small"
              onClick={() => navigate('/orders')}
            >
              Управление заказами
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Отчеты</h3>
          </div>
          <div className="flex gap-1">
            <button
              className="btn btn-success btn-small"
              onClick={() => navigate('/reports')}
            >
              Z-отчет
            </button>
            <button
              className="btn btn-secondary btn-small"
              onClick={() => navigate('/admin')}
            >
              Админ-панель
            </button>
          </div>
        </div>
      </div>

      {/* Информация о системе */}
      <div className="card">
        <div className="card-header">
          <h3>Информация о системе</h3>
        </div>
        <div className="grid grid-2">
          <div>
            <h4>Функции системы:</h4>
            <ul>
              <li>Управление ассортиментом матрасов</li>
              <li>Система заказов с задатками</li>
              <li>Автоматический расчет цен по размерам</li>
              <li>Печать чеков на A4</li>
              <li>Z-отчеты для учета</li>
              <li>Админ-панель для настройки</li>
            </ul>
          </div>
          <div>
            <h4>Правила ценообразования:</h4>
            <ul>
              <li>Длина 2.0-2.1м: +10% к базовой цене</li>
              <li>Длина 2.1-2.2м: +20% к базовой цене</li>
              <li>Длина менее 2.0м: базовая цена</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
