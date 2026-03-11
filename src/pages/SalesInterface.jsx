import React, { useState, useEffect } from 'react';
import { mattressAPI, orderAPI, calculatePriceBySize } from '../services/api';
import toast from 'react-hot-toast';

const SalesInterface = () => {
  const [mattresses, setMattresses] = useState([]);
  const [filteredMattresses, setFilteredMattresses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMattress, setSelectedMattress] = useState(null);
  const [orderDetails, setOrderDetails] = useState({
    customer_name: '',
    customer_phone: '',
    customer_address: '',
    quantity: 1,
    custom_length: '',
    deposit_amount: 0,
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMattresses();
  }, []);

  useEffect(() => {
    filterMattresses();
  }, [mattresses, searchQuery]);

  const loadMattresses = async () => {
    try {
      setLoading(true);
      const response = await mattressAPI.getAll();
      setMattresses(response.data);
    } catch (error) {
      console.error('Ошибка загрузки матрасов:', error);
      toast.error('Ошибка загрузки матрасов');
    } finally {
      setLoading(false);
    }
  };

  const filterMattresses = () => {
    if (!searchQuery.trim()) {
      setFilteredMattresses(mattresses);
      return;
    }

    const filtered = mattresses.filter(
      (mattress) =>
        mattress.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mattress.brand_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredMattresses(filtered);
  };

  const handleMattressSelect = (mattress) => {
    setSelectedMattress(mattress);
    setOrderDetails((prev) => ({
      ...prev,
      custom_length: mattress.length || '',
    }));
  };

  const calculateFinalPrice = () => {
    if (!selectedMattress) return 0;

    const length =
      parseFloat(orderDetails.custom_length) || selectedMattress.length || 0;
    const basePrice = selectedMattress.base_price;
    const finalPrice = calculatePriceBySize(basePrice, length);

    return finalPrice * orderDetails.quantity;
  };

  const calculateDeposit = () => {
    const totalPrice = calculateFinalPrice();
    const deposit = parseFloat(orderDetails.deposit_amount) || 0;
    return Math.min(deposit, totalPrice);
  };

  const calculateRemaining = () => {
    return calculateFinalPrice() - calculateDeposit();
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!selectedMattress) {
      toast.error('Выберите матрас');
      return;
    }

    if (!orderDetails.customer_name.trim()) {
      toast.error('Введите имя клиента');
      return;
    }

    if (!orderDetails.customer_phone.trim()) {
      toast.error('Введите телефон клиента');
      return;
    }

    try {
      setLoading(true);

      const length =
        parseFloat(orderDetails.custom_length) || selectedMattress.length || 0;
      const finalPrice = calculatePriceBySize(
        selectedMattress.base_price,
        length
      );

      const orderData = {
        customer_name: orderDetails.customer_name,
        customer_phone: orderDetails.customer_phone,
        customer_address: orderDetails.customer_address,
        mattress_id: selectedMattress.id,
        quantity: orderDetails.quantity,
        unit_price: finalPrice,
        deposit_amount: calculateDeposit(),
        notes: orderDetails.notes,
      };

      const response = await orderAPI.create(orderData);

      toast.success('Заказ создан успешно!');

      // Сброс формы
      setSelectedMattress(null);
      setOrderDetails({
        customer_name: '',
        customer_phone: '',
        customer_address: '',
        quantity: 1,
        custom_length: '',
        deposit_amount: 0,
        notes: '',
      });
      setSearchQuery('');
    } catch (error) {
      console.error('Ошибка создания заказа:', error);
      toast.error('Ошибка создания заказа');
    } finally {
      setLoading(false);
    }
  };

  if (loading && mattresses.length === 0) {
    return (
      <div className="text-center">
        <h2>Загрузка каталога матрасов...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <h1>Интерфейс продаж</h1>
        <p>Поиск матрасов и создание заказов</p>
      </div>

      <div className="grid grid-2" style={{ gap: '2rem' }}>
        {/* Левая панель - поиск и каталог */}
        <div>
          <div className="card">
            <h3>Поиск матрасов</h3>

            <div className="form-group">
              <label className="form-label">Поиск по названию или фирме</label>
              <input
                type="text"
                className="form-input"
                placeholder="Введите название матраса или фирмы..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="mt-3">
              <h4>Каталог матрасов ({filteredMattresses.length})</h4>
              <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                {filteredMattresses.map((mattress) => (
                  <div
                    key={mattress.id}
                    className={`card mb-2 ${
                      selectedMattress?.id === mattress.id ? 'selected' : ''
                    }`}
                    style={{
                      cursor: 'pointer',
                      border:
                        selectedMattress?.id === mattress.id
                          ? '2px solid #667eea'
                          : '1px solid #e0e0e0',
                      backgroundColor:
                        selectedMattress?.id === mattress.id
                          ? '#f8f9ff'
                          : 'white',
                    }}
                    onClick={() => handleMattressSelect(mattress)}
                  >
                    <div className="flex flex-between flex-center">
                      <div>
                        <h4 style={{ margin: 0, color: '#333' }}>
                          {mattress.name}
                        </h4>
                        <p style={{ margin: '0.25rem 0', color: '#666' }}>
                          {mattress.brand_name &&
                            `Фирма: ${mattress.brand_name}`}
                        </p>
                        <p
                          style={{
                            margin: 0,
                            color: '#28a745',
                            fontWeight: 'bold',
                          }}
                        >
                          Базовая цена: {mattress.base_price} ₼
                        </p>
                        {mattress.length && (
                          <p style={{ margin: '0.25rem 0', color: '#666' }}>
                            Стандартная длина: {mattress.length}м
                          </p>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>
                          Склад: {mattress.stock_quantity}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Правая панель - форма заказа */}
        <div>
          {selectedMattress ? (
            <div className="card">
              <h3>Создание заказа</h3>

              <form onSubmit={handleSubmitOrder}>
                {/* Информация о выбранном матрасе */}
                <div
                  className="card mb-3"
                  style={{ backgroundColor: '#f8f9ff' }}
                >
                  <h4>Выбранный матрас</h4>
                  <p>
                    <strong>{selectedMattress.name}</strong>
                  </p>
                  <p>Фирма: {selectedMattress.brand_name || 'Не указана'}</p>
                  <p>Базовая цена: {selectedMattress.base_price} ₼</p>
                  {selectedMattress.description && (
                    <p style={{ fontSize: '0.9rem', color: '#666' }}>
                      {selectedMattress.description}
                    </p>
                  )}
                </div>

                {/* Данные клиента */}
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Имя клиента *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={orderDetails.customer_name}
                      onChange={(e) =>
                        setOrderDetails({
                          ...orderDetails,
                          customer_name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Телефон *</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={orderDetails.customer_phone}
                      onChange={(e) =>
                        setOrderDetails({
                          ...orderDetails,
                          customer_phone: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Адрес доставки</label>
                  <textarea
                    className="form-input"
                    rows="2"
                    value={orderDetails.customer_address}
                    onChange={(e) =>
                      setOrderDetails({
                        ...orderDetails,
                        customer_address: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Параметры заказа */}
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Количество</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input"
                      value={orderDetails.quantity}
                      onChange={(e) =>
                        setOrderDetails({
                          ...orderDetails,
                          quantity: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Длина (м)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={orderDetails.custom_length}
                      onChange={(e) =>
                        setOrderDetails({
                          ...orderDetails,
                          custom_length: e.target.value,
                        })
                      }
                      placeholder={
                        selectedMattress.length
                          ? `Стандарт: ${selectedMattress.length}м`
                          : ''
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Сумма задатка (₼)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={orderDetails.deposit_amount}
                    onChange={(e) =>
                      setOrderDetails({
                        ...orderDetails,
                        deposit_amount: parseFloat(e.target.value) || 0,
                      })
                    }
                    max={calculateFinalPrice()}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Примечания</label>
                  <textarea
                    className="form-input"
                    rows="2"
                    value={orderDetails.notes}
                    onChange={(e) =>
                      setOrderDetails({
                        ...orderDetails,
                        notes: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Расчет стоимости */}
                <div className="order-summary">
                  <h3>Расчет заказа</h3>

                  <div className="summary-row">
                    <span>Базовая цена:</span>
                    <span>{selectedMattress.base_price} ₼</span>
                  </div>

                  {orderDetails.custom_length && (
                    <div className="summary-row">
                      <span>Длина {orderDetails.custom_length}м:</span>
                      <span>
                        {(() => {
                          const length = parseFloat(orderDetails.custom_length);
                          const basePrice = selectedMattress.base_price;
                          const finalPrice = calculatePriceBySize(
                            basePrice,
                            length
                          );
                          const multiplier = finalPrice / basePrice;
                          return `${(multiplier * 100 - 100).toFixed(
                            0
                          )}% надбавка`;
                        })()}
                      </span>
                    </div>
                  )}

                  <div className="summary-row">
                    <span>Цена за единицу:</span>
                    <span>
                      {(() => {
                        const length =
                          parseFloat(orderDetails.custom_length) ||
                          selectedMattress.length ||
                          0;
                        return calculatePriceBySize(
                          selectedMattress.base_price,
                          length
                        ).toFixed(2);
                      })()}{' '}
                      ₼
                    </span>
                  </div>

                  <div className="summary-row">
                    <span>Количество:</span>
                    <span>{orderDetails.quantity}</span>
                  </div>

                  <div className="summary-row">
                    <span>Задаток:</span>
                    <span>{calculateDeposit().toFixed(2)} ₼</span>
                  </div>

                  <div className="summary-row summary-total">
                    <span>Общая стоимость:</span>
                    <span>{calculateFinalPrice().toFixed(2)} ₼</span>
                  </div>

                  <div className="summary-row summary-total">
                    <span>К доплате:</span>
                    <span>{calculateRemaining().toFixed(2)} ₼</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={loading}
                  >
                    {loading ? 'Создание...' : 'Создать заказ'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedMattress(null)}
                  >
                    Отменить выбор
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="card">
              <div className="text-center">
                <h3>Выберите матрас</h3>
                <p>Выберите матрас из каталога для создания заказа</p>
                <div style={{ fontSize: '4rem', color: '#ccc' }}>🛏️</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesInterface;



