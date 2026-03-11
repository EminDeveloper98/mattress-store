const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Запуск backend сервера
function startBackendServer() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  // Путь к backend в зависимости от режима
  const backendPath = isDev
    ? path.join(__dirname, '../backend/server.js') // dev
    : path.join(process.resourcesPath, 'backend/server.js'); // prod

  backendProcess = spawn('node', [backendPath], {
    cwd: path.dirname(backendPath),
    stdio: 'inherit',
  });

  backendProcess.on('error', (err) => {
    console.error('Ошибка запуска backend сервера:', err);
  });

  backendProcess.on('exit', (code) => {
    console.log(`Backend сервер завершился с кодом ${code}`);
  });
}

// Создание главного окна
function createWindow() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    title: 'Система продажи матрасов',
    show: false,
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5174');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow.show());

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createMenu();
}

// Создание меню приложения
function createMenu() {
  const template = [
    {
      label: 'Файл',
      submenu: [
        {
          label: 'Новая продажа',
          accelerator: 'CmdOrCtrl+N',
          click: () => mainWindow.webContents.send('navigate-to', '/sales'),
        },
        {
          label: 'Админ-панель',
          accelerator: 'CmdOrCtrl+A',
          click: () => mainWindow.webContents.send('navigate-to', '/admin'),
        },
        { type: 'separator' },
        {
          label: 'Выход',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => app.quit(),
        },
      ],
    },
    {
      label: 'Заказы',
      submenu: [
        {
          label: 'Все заказы',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow.webContents.send('navigate-to', '/orders'),
        },
        {
          label: 'Z-отчет',
          accelerator: 'CmdOrCtrl+Z',
          click: () => mainWindow.webContents.send('navigate-to', '/reports'),
        },
      ],
    },
    {
      label: 'Справка',
      submenu: [
        {
          label: 'О программе',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'О программе',
              message: 'Система продажи матрасов',
              detail:
                'Версия 1.0.0\nДесктопное приложение для управления продажами матрасов с системой заказов, печатью чеков и Z-отчетами.',
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC обработчики для печати чеков и Z-отчетов
ipcMain.handle('print-receipt', async (event, data) => {
  try {
    const { html, orderId } = data;
    const printWindow = new BrowserWindow({
      width: 800,
      height: 600,
      show: false,
      webPreferences: { nodeIntegration: false, contextIsolation: true },
    });

    printWindow.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
    );
    await new Promise((resolve) =>
      printWindow.webContents.once('did-finish-load', resolve)
    );

    await printWindow.webContents.print({
      silent: true,
      printBackground: true,
      margins: {
        marginType: 'custom',
        top: 20,
        bottom: 20,
        left: 20,
        right: 20,
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await printWindow.webContents.print({
      silent: true,
      printBackground: true,
      margins: {
        marginType: 'custom',
        top: 20,
        bottom: 20,
        left: 20,
        right: 20,
      },
    });

    printWindow.close();
    console.log(`Чек #${orderId} отправлен на печать (2 экземпляра)`);
    return { success: true };
  } catch (error) {
    console.error('Ошибка печати чека:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('print-z-report', async (event, data) => {
  try {
    const { html, date } = data;
    const printWindow = new BrowserWindow({
      width: 800,
      height: 600,
      show: false,
      webPreferences: { nodeIntegration: false, contextIsolation: true },
    });

    printWindow.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
    );
    await new Promise((resolve) =>
      printWindow.webContents.once('did-finish-load', resolve)
    );

    await printWindow.webContents.print({
      silent: false,
      printBackground: true,
      margins: {
        marginType: 'custom',
        top: 20,
        bottom: 20,
        left: 20,
        right: 20,
      },
    });

    printWindow.close();
    console.log(`Z-отчет за ${date} отправлен на печать`);
    return { success: true };
  } catch (error) {
    console.error('Ошибка печати Z-отчета:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('show-save-dialog', async (event, options) => {
  try {
    return await dialog.showSaveDialog(mainWindow, options);
  } catch {
    return { canceled: true };
  }
});

// События приложения
app.whenReady().then(() => {
  startBackendServer();
  setTimeout(() => createWindow(), 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (backendProcess) backendProcess.kill();
});

// Обработка ошибок
process.on('uncaughtException', (error) =>
  console.error('Необработанная ошибка:', error)
);
process.on('unhandledRejection', (reason) =>
  console.error('Необработанное отклонение Promise:', reason)
);
