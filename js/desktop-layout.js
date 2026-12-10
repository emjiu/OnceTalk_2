
/* =================================
   WaiWai 自定义桌面系统
   完整版：组件与图标共用网格占位
================================= */

/* =================================
   数据与基础设置
================================= */

function deskRead(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

const DESK = {
  positions: deskRead('desk_positions', {}),
  widgets: deskRead('desk_widgets', []),
  folders: deskRead('desk_folders', []),
  order: deskRead('desk_order', []),
  editing: false,
  timer: null,
  dragging: null,
  moved: false,
  folderTarget: null,
  folderTimer: null,
  dragStart: null,
  anchor: null
};

const desktop = document.getElementById('desktop');
const widgetLayer = document.getElementById('desktopWidgetLayer');

const GRID = {
  columns: 4,
  cellHeight: 100,
  top: 20,
  gap: 0
};

/* =================================
   桌面数据保存
================================= */

function saveDesktop() {
  localStorage.setItem('desk_positions', JSON.stringify(DESK.positions));
  localStorage.setItem('desk_widgets', JSON.stringify(DESK.widgets));
  localStorage.setItem('desk_folders', JSON.stringify(DESK.folders));
  localStorage.setItem('desk_order', JSON.stringify(DESK.order));
}

function getApps() {
  return desktop ? [...desktop.querySelectorAll('.app-icon')] : [];
}

function getAppId(el) {
  return el.dataset.deskId;
}

function getAllItems() {
  const apps = getApps().map(el => ({
    id: getAppId(el),
    type: 'app',
    el
  }));

  const widgets = DESK.widgets.map(w => ({
    id: w.id,
    type: 'widget',
    el: widgetLayer
      ? widgetLayer.querySelector(`[data-widget-id="${w.id}"]`)
      : null
  }));

  const folders = DESK.folders.map(f => ({
    id: f.id,
    type: 'folder',
    el: desktop
      ? desktop.querySelector(`[data-folder-id="${f.id}"]`)
      : null
  }));

  return [...apps, ...widgets, ...folders];
}

function getItemSize(item) {
  if (item.type === 'app' || item.type === 'folder') {
    return { cols: 1, rows: 1 };
  }

  const widget = DESK.widgets.find(v => v.id === item.id);

  if (!widget) {
    return { cols: 2, rows: 2 };
  }

  if (widget.type === 'profile') {
    return { cols: 4, rows: 3 };
  }

  if (widget.type === 'horizontal' || widget.type === 'grid') {
    return { cols: 4, rows: 2 };
  }

  return { cols: 2, rows: 2 };
}

function getGridWidth() {
  return desktop.clientWidth / GRID.columns;
}

function isFolderMember(id) {
  return DESK.folders.some(folder => folder.apps.includes(id));
}

function ensureItemOrder() {
  const items = getAllItems();
  const ids = items.map(item => item.id);

  DESK.order = DESK.order.filter(id => ids.includes(id));

  items.forEach(item => {
    if (
      !DESK.order.includes(item.id) &&
      !isFolderMember(item.id)
    ) {
      DESK.order.push(item.id);
    }
  });

  if (!localStorage.getItem('desk_order')) {
    DESK.order.sort((a, b) => {
      const pa = DESK.positions[a] || { x: 0, y: 0 };
      const pb = DESK.positions[b] || { x: 0, y: 0 };

      if (Math.abs(pa.y - pb.y) > 0.04) {
        return pa.y - pb.y;
      }

      return pa.x - pb.x;
    });
  }
}

/* =================================
   网格占位计算
================================= */

// 将一个项目放进网格，返回它实际占据的位置
function findDesktopGridSlot(size, occupied, startCursor = 0) {
  let cursor = startCursor;

  while (cursor < GRID.columns * 500) {
    const col = cursor % GRID.columns;
    const row = Math.floor(cursor / GRID.columns);

    if (col + size.cols <= GRID.columns) {
      let available = true;

      for (let y = row; y < row + size.rows && available; y++) {
        for (let x = col; x < col + size.cols; x++) {
          if (occupied.has(`${x},${y}`)) {
            available = false;
            break;
          }
        }
      }

      if (available) {
        return { col, row };
      }
    }

    cursor++;
  }

  return null;
}

function occupyDesktopGrid(col, row, cols, rows, occupied) {
  for (let y = row; y < row + rows; y++) {
    for (let x = col; x < col + cols; x++) {
      occupied.add(`${x},${y}`);
    }
  }
}

/* =================================
   文件夹
================================= */

function renderDesktopFolders() {
  if (!desktop) return;

  desktop.querySelectorAll('.desktop-folder').forEach(el => el.remove());

  DESK.folders.forEach(folder => {
    const el = document.createElement('div');
    el.className = 'desktop-folder';
    el.dataset.folderId = folder.id;

    const preview = folder.apps.slice(0, 9).map(id => {
      const app = getApps().find(a => getAppId(a) === id);
      const icon = app?.querySelector('.icon');

      return `<span>${icon?.textContent?.trim()?.slice(0, 2) || '·'}</span>`;
    }).join('');

    el.innerHTML = `
      <div class="desktop-folder-preview">${preview}</div>
      <div class="desktop-folder-name">${escapeDesk(folder.name)}</div>
    `;

    el.addEventListener('click', e => {
      if (DESK.editing) {
        e.stopPropagation();
        openDesktopFolder(folder.id);
      }
    });

    desktop.appendChild(el);
  });
}

function renderFolderOverlay() {
  let overlay = document.getElementById('desktopFolderOverlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'desktopFolderOverlay';
    desktop.appendChild(overlay);
  }

  return overlay;
}

function openDesktopFolder(folderId) {
  const folder = DESK.folders.find(f => f.id === folderId);
  if (!folder) return;

  const overlay = renderFolderOverlay();

  const appHTML = folder.apps.map(id => {
    const app = getApps().find(a => getAppId(a) === id);
    if (!app) return '';

    const icon = app.querySelector('.icon');
    const label = app.querySelector('.label')?.textContent || '';

    return `
      <div class="desktop-folder-app" data-folder-app="${id}">
        <div class="icon">${icon?.innerHTML || ''}</div>
        <div class="label">${escapeDesk(label)}</div>
        <button data-remove-app="${id}">移出</button>
      </div>
    `;
  }).join('');

  overlay.innerHTML = `
    <div class="desktop-folder-panel">
      <div class="desktop-folder-header">
        <input id="folderNameInput" value="${escapeDesk(folder.name)}">
        <button id="closeFolderBtn">×</button>
      </div>
      <div class="desktop-folder-apps">${appHTML}</div>
      <div class="desktop-folder-hint">长按桌面图标可编辑和整理桌面</div>
    </div>
  `;

  overlay.classList.add('show');

  overlay.querySelector('#closeFolderBtn').onclick = () => {
    overlay.classList.remove('show');
  };

  overlay.querySelector('#folderNameInput').onchange = e => {
    folder.name = e.target.value.trim() || '文件夹';
    saveDesktop();
    renderDesktopFolders();
    arrangeDesktop();
  };

  overlay.querySelectorAll('[data-remove-app]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.removeApp;

      folder.apps = folder.apps.filter(v => v !== id);

      if (folder.apps.length === 0) {
        DESK.folders = DESK.folders.filter(f => f.id !== folder.id);
        DESK.order = DESK.order.filter(v => v !== folder.id);
      } else if (folder.apps.length === 1) {
        const remaining = folder.apps[0];
        const index = DESK.order.indexOf(folder.id);

        if (index >= 0) {
          DESK.order[index] = remaining;
        } else {
          DESK.order.push(remaining);
        }

        DESK.folders = DESK.folders.filter(f => f.id !== folder.id);
      }

      if (!DESK.order.includes(id)) {
        DESK.order.push(id);
      }

      saveDesktop();
      overlay.classList.remove('show');
      renderDesktopFolders();
      arrangeDesktop();
    };
  });

  overlay.querySelectorAll('[data-folder-app]').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('button')) return;

      const id = item.dataset.folderApp;
      const app = getApps().find(a => getAppId(a) === id);

      overlay.classList.remove('show');

      if (app) app.click();
    });
  });
}

function createDesktopFolder(idA, idB) {
  const appA = getApps().find(a => getAppId(a) === idA);
  const appB = getApps().find(a => getAppId(a) === idB);

  if (!appA || !appB || idA === idB) return;
  if (isFolderMember(idA) || isFolderMember(idB)) return;

  const indexA = DESK.order.indexOf(idA);
  const indexB = DESK.order.indexOf(idB);
  const index = Math.min(
    indexA < 0 ? DESK.order.length : indexA,
    indexB < 0 ? DESK.order.length : indexB
  );

  const folder = {
    id: 'folder_' + Date.now(),
    name: '文件夹',
    apps: [idA, idB]
  };

  DESK.order = DESK.order.filter(id => id !== idA && id !== idB);
  DESK.order.splice(index, 0, folder.id);

  DESK.folders.push(folder);

  saveDesktop();
  renderDesktopFolders();
  arrangeDesktop();
}

/* =================================
   桌面排列
   所有图标和组件共用占位网格
================================= */

function arrangeDesktop(skipSave) {
  if (!desktop || !widgetLayer) return;

  ensureItemOrder();

  const cellW = getGridWidth();
  const occupied = new Set();
  const items = getAllItems();
  const itemMap = new Map(items.map(item => [item.id, item]));

  getApps().forEach(app => {
    app.style.display = isFolderMember(getAppId(app)) ? 'none' : '';
  });

  let cursor = 0;

  DESK.order.forEach(id => {
    const item = itemMap.get(id);

    if (!item || !item.el) return;
    if (item.type === 'app' && isFolderMember(id)) return;

    const size = getItemSize(item);

    const slot = findDesktopGridSlot(size, occupied, cursor);
    if (!slot) return;

    const { col, row } = slot;

    occupyDesktopGrid(
      col,
      row,
      size.cols,
      size.rows,
      occupied
    );

    cursor = row * GRID.columns + col + size.cols;

    const x = col * cellW;
    const y = GRID.top + row * GRID.cellHeight;

    if (item.type === 'app' || item.type === 'folder') {
      item.el.style.left = `${x + (cellW - 65) / 2}px`;
      item.el.style.top = `${y}px`;
    }

    if (item.type === 'widget') {
      const widget = DESK.widgets.find(w => w.id === id);
      const widgetWidth = cellW * size.cols - 8;

      item.el.style.left = `${x + 4}px`;
      item.el.style.top = `${y}px`;
      item.el.style.width = `${widgetWidth}px`;

      if (widget?.type === 'photo') {
        item.el.style.height = `${widgetWidth}px`;
      } else {
        item.el.style.height =
          `${GRID.cellHeight * size.rows - 8}px`;
      }
    }

    DESK.positions[id] = {
      col,
      row,
      x: col / GRID.columns,
      y: y / Math.max(1, desktop.clientHeight)
    };
  });

  if (!skipSave) {
    saveDesktop();
  }
}

/* =================================
   初始化与编辑状态
================================= */

function initDesktop() {
  if (!desktop || !widgetLayer) return;

  getApps().forEach((icon, i) => {
    if (!icon.dataset.deskId) {
      const label = icon.querySelector('.label')?.textContent?.trim();
      icon.dataset.deskId = label || `app_${i}`;
    }
  });

  renderDesktopWidgets();
  renderDesktopFolders();
  ensureItemOrder();
  arrangeDesktop();
}

function enterDesktopEdit() {
  if (DESK.editing) return;

  DESK.editing = true;
  desktop.classList.add('editing');
}

function exitDesktopEdit() {
  DESK.editing = false;
  desktop.classList.remove('editing');

  document.querySelectorAll('.desktop-drop-target').forEach(el => {
    el.classList.remove('desktop-drop-target');
  });

  saveDesktop();
}

function getDragItem(e) {
  return e.target.closest('.app-icon, .desktop-widget');
}

/* =================================
   拖动开始
================================= */

function startDesktopDrag(el, e) {
  const rect = el.getBoundingClientRect();
  const deskRect = desktop.getBoundingClientRect();

  DESK.dragging = {
    el,
    id: el.dataset.deskId || el.dataset.widgetId,

    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top,

    startX: rect.left - deskRect.left,
    startY: rect.top - deskRect.top,

    pointerStartX: e.clientX,
    pointerStartY: e.clientY
  };

  DESK.anchor = {};

  getAllItems().forEach(item => {
    if (item.el && item.el !== el) {
      DESK.anchor[item.id] = {
        left: item.el.style.left,
        top: item.el.style.top
      };
    }
  });

  DESK.moved = false;
  el.classList.add('dragging');
}

/* =================================
   文件夹拖放提示
================================= */

function clearFolderTarget() {
  clearTimeout(DESK.folderTimer);
  DESK.folderTimer = null;

  document.querySelectorAll('.desktop-drop-target').forEach(el => {
    el.classList.remove('desktop-drop-target');
  });

  DESK.folderTarget = null;
}

/* =================================
   根据拖动位置调整顺序
   计算其他项目真实占位
================================= */

function reorderDesktopItem(id, x, y) {
  const cellW = getGridWidth();

  const targetCol = Math.max(0, Math.min(
    GRID.columns - 1,
    Math.floor((x + 32) / cellW)
  ));

  const targetRow = Math.max(0, Math.floor(
    (y - GRID.top + 40) / GRID.cellHeight
  ));

  const targetCell = targetRow * GRID.columns + targetCol;

  const itemMap = new Map(
    getAllItems().map(item => [item.id, item])
  );

  const remainingOrder = DESK.order.filter(v => v !== id);
  const occupied = new Set();

  let cursor = 0;
  let insertIndex = remainingOrder.length;

  for (let i = 0; i < remainingOrder.length; i++) {
    const otherId = remainingOrder[i];
    const item = itemMap.get(otherId);

    if (!item || !item.el) continue;
    if (item.type === 'app' && isFolderMember(otherId)) continue;

    const size = getItemSize(item);
    const slot = findDesktopGridSlot(size, occupied, cursor);

    if (!slot) continue;

    const { col, row } = slot;
    const itemStart = row * GRID.columns + col;

    let targetInside = false;

    for (let yy = row; yy < row + size.rows; yy++) {
      for (let xx = col; xx < col + size.cols; xx++) {
        if (yy * GRID.columns + xx === targetCell) {
          targetInside = true;
          break;
        }
      }

      if (targetInside) break;
    }

    if (targetCell <= itemStart || targetInside) {
      insertIndex = i;
      break;
    }

    occupyDesktopGrid(
      col,
      row,
      size.cols,
      size.rows,
      occupied
    );

    cursor = row * GRID.columns + col + size.cols;
  }

  const newOrder = [...remainingOrder];
  newOrder.splice(insertIndex, 0, id);

  DESK.order = newOrder;
}

/* =================================
   拖动中
================================= */

function moveDesktopDrag(e) {
  if (!DESK.editing || !DESK.dragging) return;

  const drag = DESK.dragging;
  const el = drag.el;
  const rect = desktop.getBoundingClientRect();

  if (Math.hypot(
    e.clientX - drag.pointerStartX,
    e.clientY - drag.pointerStartY
  ) < 5) {
    return;
  }

  let x = e.clientX - rect.left - drag.offsetX;
  let y = e.clientY - rect.top - drag.offsetY;

  x = Math.max(0, Math.min(x, rect.width - el.offsetWidth));
  y = Math.max(0, y);

  DESK.moved = true;

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  clearFolderTarget();

  // 根据当前拖动位置重新安排顺序
  reorderDesktopItem(drag.id, x, y);

  // 让其他图标和组件重新寻找可用网格
  arrangeDesktop(true);

  // 正在拖动的项目仍然跟随手指
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  // 应用图标之间仍然支持创建文件夹
  if (!el.classList.contains('app-icon')) return;

  const centerX = e.clientX;
  const centerY = e.clientY;

  const target = getApps().find(app => {
    if (app === el || isFolderMember(getAppId(app))) return false;

    const r = app.getBoundingClientRect();

    return centerX >= r.left &&
      centerX <= r.right &&
      centerY >= r.top &&
      centerY <= r.bottom;
  });

  if (target) {
    target.classList.add('desktop-drop-target');
    DESK.folderTarget = target;

    DESK.folderTimer = setTimeout(() => {
      if (!DESK.dragging || !DESK.folderTarget) return;

      createDesktopFolder(
        getAppId(el),
        getAppId(DESK.folderTarget)
      );

      DESK.dragging = null;
      el.classList.remove('dragging');
      clearFolderTarget();
    }, 650);
  }
}

/* =================================
   拖动结束
================================= */

function finishDesktopDrag() {
  clearTimeout(DESK.timer);
  DESK.timer = null;

  if (!DESK.dragging) {
    clearFolderTarget();
    return;
  }

  const drag = DESK.dragging;
  const el = drag.el;

  el.classList.remove('dragging');

  clearFolderTarget();

  DESK.dragging = null;
  DESK.anchor = null;

  arrangeDesktop();
  saveDesktop();
}

/* =================================
   桌面拖动事件
================================= */

if (desktop) {
  desktop.addEventListener('pointerdown', e => {
    const el = getDragItem(e);

    if (!el || e.target.closest('#desktopEditTools')) return;
    if (e.target.closest('.widget-delete')) return;

    DESK.moved = false;

    if (DESK.editing) {
      startDesktopDrag(el, e);
      return;
    }

    if (!el.classList.contains('app-icon')) return;

    const startX = e.clientX;
    const startY = e.clientY;

    DESK.dragStart = {
      x: startX,
      y: startY
    };

    DESK.timer = setTimeout(() => {
      enterDesktopEdit();

      startDesktopDrag(el, {
        clientX: startX,
        clientY: startY
      });
    }, 500);
  });

  desktop.addEventListener('pointermove', e => {
    if (DESK.timer && !DESK.dragging) {
      const start = DESK.dragStart;

      if (start && Math.hypot(
        e.clientX - start.x,
        e.clientY - start.y
      ) > 8) {
        clearTimeout(DESK.timer);
        DESK.timer = null;
      }
    }

    moveDesktopDrag(e);
  });

  desktop.addEventListener('pointerup', finishDesktopDrag);
  desktop.addEventListener('pointercancel', finishDesktopDrag);

  desktop.addEventListener('click', e => {
    if (DESK.editing) {
      const icon = e.target.closest('.app-icon');

      if (icon) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);

  desktop.addEventListener('contextmenu', e => {
    if (e.target.closest('.app-icon, .desktop-widget')) {
      e.preventDefault();
    }
  });
}

/* =================================
   小组件样式库
================================= */

