import React, { useState, useEffect } from 'react';
import { orderAPI, saleAPI, settingsAPI } from '../services/api';
import { printReceipt } from '../components/ReceiptGenerator';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    loadOrders();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.get();
      setSettings(response.data);
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
    }
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error);
      toast.error('Ошибка загрузки заказов');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalPayment = async (orderId, paymentAmount) => {
    try {
      setLoading(true);

      // Создаем продажу
      const order = orders.find((o) => o.id === orderId);
      await saleAPI.create({
        order_id: orderId,
        mattress_id: order.mattress_id,
        quantity: order.quantity,
        unit_price: order.unit_price,
        payment_method: 'cash',
      });

      // Обновляем статус заказа
      await orderAPI.complete(orderId);

      // Печатаем чек
      try {
        const settings = {
          companyName: 'Магазин матрасов',
          companyAddress: '',
          companyPhone: '',
          companyEmail: '',
          receiptHeader: 'ЧЕК ПРОДАЖИ',
          receiptFooter: 'Спасибо за покупку!',
        };
        await printReceipt(order, settings);
        toast.success('Заказ завершен, оплачен и чек напечатан!');
      } catch (printError) {
        console.error('Ошибка печати чека:', printError);
        toast.success('Заказ завершен и оплачен! (Ошибка печати чека)');
      }

      setShowPaymentForm(false);
      setSelectedOrder(null);
      loadOrders();
    } catch (error) {
      console.error('Ошибка завершения заказа:', error);
      toast.error('Ошибка завершения заказа');
    } finally {
      setLoading(false);
    }
  };

  const openPaymentForm = (order) => {
    setSelectedOrder(order);
    setPaymentAmount(order.remaining_amount);
    setShowPaymentForm(true);
  };

  if (loading && orders.length === 0) {
    return (
      <div className="text-center">
        <h2>Загрузка заказов...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <h1>Управление заказами</h1>
        <p>Просмотр и управление заказами клиентов</p>
      </div>

      {/* Таблица заказов */}
      <div className="card">
        <h3>Список заказов ({orders.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Клиент</th>
                <th>Телефон</th>
                <th>Матрас</th>
                <th>Количество</th>
                <th>Цена за шт.</th>
                <th>Общая стоимость</th>
                <th>Задаток</th>
                <th>К доплате</th>
                <th>Дата заказа</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>#{order.id}</strong>
                  </td>
                  <td>
                    <div>
                      <strong>{order.customer_name}</strong>
                      {order.customer_address && (
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>
                          {order.customer_address}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>{order.customer_phone}</td>
                  <td>
                    <div>
                      <strong>{order.mattress_name}</strong>
                      {order.brand_name && (
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>
                          {order.brand_name}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>{order.quantity}</td>
                  <td>{order.unit_price} ₼</td>
                  <td>
                    <strong>{order.total_price} ₼</strong>
                  </td>
                  <td>{order.deposit_amount} ₼</td>
                  <td>
                    <strong
                      style={{
                        color:
                          order.remaining_amount > 0 ? '#dc3545' : '#28a745',
                      }}
                    >
                      {order.remaining_amount} ₼
                    </strong>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.9rem' }}>
                      {new Date(order.order_date).toLocaleDateString('ru-RU')}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#666' }}>
                      {new Date(order.order_date).toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td>
                    <div
                      className="flex gap-2"
                      style={{ flexDirection: 'column' }}
                    >
                      {order.remaining_amount > 0 && (
                        <button
                          className="btn btn-success"
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: '0.8rem',
                          }}
                          onClick={() => openPaymentForm(order)}
                        >
                          Доплата
                        </button>
                      )}

                      {/* Кнопка печати чека */}
                      <button
                        className="btn btn-secondary"
                        style={{
                          padding: '0.25rem 0.5rem',
                          fontSize: '0.8rem',
                        }}
                        onClick={async () => {
                          try {
                            const settings = {
                              companyName: 'Магазин матрасов',
                              companyAddress: '',
                              companyPhone: '',
                              companyEmail: '',
                              receiptHeader: 'ЧЕК ЗАКАЗА',
                              receiptFooter: 'Спасибо за заказ!',
                            };
                            await printReceipt(order, settings);
                            toast.success('Чек отправлен на печать');
                          } catch (error) {
                            console.error('Ошибка печати чека:', error);
                            toast.error('Ошибка печати чека');
                          }
                        }}
                      >
                        🖨️ Чек
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Модальное окно доплаты */}
      {showPaymentForm && selectedOrder && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div className="card" style={{ width: '500px', maxWidth: '90vw' }}>
            <h3>Доплата по заказу #{selectedOrder.id}</h3>

            <div className="mb-3">
              <p>
                <strong>Клиент:</strong> {selectedOrder.customer_name}
              </p>
              <p>
                <strong>Матрас:</strong> {selectedOrder.mattress_name}
              </p>
              <p>
                <strong>Общая стоимость:</strong> {selectedOrder.total_price} ₼
              </p>
              <p>
                <strong>Уже оплачено:</strong> {selectedOrder.deposit_amount} ₼
              </p>
              <p>
                <strong>К доплате:</strong> {selectedOrder.remaining_amount} ₼
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Сумма доплаты (₼)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={paymentAmount}
                onChange={(e) =>
                  setPaymentAmount(parseFloat(e.target.value) || 0)
                }
                max={selectedOrder.remaining_amount}
              />
            </div>

            <div className="flex gap-2">
              <button
                className="btn btn-success"
                onClick={() =>
                  handleFinalPayment(selectedOrder.id, paymentAmount)
                }
                disabled={loading || paymentAmount <= 0}
              >
                {loading ? 'Обработка...' : 'Подтвердить доплату'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowPaymentForm(false);
                  setSelectedOrder(null);
                }}
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
