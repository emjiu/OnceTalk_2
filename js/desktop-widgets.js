const DESK_WIDGET_TYPES = [
  {
    type: 'profile',
    name: '个人主页',
    description: '大尺寸个人资料卡片',
    size: '4 列 · 3 行'
  },
  {
    type: 'number',
    name: '数字卡片',
    description: '数字与文字信息',
    size: '2 列 · 2 行'
  },
  {
    type: 'horizontal',
    name: '横向资料卡',
    description: '图片与文字组合',
    size: '4 列 · 2 行'
  },
  {
    type: 'photo',
    name: '照片组件',
    description: '正方形纯照片展示',
    size: '2 列 · 2 行'
  },
  {
    type: 'grid',
    name: '四宫格卡片',
    description: '图片与文字组合布局',
    size: '4 列 · 2 行'
  }
];

function createWidgetData(type) {
  return {
    id: 'widget_' + Date.now() + '_' +
      Math.random().toString(36).slice(2, 7),
    type,
    title: 'Your Name',
    subtitle: '@your_id',
    text1: '写下你的个性签名',
    text2: '喜欢的事情',
    text3: '来自某个地方',
    number: '26',
    image: '',
    cover: '',
    customStyle: null
  };
}

function getWidgetGalleryPreview(type) {
  const previews = {
    profile: `
      <div class="wg-preview-profile">
        <div class="wg-preview-cover"></div>
        <div class="wg-preview-avatar"></div>
        <b>Your Name</b>
        <small>@your_id</small>
        <span>个人主页介绍</span>
      </div>
    `,
    number: `
      <div class="wg-preview-number">
        <small>MY NUMBER</small>
        <strong>26</strong>
        <span>Some title</span>
      </div>
    `,
    horizontal: `
      <div class="wg-preview-horizontal">
        <div class="wg-preview-image"></div>
        <div>
          <b>Your Name</b>
          <small>@your_id</small>
          <hr>
          <small>Some information</small>
        </div>
      </div>
    `,
    photo: `
      <div class="wg-preview-photo"></div>
    `,
    grid: `
      <div class="wg-preview-grid">
        <span>TEXT</span>
        <div></div>
        <span>INFO</span>
        <span>HELLO</span>
      </div>
    `
  };

  return previews[type] || '';
}

function openDesktopWidgetGallery() {
  if (!desktop || !widgetLayer) return;

  enterDesktopEdit();

  const editor = document.getElementById('desktopWidgetEditor');

  if (!editor) {
    alert('找不到 desktopWidgetEditor，请检查 HTML。');
    return;
  }

  editor.innerHTML = `
    <div class="widget-editor-panel widget-gallery-panel">
      <div class="widget-editor-heading">
        <h2>添加小组件</h2>
        <button type="button" id="closeWidgetGallery">×</button>
      </div>

      <p class="widget-gallery-desc">选择一个样式添加到桌面</p>

      <div class="widget-gallery-list">
        ${DESK_WIDGET_TYPES.map(item => `
          <button
            type="button"
            class="widget-gallery-item"
            data-add-widget="${item.type}"
          >
            <div class="widget-gallery-preview">
              ${getWidgetGalleryPreview(item.type)}
            </div>
            <div class="widget-gallery-info">
              <b>${item.name}</b>
              <span>${item.description}</span>
              <small>${item.size}</small>
            </div>
            <span class="widget-gallery-plus">＋</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  editor.classList.add('show');

  editor.querySelector('#closeWidgetGallery').onclick = () => {
    editor.classList.remove('show');
  };

  editor.querySelectorAll('[data-add-widget]').forEach(button => {
    button.onclick = () => {
      const type = button.dataset.addWidget;
      const data = createWidgetData(type);

      DESK.widgets.push(data);
      DESK.order.push(data.id);

      saveDesktop();
      renderDesktopWidgets();

      editor.classList.remove('show');
      enterDesktopEdit();
    };
  });
}

/* =================================
   小组件编辑器辅助
================================= */

function getWidgetTypeName(type) {
  const item = DESK_WIDGET_TYPES.find(v => v.type === type);
  return item?.name || '小组件';
}

function widgetInput(id, label, value, placeholder = '') {
  return `
    <label>${label}</label>
    <input
      id="${id}"
      value="${escapeDesk(value)}"
      placeholder="${escapeDesk(placeholder)}"
    >
  `;
}

function widgetTextarea(id, label, value, placeholder = '') {
  return `
    <label>${label}</label>
    <textarea
      id="${id}"
      placeholder="${escapeDesk(placeholder)}"
    >${escapeDesk(value)}</textarea>
  `;
}

function widgetFile(id, label, currentImage) {
  return `
    <label>${label}</label>
    <input type="file" id="${id}" accept="image/*">
    ${currentImage
      ? '<small class="widget-image-hint">已设置图片，不重新选择则保留原图</small>'
      : ''}
  `;
}

function readWidgetImage(input) {
  return new Promise((resolve, reject) => {
    const file = input?.files?.[0];

    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error('图片读取失败'));

    reader.onload = e => {
      const img = new Image();

      img.onerror = () => reject(new Error('图片格式无法读取'));

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 900;
        const scale = Math.min(
          1,
          max / Math.max(img.width, img.height)
        );

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

/* =================================
   编辑已有小组件
================================= */

function addDesktopWidget(id) {
  const data = DESK.widgets.find(w => w.id === id);
  if (!data) return;

  const editor = document.getElementById('desktopWidgetEditor');
  if (!editor) return;

  let fields = '';

  if (data.type === 'profile') {
    fields = `
      ${widgetInput('wTitle', '名字 / 标题', data.title)}
      ${widgetInput('wSubtitle', '副标题 / ID', data.subtitle)}
      ${widgetTextarea('wText1', '个性签名', data.text1)}
      ${widgetInput('wText3', '位置 / 来自', data.text3)}
      ${widgetFile('wImage', '上传头像', data.image)}
      ${widgetFile('wCover', '上传顶部背景照片', data.cover)}
    `;
  }

  if (data.type === 'number') {
    fields = `
      ${widgetInput('wSubtitle', '顶部小标题', data.subtitle)}
      ${widgetInput('wNumber', '显示数字', data.number)}
      ${widgetInput('wTitle', '主标题', data.title)}
      ${widgetInput('wText1', '补充文字', data.text1)}
    `;
  }

  if (data.type === 'horizontal') {
    fields = `
      ${widgetInput('wTitle', '名字 / 标题', data.title)}
      ${widgetInput('wSubtitle', '副标题', data.subtitle)}
      ${widgetInput('wText1', '文字内容一', data.text1)}
      ${widgetInput('wText2', '文字内容二', data.text2)}
      ${widgetFile('wImage', '上传图片', data.image)}
    `;
  }

  if (data.type === 'photo') {
    fields = `
      <div class="widget-photo-editor-preview">
        ${data.image
          ? `<img src="${data.image}" alt="当前照片">`
          : '<span>＋</span>'}
      </div>
      ${widgetFile('wImage', '更换照片', data.image)}
    `;
  }

  if (data.type === 'grid') {
    fields = `
      ${widgetInput('wTitle', '标题', data.title)}
      ${widgetInput('wText1', '文字内容一', data.text1)}
      ${widgetInput('wText2', '文字内容二', data.text2)}
      ${widgetInput('wText3', '文字内容三', data.text3)}
      ${widgetFile('wImage', '上传图片', data.image)}
    `;
  }

  editor.innerHTML = `
    <div class="widget-editor-panel">
      <div class="widget-editor-heading">
        <h2>编辑${getWidgetTypeName(data.type)}</h2>
        <button type="button" id="closeWidgetEditor">×</button>
      </div>

      <div class="widget-editor-fields">
        ${fields}
      </div>

      <button type="button" id="saveWidgetBtn">保存修改</button>

      <button
        type="button"
        id="restoreWidgetStyleBtn"
        class="widget-restore-style"
      >恢复原生样式</button>

      <button
        type="button"
        id="deleteWidgetBtn"
        class="widget-delete"
      >删除组件</button>

      <button
        type="button"
        id="cancelWidgetBtn"
        class="widget-cancel"
      >取消</button>
    </div>
  `;

  editor.classList.add('show');

  const closeEditor = () => {
    editor.classList.remove('show');
  };

  editor.querySelector('#closeWidgetEditor').onclick = closeEditor;
  editor.querySelector('#cancelWidgetBtn').onclick = closeEditor;

  // 保存修改
  editor.querySelector('#saveWidgetBtn').onclick = async () => {
    const saveButton = editor.querySelector('#saveWidgetBtn');

    saveButton.disabled = true;
    saveButton.textContent = '保存中…';

    try {
      const imageInput = editor.querySelector('#wImage');
      const coverInput = editor.querySelector('#wCover');

      const newImage = await readWidgetImage(imageInput);
      const newCover = await readWidgetImage(coverInput);

      if (newImage !== null) data.image = newImage;
      if (newCover !== null) data.cover = newCover;

      if (data.type !== 'photo') {
        [
          'wTitle',
          'wSubtitle',
          'wText1',
          'wText2',
          'wText3',
          'wNumber'
        ].forEach(fieldId => {
          const input = editor.querySelector('#' + fieldId);

          if (input) {
            const key = fieldId.replace('w', '').toLowerCase();
            data[key] = input.value;
          }
        });
      }

      saveDesktop();
      renderDesktopWidgets();
      closeEditor();
      enterDesktopEdit();
    } catch (error) {
      alert(error.message || '图片保存失败，请重试');

      saveButton.disabled = false;
      saveButton.textContent = '保存修改';
    }
  };

  // 恢复原生样式
  editor.querySelector('#restoreWidgetStyleBtn').onclick = () => {
    restoreDesktopWidgetNativeStyle(data.id);
    closeEditor();
  };

  // 删除组件
  editor.querySelector('#deleteWidgetBtn').onclick = () => {
    if (!confirm('确定删除这个小组件吗？')) return;

    DESK.widgets = DESK.widgets.filter(w => w.id !== data.id);
    DESK.order = DESK.order.filter(v => v !== data.id);

    delete DESK.positions[data.id];

    saveDesktop();
    renderDesktopWidgets();
    closeEditor();

    enterDesktopEdit();
  };
}

/* =================================
   恢复原生样式
================================= */

function restoreDesktopWidgetNativeStyle(id) {
  const widget = DESK.widgets.find(w => w.id === id);
  if (!widget) return;

  widget.customStyle = null;
  widget.style = null;

  saveDesktop();
  renderDesktopWidgets();
  arrangeDesktop();

  enterDesktopEdit();
}

/* =================================
   HTML 特殊字符处理
================================= */

function escapeDesk(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

/* =================================
   绘制桌面组件
================================= */

function renderDesktopWidgets() {
  if (!widgetLayer) return;

  widgetLayer.innerHTML = '';

  DESK.widgets.forEach(w => {
    const el = document.createElement('div');

    el.className = `desktop-widget widget-${w.type}`;
    el.dataset.widgetId = w.id;

    const image = w.image || '';
    const cover = w.cover || image;

    if (w.type === 'profile') {
      el.innerHTML = `
        <div class="widget-cover" style="background-image:url('${cover}')"></div>
        <div class="widget-profile-content">
          ${image ? `<img class="widget-avatar" src="${image}">` : ''}
          <h3>${escapeDesk(w.title)}</h3>
          <p>${escapeDesk(w.subtitle)}</p>
          <p>${escapeDesk(w.text1)}</p>
          <p>📍 ${escapeDesk(w.text3)}</p>
        </div>
      `;
    }

    if (w.type === 'number') {
      el.innerHTML = `
        <p>${escapeDesk(w.subtitle)}</p>
        <strong>${escapeDesk(w.number)}</strong>
        <p>${escapeDesk(w.title)}</p>
        <p>${escapeDesk(w.text1)}</p>
      `;
    }

    if (w.type === 'horizontal') {
      el.innerHTML = `
        ${image ? `<img src="${image}">` : ''}
        <div class="widget-lines">
          <b>${escapeDesk(w.title)}</b><br>
          ${escapeDesk(w.subtitle)}<hr>
          ${escapeDesk(w.text1)}<hr>
          ${escapeDesk(w.text2)}
        </div>
      `;
    }

    if (w.type === 'photo') {
      el.innerHTML = image
        ? `<img class="widget-photo-image" src="${image}" alt="照片">`
        : `<div class="widget-photo-empty">＋</div>`;
    }

    if (w.type === 'grid') {
      el.innerHTML = `
        <span>${escapeDesk(w.text1)}</span>
        ${image ? `<img src="${image}">` : ''}
        <span>${escapeDesk(w.text2)}</span>
        <span>${escapeDesk(w.text3)}</span>
        <span>${escapeDesk(w.title)}</span>
      `;
    }

    el.addEventListener('click', e => {
      if (!DESK.moved) {
        e.stopPropagation();
        addDesktopWidget(w.id);
      }
    });

    widgetLayer.appendChild(el);
  });

  arrangeDesktop();
}

