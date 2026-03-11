import React from 'react';

const ReceiptGenerator = ({ order, settings, isDuplicate = false }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('ru-RU'),
      time: date.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  const generateReceiptHTML = () => {
    const orderDate = formatDate(order.order_date);

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Чек заказа #${order.id}</title>
          <style>
            @page {
              size: A4;
              margin: 20mm;
            }
            
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
              margin: 0;
              padding: 0;
              color: #000;
            }
            
            .receipt {
              max-width: 100%;
              margin: 0 auto;
            }
            
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 10px;
              margin-bottom: 15px;
            }
            
            .company-name {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            
            .company-info {
              font-size: 10px;
              margin-bottom: 5px;
            }
            
            .owner-info {
              font-size: 10px;
              margin-top: 8px;
              padding-top: 8px;
              border-top: 1px solid #ccc;
            }
            
            .receipt-title {
              font-size: 16px;
              font-weight: bold;
              margin: 10px 0;
            }
            
            .order-info {
              margin-bottom: 15px;
              padding: 10px;
              border: 1px solid #000;
            }
            
            .order-info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            
            .order-info-label {
              font-weight: bold;
            }
            
            .product-info {
              margin-bottom: 15px;
              border: 1px solid #000;
              border-collapse: collapse;
            }
            
            .product-info th,
            .product-info td {
              border: 1px solid #000;
              padding: 8px;
              text-align: left;
            }
            
            .product-info th {
              background-color: #f0f0f0;
              font-weight: bold;
            }
            
            .price-breakdown {
              margin-top: 15px;
              border: 1px solid #000;
              padding: 10px;
            }
            
            .price-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            
            .price-total {
              font-weight: bold;
              font-size: 14px;
              border-top: 1px solid #000;
              padding-top: 5px;
              margin-top: 10px;
            }
            
            .footer {
              text-align: center;
              margin-top: 20px;
              border-top: 1px solid #000;
              padding-top: 10px;
              font-size: 10px;
            }
            
            .duplicate-notice {
              background-color: #ffff00;
              padding: 5px;
              text-align: center;
              font-weight: bold;
              margin-bottom: 10px;
              border: 2px solid #000;
            }
            
            @media print {
              body { margin: 0; }
              .receipt { max-width: none; }
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            ${isDuplicate ? '<div class="duplicate-notice">ДУБЛИКАТ</div>' : ''}
            
            <div class="header">
              <div class="company-name">${settings.companyName}</div>
              ${
                settings.companyAddress
                  ? `<div class="company-info">${settings.companyAddress}</div>`
                  : ''
              }
              ${
                settings.companyPhone
                  ? `<div class="company-info">Тел: ${settings.companyPhone}</div>`
                  : ''
              }
              ${
                settings.companyEmail
                  ? `<div class="company-info">Email: ${settings.companyEmail}</div>`
                  : ''
              }
              ${
                settings.ownerName
                  ? `
                <div class="owner-info">
                  <div><strong>${settings.ownerName}</strong></div>
                  ${
                    settings.ownerPosition
                      ? `<div>${settings.ownerPosition}</div>`
                      : ''
                  }
                  ${
                    settings.ownerPhone
                      ? `<div>Тел: ${settings.ownerPhone}</div>`
                      : ''
                  }
                  ${
                    settings.ownerEmail
                      ? `<div>Email: ${settings.ownerEmail}</div>`
                      : ''
                  }
                </div>
              `
                  : ''
              }
              <div class="receipt-title">${settings.receiptHeader}</div>
            </div>
            
            <div class="order-info">
              <div class="order-info-row">
                <span class="order-info-label">Номер заказа:</span>
                <span>#${order.id}</span>
              </div>
              <div class="order-info-row">
                <span class="order-info-label">Дата:</span>
                <span>${orderDate.date}</span>
              </div>
              <div class="order-info-row">
                <span class="order-info-label">Время:</span>
                <span>${orderDate.time}</span>
              </div>
              <div class="order-info-row">
                <span class="order-info-label">Клиент:</span>
                <span>${order.customer_name}</span>
              </div>
              <div class="order-info-row">
                <span class="order-info-label">Телефон:</span>
                <span>${order.customer_phone}</span>
              </div>
              ${
                order.customer_address
                  ? `
                <div class="order-info-row">
                  <span class="order-info-label">Адрес:</span>
                  <span>${order.customer_address}</span>
                </div>
              `
                  : ''
              }
            </div>
            
            <table class="product-info">
              <thead>
                <tr>
                  <th>Товар</th>
                  <th>Фирма</th>
                  <th>Количество</th>
                  <th>Цена за шт.</th>
                  <th>Сумма</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${order.mattress_name}</td>
                  <td>${order.brand_name || '-'}</td>
                  <td>${order.quantity}</td>
                  <td>${order.unit_price} ₼</td>
                  <td>${order.total_price} ₼</td>
                </tr>
              </tbody>
            </table>
            
            <div class="price-breakdown">
              <div class="price-row">
                <span>Общая стоимость:</span>
                <span>${order.total_price} ₼</span>
              </div>
              <div class="price-row">
                <span>Задаток:</span>
                <span>${order.deposit_amount} ₼</span>
              </div>
              <div class="price-row price-total">
                <span>К доплате:</span>
                <span>${order.remaining_amount} ₼</span>
              </div>
            </div>
            
            ${
              order.notes
                ? `
              <div style="margin-top: 15px; padding: 10px; border: 1px solid #000;">
                <strong>Примечания:</strong><br>
                ${order.notes}
              </div>
            `
                : ''
            }
            
            <div class="footer">
              <div>${settings.receiptFooter}</div>
              <div style="margin-top: 10px;">
                Чек сгенерирован автоматически<br>
                Система продажи матрасов v1.0.0
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  return (
    <div>
      {/* Этот компонент используется только для генерации HTML */}
      <div
        style={{ display: 'none' }}
        dangerouslySetInnerHTML={{ __html: generateReceiptHTML() }}
      />
    </div>
  );
};

// Функция для печати чека
export const printReceipt = async (order, settings, isDuplicate = false) => {
  const orderDate = new Date(order.order_date);

  const receiptHTML = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Чек заказа #${order.id}</title>
        <style>
          @page {
            size: A4;
            margin: 20mm;
          }
          
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            line-height: 1.4;
            margin: 0;
            padding: 0;
            color: #000;
          }
          
          .receipt {
            max-width: 100%;
            margin: 0 auto;
          }
          
          .header {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          
          .company-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          
          .company-info {
            font-size: 10px;
            margin-bottom: 5px;
          }
          
          .receipt-title {
            font-size: 16px;
            font-weight: bold;
            margin: 10px 0;
          }
          
          .order-info {
            margin-bottom: 15px;
            padding: 10px;
            border: 1px solid #000;
          }
          
          .order-info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
          }
          
          .order-info-label {
            font-weight: bold;
          }
          
          .product-info {
            margin-bottom: 15px;
            border: 1px solid #000;
            border-collapse: collapse;
            width: 100%;
          }
          
          .product-info th,
          .product-info td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
          }
          
          .product-info th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          
          .price-breakdown {
            margin-top: 15px;
            border: 1px solid #000;
            padding: 10px;
          }
          
          .price-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
          }
          
          .price-total {
            font-weight: bold;
            font-size: 14px;
            border-top: 1px solid #000;
            padding-top: 5px;
            margin-top: 10px;
          }
          
          .footer {
            text-align: center;
            margin-top: 20px;
            border-top: 1px solid #000;
            padding-top: 10px;
            font-size: 10px;
          }
          
          .duplicate-notice {
            background-color: #ffff00;
            padding: 5px;
            text-align: center;
            font-weight: bold;
            margin-bottom: 10px;
            border: 2px solid #000;
          }
          
          @media print {
            body { margin: 0; }
            .receipt { max-width: none; }
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          ${isDuplicate ? '<div class="duplicate-notice">ДУБЛИКАТ</div>' : ''}
          
          <div class="header">
            <div class="company-name">${settings.companyName}</div>
            ${
              settings.companyAddress
                ? `<div class="company-info">${settings.companyAddress}</div>`
                : ''
            }
            ${
              settings.companyPhone
                ? `<div class="company-info">Тел: ${settings.companyPhone}</div>`
                : ''
            }
            ${
              settings.companyEmail
                ? `<div class="company-info">Email: ${settings.companyEmail}</div>`
                : ''
            }
            <div class="receipt-title">${settings.receiptHeader}</div>
          </div>
          
          <div class="order-info">
            <div class="order-info-row">
              <span class="order-info-label">Номер заказа:</span>
              <span>#${order.id}</span>
            </div>
            <div class="order-info-row">
              <span class="order-info-label">Дата:</span>
              <span>${orderDate.toLocaleDateString('ru-RU')}</span>
            </div>
            <div class="order-info-row">
              <span class="order-info-label">Время:</span>
              <span>${orderDate.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })}</span>
            </div>
            <div class="order-info-row">
              <span class="order-info-label">Клиент:</span>
              <span>${order.customer_name}</span>
            </div>
            <div class="order-info-row">
              <span class="order-info-label">Телефон:</span>
              <span>${order.customer_phone}</span>
            </div>
            ${
              order.customer_address
                ? `
              <div class="order-info-row">
                <span class="order-info-label">Адрес:</span>
                <span>${order.customer_address}</span>
              </div>
            `
                : ''
            }
          </div>
          
          <table class="product-info">
            <thead>
              <tr>
                <th>Товар</th>
                <th>Фирма</th>
                <th>Количество</th>
                <th>Цена за шт.</th>
                <th>Сумма</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${order.mattress_name}</td>
                <td>${order.brand_name || '-'}</td>
                <td>${order.quantity}</td>
                <td>${order.unit_price} ₼</td>
                <td>${order.total_price} ₼</td>
              </tr>
            </tbody>
          </table>
          
          <div class="price-breakdown">
            <div class="price-row">
              <span>Общая стоимость:</span>
              <span>${order.total_price} ₼</span>
            </div>
            <div class="price-row">
              <span>Задаток:</span>
              <span>${order.deposit_amount} ₼</span>
            </div>
            <div class="price-row price-total">
              <span>К доплате:</span>
              <span>${order.remaining_amount} ₼</span>
            </div>
          </div>
          
          ${
            order.notes
              ? `
            <div style="margin-top: 15px; padding: 10px; border: 1px solid #000;">
              <strong>Примечания:</strong><br>
              ${order.notes}
            </div>
          `
              : ''
          }
          
          <div class="footer">
            <div>${settings.receiptFooter}</div>
            <div style="margin-top: 10px;">
              Чек сгенерирован автоматически<br>
              Система продажи матрасов v1.0.0
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  // Если есть Electron API, используем его
  if (window.electronAPI) {
    try {
      const result = await window.electronAPI.printReceipt({
        html: receiptHTML,
        orderId: order.id,
        isDuplicate,
      });
      return result;
    } catch (error) {
      console.error('Ошибка печати через Electron:', error);
      throw error;
    }
  } else {
    // Fallback для веб-версии
    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptHTML);
    printWindow.document.close();

    // Ждем загрузки и печатаем
    printWindow.onload = () => {
      printWindow.print();

      // Закрываем окно после печати
      setTimeout(() => {
        printWindow.close();
      }, 1000);
    };

    return { success: true };
  }
};

export default ReceiptGenerator;
