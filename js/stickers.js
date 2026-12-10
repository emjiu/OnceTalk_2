/* OnceTalk 表情包：分组管理、照片/图链导入、AI 可调用表情包 */
let onceStickers = [];
let onceStickerGroups = [];
let pendingStickerItems = [];
let currentStickerGroupId = null;
let stickerTargetGroupId = null;
let editingStickerGroupId = null;
let stickerSelectedContactIds = [];
let stickerAllContacts = true;
let stickerEditingExisting = false;
let stickerReturnView = 'stickerView';
let stickerEditReturnView = 'stickerAddView';
let stickerHomeReturnView = 'myHomeView';

const STICKER_DATA_KEY = 'oncetalk_stickers_v1';
const STICKER_GROUP_KEY = 'oncetalk_sticker_groups_v1';

function loadStickerData() {
  try {
    onceStickers = JSON.parse(localStorage.getItem(STICKER_DATA_KEY) || '[]');
    onceStickerGroups = JSON.parse(localStorage.getItem(STICKER_GROUP_KEY) || 'null');
  } catch (error) {
    onceStickers = [];
    onceStickerGroups = null;
  }
  if (!Array.isArray(onceStickers)) onceStickers = [];
  if (!Array.isArray(onceStickerGroups) || !onceStickerGroups.length) {
    onceStickerGroups = [
      { id: 'stg_daily', name: '日常', all: true, contactIds: [] },
      { id: 'stg_funny', name: '搞笑', all: true, contactIds: [] },
      { id: 'stg_cute', name: '可爱', all: true, contactIds: [] }
    ];
    saveStickerData();
  }
  renderStickerHome();
}

function saveStickerData() {
  try {
    localStorage.setItem(STICKER_DATA_KEY, JSON.stringify(onceStickers));
    localStorage.setItem(STICKER_GROUP_KEY, JSON.stringify(onceStickerGroups));
    return true;
  } catch (error) {
    alert('表情包保存失败，可能是浏览器存储空间不足。可以先删除不需要的图片再试。');
    return false;
  }
}

function openStickerView() {
  const activeView = document.querySelector('.view.active');
  if (activeView && !activeView.id.startsWith('sticker')) {
    stickerHomeReturnView = activeView.id;
  }
  currentStickerGroupId = null;
  renderStickerHome();
  openView('stickerView');
}

function closeStickerHomeView() {
  openView(stickerHomeReturnView || 'myHomeView');
}

function renderStickerHome() {
  const groupList = document.getElementById('stickerGroupList');
  const allGrid = document.getElementById('stickerAllGrid');
  if (!groupList || !allGrid) return;
  groupList.innerHTML = '';
  allGrid.innerHTML = '';

  onceStickerGroups.forEach(group => {
    const items = onceStickers.filter(item => item.groupId === group.id);
    const card = document.createElement('div');
    card.className = 'sticker-group-card';
    const cover = document.createElement('div');
    cover.className = 'sticker-group-cover';
    if (items[0]?.src) {
      const img = document.createElement('img');
      img.src = items[0].src;
      img.alt = '';
      cover.appendChild(img);
    } else {
      cover.textContent = '▧';
    }
    const info = document.createElement('div');
    info.className = 'sticker-group-info';
    const name = document.createElement('div');
    name.className = 'sticker-group-name';
    name.textContent = group.name;
    const meta = document.createElement('div');
    meta.className = 'sticker-group-meta';
    meta.textContent = `${items.length} 个表情包 · ${group.all ? '全部联系人可用' : `${(group.contactIds || []).length} 位联系人可用`}`;
    const arrow = document.createElement('div');
    arrow.className = 'sticker-group-arrow';
    arrow.textContent = '›';
    info.append(name, meta);
    card.append(cover, info, arrow);
    card.addEventListener('click', () => openStickerGroup(group.id));
    groupList.appendChild(card);
  });

  onceStickers.forEach(item => allGrid.appendChild(createStickerCard(item)));
  if (!onceStickers.length) {
    const empty = document.createElement('div');
    empty.className = 'sticker-empty';
    empty.textContent = '还没有表情包，点击右上角＋添加';
    allGrid.appendChild(empty);
  }
  const count = document.getElementById('stickerTotalCount');
  if (count) count.textContent = `${onceStickers.length} 个`;
}

function createStickerCard(item) {
  const card = document.createElement('div');
  card.className = 'sticker-item-card';
  const img = document.createElement('img');
  img.src = item.src;
  img.alt = item.name || '表情包';
  const name = document.createElement('div');
  name.className = 'sticker-item-name';
  name.textContent = item.name || '未命名表情包';
  card.append(img, name);
  card.addEventListener('click', () => editStickerItem(item.id));
  return card;
}

function openStickerGroup(id) {
  currentStickerGroupId = id;
  const group = onceStickerGroups.find(item => item.id === id);
  if (!group) return;
  document.getElementById('stickerGroupDetailTitle').textContent = group.name;
  const allowedNames = (group.contactIds || []).map(cid => {
    const contact = contacts.find(item => String(item.id) === String(cid));
    return contact ? (contact.remark || contact.name) : '';
  }).filter(Boolean);
  document.getElementById('stickerGroupPermission').textContent = group.all
    ? '使用权限：全部联系人都可以使用这个分组。'
    : `使用权限：${allowedNames.join('、') || '尚未选择联系人'}`;
  const grid = document.getElementById('stickerGroupDetailGrid');
  grid.innerHTML = '';
  const items = onceStickers.filter(item => item.groupId === id);
  items.forEach(item => grid.appendChild(createStickerCard(item)));
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'sticker-empty';
    empty.textContent = '这个分组还没有表情包';
    grid.appendChild(empty);
  }
  openView('stickerGroupDetailView');
}

function openStickerAddView(groupId = null) {
  const activeView = document.querySelector('.view.active');
  stickerReturnView = activeView ? activeView.id : 'stickerView';
  pendingStickerItems = [];
  stickerEditingExisting = false;
  stickerTargetGroupId = groupId || currentStickerGroupId || (onceStickerGroups[0] && onceStickerGroups[0].id) || null;
  const photoInput = document.getElementById('stickerPhotoInput');
  if (photoInput) photoInput.value = '';
  document.getElementById('stickerUrlInput').value = '';
  document.getElementById('stickerPhotoPreview').innerHTML = '';
  document.getElementById('stickerUrlPreview').innerHTML = '';
  openView('stickerAddView');
}

function closeStickerAddView() {
  openView(stickerReturnView || 'stickerView');
}

function closeStickerEditView() {
  openView(stickerEditReturnView || 'stickerAddView');
}

function readStickerFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const original = reader.result;
      // 小图保留原格式（包括透明 PNG/GIF）；大图压缩为 WebP，降低本地存储占用。
      if (file.size < 700 * 1024 || !/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
        resolve(original);
        return;
      }
      const image = new Image();
      image.onload = () => {
        const max = 640;
        const ratio = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/webp', 0.82);
        resolve(compressed.startsWith('data:image/webp') ? compressed : original);
      };
      image.onerror = () => resolve(original);
      image.src = original;
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById('stickerPhotoInput').addEventListener('change', async event => {
  const files = Array.from(event.target.files || []);
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    try {
      const src = await readStickerFile(file);
      pendingStickerItems.push({ src, name: file.name.replace(/\.[^.]+$/, ''), source: 'photo' });
    } catch (error) {
      console.warn('表情包图片读取失败', error);
    }
  }
  renderStickerImportPreviews();
  event.target.value = '';
});

function addStickerUrls() {
  const raw = document.getElementById('stickerUrlInput').value;
  const urls = raw.split(/[\n\r\s]+/).map(value => value.trim()).filter(Boolean);
  let added = 0;
  urls.forEach(url => {
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) return;
      const fileName = decodeURIComponent(parsed.pathname.split('/').pop() || '');
      const name = fileName.replace(/\.[^.]+$/, '').replace(/[-_+]/g, ' ').trim();
      pendingStickerItems.push({ src: parsed.href, name, source: 'url' });
      added++;
    } catch (error) { /* 忽略无效图链 */ }
  });
  renderStickerImportPreviews();
  if (!added) alert('没有识别到有效的 http/https 图片链接。');
}

function renderStickerImportPreviews() {
  const photoBox = document.getElementById('stickerPhotoPreview');
  const urlBox = document.getElementById('stickerUrlPreview');
  photoBox.innerHTML = '';
  urlBox.innerHTML = '';
  pendingStickerItems.forEach(item => {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.name || '待添加表情包';
    img.onerror = () => { img.style.opacity = '.25'; };
    (item.source === 'url' ? urlBox : photoBox).appendChild(img);
  });
}

function continueStickerEdit() {
  if (!pendingStickerItems.length) {
    alert('请先选择照片或添加图链。');
    return;
  }
  stickerEditingExisting = false;
  stickerEditReturnView = 'stickerAddView';
  renderStickerEditList();
  openView('stickerEditView');
}

function fillStickerGroupSelect(selectedId) {
  const select = document.getElementById('stickerTargetGroup');
  select.innerHTML = '';
  onceStickerGroups.forEach(group => {
    const option = document.createElement('option');
    option.value = group.id;
    option.textContent = group.name;
    select.appendChild(option);
  });
  if (selectedId && onceStickerGroups.some(group => group.id === selectedId)) select.value = selectedId;
}

function renderStickerEditList() {
  fillStickerGroupSelect(stickerTargetGroupId);
  const list = document.getElementById('stickerEditList');
  list.innerHTML = '';
  pendingStickerItems.forEach((item, index) => {
    const card = document.createElement('section');
    card.className = 'sticker-edit-item';
    const img = document.createElement('img');
    img.className = 'sticker-edit-image';
    img.src = item.src;
    const title = document.createElement('div');
    title.className = 'sticker-form-title';
    title.textContent = '表情包名称';
    const row = document.createElement('div');
    row.className = 'sticker-edit-row';
    const input = document.createElement('input');
    input.className = 'sticker-text-input';
    input.value = item.name || '';
    input.placeholder = '例如：无语、开心、收到';
    input.addEventListener('input', () => { pendingStickerItems[index].name = input.value; });
    const remove = document.createElement('button');
    remove.className = 'sticker-edit-remove';
    remove.textContent = '删除';
    remove.addEventListener('click', () => {
      pendingStickerItems.splice(index, 1);
      renderStickerEditList();
    });
    row.append(input, remove);
    card.append(img, title, row);
    list.appendChild(card);
  });
}

function saveStickerItems() {
  if (!pendingStickerItems.length) {
    alert('没有需要保存的表情包。');
    return;
  }
  const groupId = document.getElementById('stickerTargetGroup').value || onceStickerGroups[0]?.id || null;
  const oldStickers = onceStickers;
  onceStickers = [...onceStickers];
  pendingStickerItems.forEach(item => {
    const name = (item.name || '').trim() || '未命名表情包';
    if (item.existingId) {
      const target = onceStickers.find(sticker => sticker.id === item.existingId);
      if (target) {
        target.name = name;
        target.groupId = groupId;
        target.src = item.src;
      }
    } else {
      onceStickers.push({ id: 'stk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name, src: item.src, groupId });
    }
  });
  if (!saveStickerData()) {
    onceStickers = oldStickers;
    return;
  }
  pendingStickerItems = [];
  stickerEditingExisting = false;
  if (currentStickerGroupId && onceStickerGroups.some(group => group.id === currentStickerGroupId)) openStickerGroup(currentStickerGroupId);
  else openStickerView();
}

function editStickerItem(id) {
  const item = onceStickers.find(sticker => sticker.id === id);
  if (!item) return;
  pendingStickerItems = [{ ...item, existingId: item.id, source: 'existing' }];
  stickerTargetGroupId = item.groupId;
  stickerEditingExisting = true;
  const activeView = document.querySelector('.view.active');
  stickerEditReturnView = activeView ? activeView.id : 'stickerView';
  renderStickerEditList();
  openView('stickerEditView');
}

function openStickerGroupModal(id = null) {
  editingStickerGroupId = id;
  const group = id ? onceStickerGroups.find(item => item.id === id) : null;
  document.getElementById('stickerGroupModalTitle').textContent = group ? '编辑分组' : '新建分组';
  document.getElementById('stickerGroupNameInput').value = group ? group.name : '';
  stickerAllContacts = group ? !!group.all : true;
  stickerSelectedContactIds = group ? [...(group.contactIds || [])] : [];
  document.getElementById('stickerDeleteGroupBtn').style.display = group ? 'block' : 'none';
  renderStickerContactChoices();
  document.getElementById('stickerGroupModal').classList.add('show');
}

function closeStickerGroupModal() {
  document.getElementById('stickerGroupModal').classList.remove('show');
}

function renderStickerContactChoices() {
  const box = document.getElementById('stickerContactChoices');
  box.innerHTML = '';
  (contacts || []).forEach(contact => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sticker-contact-chip' + (stickerSelectedContactIds.includes(contact.id) ? ' selected' : '');
    button.textContent = contact.remark || contact.name || '未命名联系人';
    button.addEventListener('click', () => {
      stickerAllContacts = false;
      stickerSelectedContactIds = stickerSelectedContactIds.includes(contact.id)
        ? stickerSelectedContactIds.filter(id => id !== contact.id)
        : [...stickerSelectedContactIds, contact.id];
      renderStickerContactChoices();
    });
    box.appendChild(button);
  });
  const allButton = document.getElementById('stickerAllContactsBtn');
  allButton.style.background = stickerAllContacts ? '#222' : '#ededed';
  allButton.style.color = stickerAllContacts ? '#fff' : '#333';
}

function toggleStickerAllContacts() {
  stickerAllContacts = !stickerAllContacts;
  if (stickerAllContacts) stickerSelectedContactIds = [];
  renderStickerContactChoices();
}

function saveStickerGroup() {
  const name = document.getElementById('stickerGroupNameInput').value.trim();
  if (!name) {
    alert('请填写分组名称。');
    return;
  }
  const groupData = { name, all: stickerAllContacts, contactIds: stickerAllContacts ? [] : [...stickerSelectedContactIds] };
  if (editingStickerGroupId) {
    const group = onceStickerGroups.find(item => item.id === editingStickerGroupId);
    if (group) Object.assign(group, groupData);
  } else {
    onceStickerGroups.push({ id: 'stg_' + Date.now().toString(36), ...groupData });
  }
  if (!saveStickerData()) return;
  closeStickerGroupModal();
  renderStickerHome();
  if (currentStickerGroupId) openStickerGroup(currentStickerGroupId);
}

function deleteStickerGroup() {
  if (!editingStickerGroupId) return;
  if (!confirm('确定删除这个分组吗？分组内表情包会保留在全部表情包中。')) return;
  onceStickerGroups = onceStickerGroups.filter(group => group.id !== editingStickerGroupId);
  onceStickers.forEach(item => { if (item.groupId === editingStickerGroupId) item.groupId = null; });
  if (!saveStickerData()) return;
  currentStickerGroupId = null;
  closeStickerGroupModal();
  openStickerView();
}

function getStickersForContact(contactId) {
  return onceStickers.filter(sticker => {
    const group = onceStickerGroups.find(item => item.id === sticker.groupId);
    if (!group) return false;
    return group.all || (group.contactIds || []).some(id => String(id) === String(contactId));
  });
}

function findStickerById(id) {
  return onceStickers.find(sticker => sticker.id === id) || null;
}

// 解析模型回复中的表情包标记，并校验联系人是否有权使用该分组。
function parseStickerReplySegments(reply, contactId) {
  const available = getStickersForContact(contactId);
  const allowed = new Map(available.map(item => [String(item.id), item]));
  const regex = /\[\[STICKER:([^\]]+)\]\]/g;
  const result = [];
  let cursor = 0;
  let match;
  const pushText = text => {
    const clean = text.trim();
    if (!clean) return;
    const pieces = typeof intelligentSplit === 'function' ? intelligentSplit(clean) : [clean];
    pieces.forEach(piece => { if (piece.trim()) result.push({ type: 'text', text: piece.trim() }); });
  };
  while ((match = regex.exec(String(reply || ''))) !== null) {
    pushText(String(reply).slice(cursor, match.index));
    const sticker = allowed.get(match[1].trim());
    if (sticker) result.push({ type: 'sticker', sticker });
    cursor = regex.lastIndex;
  }
  pushText(String(reply || '').slice(cursor));
  return result;
}

document.addEventListener('DOMContentLoaded', loadStickerData);
