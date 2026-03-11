const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Инициализация базы данных
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err);
  } else {
    console.log('Подключено к базе данных SQLite');
    initializeDatabase();
  }
});

// Создание таблиц
function initializeDatabase() {
  // Таблица фирм
  db.run(`
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Таблица матрасов
  db.run(`
    CREATE TABLE IF NOT EXISTS mattresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand_id INTEGER,
      base_price DECIMAL(10,2) NOT NULL,
      width DECIMAL(5,2),
      length DECIMAL(5,2),
      height DECIMAL(5,2),
      description TEXT,
      stock_quantity INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (brand_id) REFERENCES brands (id)
    )
  `);

  // Таблица заказов
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT,
      customer_phone TEXT,
      customer_address TEXT,
      mattress_id INTEGER,
      quantity INTEGER DEFAULT 1,
      unit_price DECIMAL(10,2),
      total_price DECIMAL(10,2),
      deposit_amount DECIMAL(10,2) DEFAULT 0,
      remaining_amount DECIMAL(10,2),
      status TEXT DEFAULT 'pending',
      notes TEXT,
      order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      completion_date DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (mattress_id) REFERENCES mattresses (id)
    )
  `);

  // Таблица продаж
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      mattress_id INTEGER,
      quantity INTEGER,
      unit_price DECIMAL(10,2),
      total_amount DECIMAL(10,2),
      payment_method TEXT DEFAULT 'cash',
      sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (mattress_id) REFERENCES mattresses (id)
    )
  `);

  // Таблица настроек
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('Таблицы базы данных инициализированы');
}

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Brands API
app.get('/api/brands', (req, res) => {
  db.all('SELECT * FROM brands ORDER BY name', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/brands', (req, res) => {
  const { name, description } = req.body;
  db.run(
    'INSERT INTO brands (name, description) VALUES (?, ?)',
    [name, description],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, name, description });
    },
  );
});

app.put('/api/brands/:id', (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  db.run(
    'UPDATE brands SET name = ?, description = ? WHERE id = ?',
    [name, description, id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: parseInt(id), name, description });
    },
  );
});

app.delete('/api/brands/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM brands WHERE id = ?', [id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true });
  });
});

// Mattresses API
app.get('/api/mattresses', (req, res) => {
  const query = `
    SELECT m.*, b.name as brand_name 
    FROM mattresses m 
    LEFT JOIN brands b ON m.brand_id = b.id 
    WHERE m.is_active = 1
    ORDER BY m.name
  `;
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/mattresses/:id', (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT m.*, b.name as brand_name 
    FROM mattresses m 
    LEFT JOIN brands b ON m.brand_id = b.id 
    WHERE m.id = ?
  `;
  db.get(query, [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Матрас не найден' });
      return;
    }
    res.json(row);
  });
});

app.post('/api/mattresses', (req, res) => {
  const {
    name,
    brand_id,
    base_price,
    width,
    length,
    height,
    description,
    stock_quantity,
  } = req.body;
  const query = `
    INSERT INTO mattresses (name, brand_id, base_price, width, length, height, description, stock_quantity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.run(
    query,
    [
      name,
      brand_id,
      base_price,
      width,
      length,
      height,
      description,
      stock_quantity,
    ],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        id: this.lastID,
        name,
        brand_id,
        base_price,
        width,
        length,
        height,
        description,
        stock_quantity,
      });
    },
  );
});

app.put('/api/mattresses/:id', (req, res) => {
  const { id } = req.params;
  const {
    name,
    brand_id,
    base_price,
    width,
    length,
    height,
    description,
    stock_quantity,
    is_active,
  } = req.body;
  const query = `
    UPDATE mattresses 
    SET name = ?, brand_id = ?, base_price = ?, width = ?, length = ?, height = ?, 
        description = ?, stock_quantity = ?, is_active = ?
    WHERE id = ?
  `;
  db.run(
    query,
    [
      name,
      brand_id,
      base_price,
      width,
      length,
      height,
      description,
      stock_quantity,
      is_active,
      id,
    ],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        id: parseInt(id),
        name,
        brand_id,
        base_price,
        width,
        length,
        height,
        description,
        stock_quantity,
        is_active,
      });
    },
  );
});

app.delete('/api/mattresses/:id', (req, res) => {
  const { id } = req.params;
  db.run(
    'UPDATE mattresses SET is_active = 0 WHERE id = ?',
    [id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ success: true });
    },
  );
});

app.get('/api/mattresses/search', (req, res) => {
  const { q } = req.query;
  const query = `
    SELECT m.*, b.name as brand_name 
    FROM mattresses m 
    LEFT JOIN brands b ON m.brand_id = b.id 
    WHERE m.is_active = 1 AND (m.name LIKE ? OR b.name LIKE ?)
    ORDER BY m.name
  `;
  const searchTerm = `%${q}%`;
  db.all(query, [searchTerm, searchTerm], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Orders API
app.get('/api/orders', (req, res) => {
  const query = `
    SELECT o.*, m.name as mattress_name, b.name as brand_name
    FROM orders o
    LEFT JOIN mattresses m ON o.mattress_id = m.id
    LEFT JOIN brands b ON m.brand_id = b.id
    ORDER BY o.order_date DESC
  `;
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/orders/active', (req, res) => {
  const query = `
    SELECT o.*, m.name as mattress_name, b.name as brand_name
    FROM orders o
    LEFT JOIN mattresses m ON o.mattress_id = m.id
    LEFT JOIN brands b ON m.brand_id = b.id
    WHERE o.status IN ('pending', 'active')
    ORDER BY o.order_date DESC
  `;
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/orders', (req, res) => {
  const {
    customer_name,
    customer_phone,
    customer_address,
    mattress_id,
    quantity,
    unit_price,
    deposit_amount,
    notes,
  } = req.body;

  const total_price = quantity * unit_price;
  const remaining_amount = total_price - deposit_amount;

  const query = `
    INSERT INTO orders (customer_name, customer_phone, customer_address, mattress_id, quantity, 
                       unit_price, total_price, deposit_amount, remaining_amount, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [
      customer_name,
      customer_phone,
      customer_address,
      mattress_id,
      quantity,
      unit_price,
      total_price,
      deposit_amount,
      remaining_amount,
      notes,
    ],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        id: this.lastID,
        customer_name,
        customer_phone,
        customer_address,
        mattress_id,
        quantity,
        unit_price,
        total_price,
        deposit_amount,
        remaining_amount,
        notes,
        status: 'pending',
      });
    },
  );
});

app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const {
    customer_name,
    customer_phone,
    customer_address,
    quantity,
    unit_price,
    deposit_amount,
    notes,
    status,
  } = req.body;

  const total_price = quantity * unit_price;
  const remaining_amount = total_price - deposit_amount;

  const query = `
    UPDATE orders 
    SET customer_name = ?, customer_phone = ?, customer_address = ?, quantity = ?, 
        unit_price = ?, total_price = ?, deposit_amount = ?, remaining_amount = ?, 
        notes = ?, status = ?
    WHERE id = ?
  `;

  db.run(
    query,
    [
      customer_name,
      customer_phone,
      customer_address,
      quantity,
      unit_price,
      total_price,
      deposit_amount,
      remaining_amount,
      notes,
      status,
      id,
    ],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ success: true });
    },
  );
});

app.post('/api/orders/:id/complete', (req, res) => {
  const { id } = req.params;
  const query =
    'UPDATE orders SET status = "completed", completion_date = CURRENT_TIMESTAMP WHERE id = ?';

  db.run(query, [id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true });
  });
});

app.post('/api/orders/:id/cancel', (req, res) => {
  const { id } = req.params;
  const query = 'UPDATE orders SET status = "cancelled" WHERE id = ?';

  db.run(query, [id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true });
  });
});

// Sales API
app.get('/api/sales', (req, res) => {
  const query = `
    SELECT s.*, m.name as mattress_name, b.name as brand_name
    FROM sales s
    LEFT JOIN mattresses m ON s.mattress_id = m.id
    LEFT JOIN brands b ON m.brand_id = b.id
    ORDER BY s.sale_date DESC
  `;
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/sales/date/:date', (req, res) => {
  const { date } = req.params;
  const query = `
    SELECT s.*, m.name as mattress_name, b.name as brand_name
    FROM sales s
    LEFT JOIN mattresses m ON s.mattress_id = m.id
    LEFT JOIN brands b ON m.brand_id = b.id
    WHERE DATE(s.sale_date) = ?
    ORDER BY s.sale_date DESC
  `;
  db.all(query, [date], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/sales', (req, res) => {
  const { order_id, mattress_id, quantity, unit_price, payment_method } =
    req.body;
  const total_amount = quantity * unit_price;

  const query = `
    INSERT INTO sales (order_id, mattress_id, quantity, unit_price, total_amount, payment_method)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [order_id, mattress_id, quantity, unit_price, total_amount, payment_method],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        id: this.lastID,
        order_id,
        mattress_id,
        quantity,
        unit_price,
        total_amount,
        payment_method,
      });
    },
  );
});

// Reports API
app.get('/api/reports/z-report/:date', (req, res) => {
  const { date } = req.params;

  // Получаем данные о продажах за день
  const salesQuery = `
    SELECT s.*, m.name as mattress_name, b.name as brand_name
    FROM sales s
    LEFT JOIN mattresses m ON s.mattress_id = m.id
    LEFT JOIN brands b ON m.brand_id = b.id
    WHERE DATE(s.sale_date) = ?
    ORDER BY s.sale_date DESC
  `;

  db.all(salesQuery, [date], (err, sales) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    // Подсчитываем статистику
    const totalSales = sales.length;
    const totalRevenue = sales.reduce(
      (sum, sale) => sum + sale.total_amount,
      0,
    );
    const totalQuantity = sales.reduce((sum, sale) => sum + sale.quantity, 0);

    res.json({
      date,
      totalSales,
      totalRevenue,
      totalQuantity,
      sales,
    });
  });
});

// Настройки
app.get('/api/settings', (req, res) => {
  db.all('SELECT key, value FROM settings', (err, rows) => {
    if (err) {
      console.error('Ошибка получения настроек:', err);
      return res.status(500).json({ error: 'Ошибка получения настроек' });
    }

    const settings = {};
    rows.forEach((row) => {
      settings[row.key] = row.value;
    });

    res.json(settings);
  });
});

app.post('/api/settings', (req, res) => {
  const { settings } = req.body;

  if (!settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Неверные данные настроек' });
  }

  const updates = [];
  Object.entries(settings).forEach(([key, value]) => {
    updates.push(
      new Promise((resolve, reject) => {
        db.run(
          'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
          [key, String(value)],
          function (err) {
            if (err) reject(err);
            else resolve();
          },
        );
      }),
    );
  });

  Promise.all(updates)
    .then(() => {
      res.json({ success: true, message: 'Настройки сохранены' });
    })
    .catch((err) => {
      console.error('Ошибка сохранения настроек:', err);
      res.status(500).json({ error: 'Ошибка сохранения настроек' });
    });
});

app.post('/api/settings/change-password', (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res
      .status(400)
      .json({ error: 'Необходимо указать старый и новый пароль' });
  }

  // Проверяем старый пароль
  db.get(
    'SELECT value FROM settings WHERE key = ?',
    ['admin_password'],
    (err, row) => {
      if (err) {
        console.error('Ошибка проверки пароля:', err);
        return res.status(500).json({ error: 'Ошибка проверки пароля' });
      }

      const currentPassword = row ? row.value : 'admin123'; // Пароль по умолчанию

      if (currentPassword !== oldPassword) {
        return res.status(400).json({ error: 'Неверный старый пароль' });
      }

      // Обновляем пароль
      db.run(
        'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
        ['admin_password', newPassword],
        function (err) {
          if (err) {
            console.error('Ошибка изменения пароля:', err);
            return res.status(500).json({ error: 'Ошибка изменения пароля' });
          }

          res.json({ success: true, message: 'Пароль успешно изменен' });
        },
      );
    },
  );
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`API доступен по адресу: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nЗавершение работы сервера...');
  db.close((err) => {
    if (err) {
      console.error('Ошибка закрытия базы данных:', err);
    } else {
      console.log('База данных закрыта');
    }
    process.exit(0);
  });
});
