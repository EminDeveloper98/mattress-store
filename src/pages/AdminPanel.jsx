import React, { useState, useEffect } from 'react';
import { mattressAPI, brandAPI } from '../services/api';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('mattresses');
  const [mattresses, setMattresses] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Формы данных
  const [mattressForm, setMattressForm] = useState({
    name: '',
    brand_id: '',
    base_price: '',
    width: '',
    length: '',
    height: '',
    description: '',
    stock_quantity: 0,
  });

  const [brandForm, setBrandForm] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [mattressesResponse, brandsResponse] = await Promise.all([
        mattressAPI.getAll(),
        brandAPI.getAll(),
      ]);

      setMattresses(mattressesResponse.data);
      setBrands(brandsResponse.data);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const handleMattressSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...mattressForm,
        base_price: parseFloat(mattressForm.base_price),
        width: parseFloat(mattressForm.width),
        length: parseFloat(mattressForm.length),
        height: parseFloat(mattressForm.height),
        stock_quantity: parseInt(mattressForm.stock_quantity),
      };

      if (editingItem) {
        await mattressAPI.update(editingItem.id, data);
        toast.success('Матрас обновлен');
      } else {
        await mattressAPI.create(data);
        toast.success('Матрас добавлен');
      }

      setShowForm(false);
      setEditingItem(null);
      resetMattressForm();
      loadData();
    } catch (error) {
      console.error('Ошибка сохранения матраса:', error);
      toast.error('Ошибка сохранения матраса');
    }
  };

  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await brandAPI.update(editingItem.id, brandForm);
        toast.success('Фирма обновлена');
      } else {
        await brandAPI.create(brandForm);
        toast.success('Фирма добавлена');
      }

      setShowForm(false);
      setEditingItem(null);
      resetBrandForm();
      loadData();
    } catch (error) {
      console.error('Ошибка сохранения фирмы:', error);
      toast.error('Ошибка сохранения фирмы');
    }
  };

  const handleEdit = (item, type) => {
    setEditingItem(item);
    setActiveTab(type);
    setShowForm(true);

    if (type === 'mattresses') {
      setMattressForm({
        name: item.name,
        brand_id: item.brand_id || '',
        base_price: item.base_price,
        width: item.width || '',
        length: item.length || '',
        height: item.height || '',
        description: item.description || '',
        stock_quantity: item.stock_quantity || 0,
      });
    } else {
      setBrandForm({
        name: item.name,
        description: item.description || '',
      });
    }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот элемент?')) {
      return;
    }

    try {
      if (type === 'mattresses') {
        await mattressAPI.delete(id);
        toast.success('Матрас удален');
      } else {
        await brandAPI.delete(id);
        toast.success('Фирма удалена');
      }

      loadData();
    } catch (error) {
      console.error('Ошибка удаления:', error);
      toast.error('Ошибка удаления');
    }
  };

  const resetMattressForm = () => {
    setMattressForm({
      name: '',
      brand_id: '',
      base_price: '',
      width: '',
      length: '',
      height: '',
      description: '',
      stock_quantity: 0,
    });
  };

  const resetBrandForm = () => {
    setBrandForm({
      name: '',
      description: '',
    });
  };

  const openForm = (type) => {
    setActiveTab(type);
    setShowForm(true);
    setEditingItem(null);

    if (type === 'mattresses') {
      resetMattressForm();
    } else {
      resetBrandForm();
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingItem(null);
    resetMattressForm();
    resetBrandForm();
  };

  if (loading) {
    return (
      <div className="text-center">
        <h2>Загрузка админ-панели...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <h1>Админ-панель</h1>
        <p>Управление матрасами, фирмами и настройками системы</p>
      </div>

      {/* Вкладки */}
      <div className="flex gap-2 mb-3">
        <button
          className={`btn ${
            activeTab === 'mattresses' ? 'btn-primary' : 'btn-secondary'
          }`}
          onClick={() => setActiveTab('mattresses')}
        >
          Матрасы
        </button>
        <button
          className={`btn ${
            activeTab === 'brands' ? 'btn-primary' : 'btn-secondary'
          }`}
          onClick={() => setActiveTab('brands')}
        >
          Фирмы
        </button>
      </div>

      {/* Кнопки добавления */}
      <div className="flex gap-2 mb-3">
        <button className="btn btn-success" onClick={() => openForm(activeTab)}>
          Добавить {activeTab === 'mattresses' ? 'матрас' : 'фирму'}
        </button>
      </div>

      {/* Форма добавления/редактирования */}
      {showForm && (
        <div className="card mb-3">
          <h3>
            {editingItem ? 'Редактировать' : 'Добавить'}{' '}
            {activeTab === 'mattresses' ? 'матрас' : 'фирму'}
          </h3>

          <form
            onSubmit={
              activeTab === 'mattresses'
                ? handleMattressSubmit
                : handleBrandSubmit
            }
          >
            {activeTab === 'mattresses' ? (
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Название матраса *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={mattressForm.name}
                    onChange={(e) =>
                      setMattressForm({ ...mattressForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Фирма</label>
                  <select
                    className="form-input"
                    value={mattressForm.brand_id}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        brand_id: e.target.value,
                      })
                    }
                  >
                    <option value="">Выберите фирму</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Базовая цена (₼) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={mattressForm.base_price}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        base_price: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ширина (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={mattressForm.width}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        width: e.target.value,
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
                    value={mattressForm.length}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        length: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Высота (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={mattressForm.height}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        height: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Количество на складе</label>
                  <input
                    type="number"
                    className="form-input"
                    value={mattressForm.stock_quantity}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        stock_quantity: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Описание</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={mattressForm.description}
                    onChange={(e) =>
                      setMattressForm({
                        ...mattressForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Название фирмы *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={brandForm.name}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Описание</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={brandForm.description}
                    onChange={(e) =>
                      setBrandForm({
                        ...brandForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-3">
              <button type="submit" className="btn btn-primary">
                {editingItem ? 'Обновить' : 'Добавить'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeForm}
              >
                Отмена
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Таблица матрасов */}
      {activeTab === 'mattresses' && (
        <div className="card">
          <h3>Список матрасов</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Фирма</th>
                  <th>Базовая цена</th>
                  <th>Размеры</th>
                  <th>Склад</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {mattresses.map((mattress) => (
                  <tr key={mattress.id}>
                    <td>
                      <div>
                        <strong>{mattress.name}</strong>
                        {mattress.description && (
                          <div style={{ fontSize: '0.9rem', color: '#666' }}>
                            {mattress.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{mattress.brand_name || '-'}</td>
                    <td>{mattress.base_price} ₼</td>
                    <td>
                      {mattress.width && mattress.length && mattress.height
                        ? `${mattress.width}×${mattress.length}×${mattress.height}м`
                        : '-'}
                    </td>
                    <td>{mattress.stock_quantity}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-primary"
                          style={{ padding: '0.5rem', fontSize: '0.8rem' }}
                          onClick={() => handleEdit(mattress, 'mattresses')}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '0.5rem', fontSize: '0.8rem' }}
                          onClick={() =>
                            handleDelete(mattress.id, 'mattresses')
                          }
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Таблица фирм */}
      {activeTab === 'brands' && (
        <div className="card">
          <h3>Список фирм</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Описание</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((brand) => (
                <tr key={brand.id}>
                  <td>
                    <strong>{brand.name}</strong>
                  </td>
                  <td>{brand.description || '-'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        className="btn btn-primary"
                        style={{ padding: '0.5rem', fontSize: '0.8rem' }}
                        onClick={() => handleEdit(brand, 'brands')}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.5rem', fontSize: '0.8rem' }}
                        onClick={() => handleDelete(brand.id, 'brands')}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Информация о ценообразовании */}
      <div className="card mt-3">
        <h3>Правила ценообразования</h3>
        <div className="grid grid-3">
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h4>Базовая цена</h4>
            <p
              style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: '#28a745',
              }}
            >
              Длина менее 2.0м
            </p>
            <p>Цена остается базовой</p>
          </div>
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h4>+10%</h4>
            <p
              style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: '#ffc107',
              }}
            >
              Длина 2.0-2.1м
            </p>
            <p>Цена увеличивается на 10%</p>
          </div>
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h4>+20%</h4>
            <p
              style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: '#dc3545',
              }}
            >
              Длина 2.1-2.2м
            </p>
            <p>Цена увеличивается на 20%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;



