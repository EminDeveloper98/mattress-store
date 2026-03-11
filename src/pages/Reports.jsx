import React, { useState, useEffect } from 'react';
import { reportAPI, saleAPI } from '../services/api';
import toast from 'react-hot-toast';

const Reports = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [zReport, setZReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    loadZReport();
  }, [selectedDate]);

  const loadZReport = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getZReport(selectedDate);
      setZReport(response.data);
    } catch (error) {
      console.error('Ошибка загрузки Z-отчета:', error);
      toast.error('Ошибка загрузки Z-отчета');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintZReport = async () => {
    try {
      setPrinting(true);

      const reportHTML = generateZReportHTML(zReport);

      // Проверяем наличие Electron API
      if (window.electronAPI) {
        const result = await window.electronAPI.printZReport({
          html: reportHTML,
          date: selectedDate,
        });
        if (result.success) {
          toast.success('Z-отчет отправлен на печать');
        } else {
          toast.error('Ошибка печати: ' + result.error);
        }
      } else {
        // Fallback для веб-версии - открываем в новом окне
        printZReportWeb();
      }
    } catch (error) {
      console.error('Ошибка печати Z-отчета:', error);
      toast.error('Ошибка печати Z-отчета');
    } finally {
      setPrinting(false);
    }
  };

  const printZReportWeb = () => {
    const printWindow = window.open('', '_blank');
    const printContent = generateZReportHTML(zReport);

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();

    toast.success('Z-отчет открыт для печати');
  };

  const generateZReportHTML = (report) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Z-отчет за ${selectedDate}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .summary { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .table th { background-color: #f2f2f2; }
            .total { font-weight: bold; font-size: 1.2em; color: #333; }
            .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Z-ОТЧЕТ</h1>
            <h2>Система продажи матрасов</h2>
            <p>Дата: ${new Date(selectedDate).toLocaleDateString('ru-RU')}</p>
            <p>Время создания: ${new Date().toLocaleString('ru-RU')}</p>
          </div>
          
          <div class="summary">
            <h3>Сводка за день</h3>
            <p><strong>Общее количество продаж:</strong> ${
              report.totalSales
            }</p>
            <p><strong>Общая выручка:</strong> ${report.totalRevenue.toFixed(
              2
            )} ₼</p>
            <p><strong>Общее количество товаров:</strong> ${
              report.totalQuantity
            } шт.</p>
          </div>
          
          <table class="table">
            <thead>
              <tr>
                <th>Время</th>
                <th>Матрас</th>
                <th>Фирма</th>
                <th>Количество</th>
                <th>Цена за шт.</th>
                <th>Сумма</th>
              </tr>
            </thead>
            <tbody>
              ${report.sales
                .map(
                  (sale) => `
                <tr>
                  <td>${new Date(sale.sale_date).toLocaleTimeString(
                    'ru-RU'
                  )}</td>
                  <td>${sale.mattress_name}</td>
                  <td>${sale.brand_name || '-'}</td>
                  <td>${sale.quantity}</td>
                  <td>${sale.unit_price} ₼</td>
                  <td>${sale.total_amount} ₼</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          
          <div class="total">
            <p>ИТОГО: ${report.totalRevenue.toFixed(2)} ₼</p>
          </div>
          
          <div class="footer">
            <p>Отчет сгенерирован автоматически системой продажи матрасов</p>
            <p>Версия 1.0.0</p>
          </div>
        </body>
      </html>
    `;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="text-center">
        <h2>Загрузка отчета...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <h1>Отчеты</h1>
        <p>Z-отчеты и статистика продаж</p>
      </div>

      {/* Выбор даты */}
      <div className="card mb-3">
        <h3>Выбор даты для Z-отчета</h3>
        <div className="flex gap-2 align-items-center">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Дата отчета:</label>
            <input
              type="date"
              className="form-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ width: 'auto' }}
            />
          </div>
          <button className="btn btn-primary" onClick={loadZReport}>
            Обновить отчет
          </button>
        </div>
      </div>

      {/* Z-отчет */}
      {zReport && (
        <div className="card">
          <div className="flex flex-between flex-center mb-3">
            <h3>Z-отчет за {formatDate(selectedDate)}</h3>
            <button
              className="btn btn-success"
              onClick={handlePrintZReport}
              disabled={printing}
            >
              {printing ? 'Печать...' : '🖨️ Печать Z-отчета'}
            </button>
          </div>

          {/* Сводка */}
          <div className="grid grid-3 mb-3">
            <div
              className="card"
              style={{ textAlign: 'center', backgroundColor: '#f8f9ff' }}
            >
              <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>
                Продажи
              </h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                {zReport.totalSales}
              </div>
              <p style={{ color: '#666' }}>количество операций</p>
            </div>

            <div
              className="card"
              style={{ textAlign: 'center', backgroundColor: '#f8fff8' }}
            >
              <h4 style={{ color: '#28a745', marginBottom: '1rem' }}>
                Выручка
              </h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                {zReport.totalRevenue.toFixed(2)} ₼
              </div>
              <p style={{ color: '#666' }}>общая сумма</p>
            </div>

            <div
              className="card"
              style={{ textAlign: 'center', backgroundColor: '#fff8f8' }}
            >
              <h4 style={{ color: '#dc3545', marginBottom: '1rem' }}>Товары</h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                {zReport.totalQuantity}
              </div>
              <p style={{ color: '#666' }}>штук продано</p>
            </div>
          </div>

          {/* Детализация продаж */}
          <div>
            <h4>Детализация продаж</h4>
            {zReport.sales.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Время</th>
                      <th>Матрас</th>
                      <th>Фирма</th>
                      <th>Количество</th>
                      <th>Цена за шт.</th>
                      <th>Сумма</th>
                      <th>Способ оплаты</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zReport.sales.map((sale) => (
                      <tr key={sale.id}>
                        <td>
                          {new Date(sale.sale_date).toLocaleTimeString(
                            'ru-RU',
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )}
                        </td>
                        <td>{sale.mattress_name}</td>
                        <td>{sale.brand_name || '-'}</td>
                        <td>{sale.quantity}</td>
                        <td>{sale.unit_price} ₼</td>
                        <td>
                          <strong>{sale.total_amount} ₼</strong>
                        </td>
                        <td>{sale.payment_method || 'наличные'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr
                      style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}
                    >
                      <td colSpan="5">ИТОГО:</td>
                      <td>{zReport.totalRevenue.toFixed(2)} ₼</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div
                className="text-center"
                style={{ padding: '2rem', color: '#666' }}
              >
                <p>За выбранную дату продаж не было</p>
              </div>
            )}
          </div>

          {/* Информация о печати */}
          <div
            className="card mt-3"
            style={{ backgroundColor: '#fff3cd', border: '1px solid #ffeaa7' }}
          >
            <h4 style={{ color: '#856404' }}>Информация о печати</h4>
            <ul style={{ color: '#856404', paddingLeft: '1.5rem' }}>
              <li>Z-отчет печатается на бумаге A4</li>
              <li>Создается 2 экземпляра отчета</li>
              <li>Отчет содержит полную информацию о продажах за день</li>
              <li>Рекомендуется печатать в конце рабочего дня</li>
            </ul>
          </div>
        </div>
      )}

      {/* Инструкции */}
      <div className="card mt-3">
        <h3>Инструкции по работе с отчетами</h3>
        <div className="grid grid-2">
          <div>
            <h4>Z-отчет:</h4>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li>Создается в конце каждого рабочего дня</li>
              <li>Содержит все продажи за выбранную дату</li>
              <li>Печатается в 2 экземплярах</li>
              <li>Используется для учета и сверки</li>
            </ul>
          </div>
          <div>
            <h4>Печать:</h4>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li>Отчет автоматически форматируется для печати</li>
              <li>Поддерживается печать на принтере A4</li>
              <li>Можно сохранить как PDF файл</li>
              <li>Включает все необходимые реквизиты</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
