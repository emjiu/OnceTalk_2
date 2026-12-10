function openWorldBookForm(wbId = null) {
  editingWbId = wbId;
  
  const bindSelect = document.getElementById('formWbBindContact');
  bindSelect.innerHTML = '<option value="all">🌍 全局有效 (所有角色)</option>';
  contacts.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.innerText = '👤 仅针对角色: ' + c.name;
    bindSelect.appendChild(opt);
  });

  const titleEl = document.getElementById('wbFormTitle');
  const keywordInput = document.getElementById('formWbKeywords');
  const contentInput = document.getElementById('formWbContent');
  const posSelect = document.getElementById('formWbPosition');
  const triggerModeSelect = document.getElementById('formWbTriggerMode');
  const delBtn = document.getElementById('deleteWbBtn');

  if (wbId) {
    const wb = worldBooks.find(x => x.id === wbId);
    titleEl.innerText = '修改词条';
    keywordInput.value = wb.keywords ? wb.keywords.join(',') : '';
    contentInput.value = wb.content;
    posSelect.value = wb.position || 'system_after';
    triggerModeSelect.value = wb.triggerMode || 'keyword';
    bindSelect.value = wb.bindContactId || 'all';
    delBtn.style.display = 'block';
  } else {
    titleEl.innerText = '添加词条';
    keywordInput.value = '';
    contentInput.value = '';
    posSelect.value = 'system_after';
    triggerModeSelect.value = 'keyword';
    bindSelect.value = 'all';
    delBtn.style.display = 'none';
  }
  
  toggleWbTriggerMode();
  openView('worldBookFormView');
}

function saveWorldBook() {
  const triggerMode = document.getElementById('formWbTriggerMode').value;
  const bindContactId = document.getElementById('formWbBindContact').value;
  const keywordStr = document.getElementById('formWbKeywords').value.trim();
  const content = document.getElementById('formWbContent').value.trim();
  const position = document.getElementById('formWbPosition').value;

  if (!content) return alert('请填写插入内容！');
  if (triggerMode === 'keyword' && !keywordStr) return alert('关键词触发模式下，必须填写关键词！');
  
  let keywords = [];
  if (triggerMode === 'keyword') {
    keywords = keywordStr.replace(/，/g, ',').split(',').map(k => k.trim()).filter(k => k);
  }

  if (editingWbId) {
    const wb = worldBooks.find(x => x.id === editingWbId);
    wb.triggerMode = triggerMode;
    wb.bindContactId = bindContactId;
    wb.keywords = keywords;
    wb.content = content;
    wb.position = position;
  } else {
    worldBooks.push({
      id: 'wb_' + Date.now(),
      triggerMode: triggerMode,
      bindContactId: bindContactId,
      keywords: keywords,
      content: content,
      position: position
    });
  }
  saveWorldBooks();
  openView('worldBookMainView');
}

function deleteWorldBook() {
  if(confirm('确定要删除这个词条吗？')) {
    worldBooks = worldBooks.filter(wb => wb.id !== editingWbId);
    saveWorldBooks();
    openView('worldBookMainView');
  }
}
