function loadWorldBooks() {
  const data = localStorage.getItem('wechat_worldbooks');
  if (data) worldBooks = JSON.parse(data);
}

function saveWorldBooks() {
  localStorage.setItem('wechat_worldbooks', JSON.stringify(worldBooks));
}

function toggleWbTriggerMode() {
  const mode = document.getElementById('formWbTriggerMode').value;
  document.getElementById('wbKeywordGroup').style.display = mode === 'always' ? 'none' : 'block';
}

function renderWorldBooks() {
  const container = document.getElementById('wbListContainer');
  container.innerHTML = '';
  
  if (worldBooks.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 30px; color: #999; font-size: 14px;">暂无世界书词条，点击右上角添加</div>';
    return;
  }

  worldBooks.forEach(wb => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openWorldBookForm(wb.id);

    const icon = document.createElement('div');
    icon.className = 'avatar';
    icon.style.background = '#000'; // 黑白灰阶化
    icon.style.fontSize = '14px';
    icon.innerText = 'W';

    let bindName = '🌍全局';
    if (wb.bindContactId && wb.bindContactId !== 'all') {
      let c = contacts.find(x => x.id === wb.bindContactId);
      bindName = c ? `👤 ${c.name}` : '👤 已删角色';
    }
    let triggerModeName = wb.triggerMode === 'always' ? '⚡常驻' : '🔑关键词';
    
    // 黑白灰阶化的标签
    let tagsHTML = `<span style="font-size:10px; background:#eee; color:#000; padding:2px 4px; border-radius:4px; border:1px solid #ccc;">${bindName}</span>
                    <span style="font-size:10px; background:#f5f5f5; color:#333; padding:2px 4px; border-radius:4px; border:1px solid #ccc;">${triggerModeName}</span>`;
    
    let keyHTML = wb.triggerMode === 'always' ? '(全部消息强制注入)' : wb.keywords.join(', ');

    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${tagsHTML} <span style="font-size:15px;">${keyHTML}</span></div><div class="desc">${wb.content}</div>`;

    item.appendChild(icon);
    item.appendChild(info);
    container.appendChild(item);
  });
}

