function loadContacts() {
  const data = localStorage.getItem('wechat_contacts');
  if (data) {
    contacts = JSON.parse(data);
    contacts.forEach(c => {
      if (c.showInChat === undefined) {
          c.showInChat = true; 
      }
    });
  } else {
    contacts = [{
      id: 'default_1',
      name: '小助手',
      persona: '你是一个热心的AI助理，用简短友好的语言回答问题。',
      greeting: '你好！我是小助手，请问有什么可以帮您？',
      avatar: '',
      showInChat: true, 
      history: [{ sender: 'bot', text: '你好！我是小助手，请问有什么可以帮您？' }]
    }];
    saveContacts();
  }
}

function saveContacts() {
  localStorage.setItem('wechat_contacts', JSON.stringify(contacts));
}

function openSelectContactView() {
  const container = document.getElementById('selectContactListContainer');
  container.innerHTML = '';
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    
    item.onclick = () => {
        const target = contacts.find(x => x.id === c.id);
        target.showInChat = true;
        saveContacts();
        renderChats();
        openView('wechatView');
    };
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    
    const info = document.createElement('div');
    info.className = 'info';
    const displayName = c.remark || c.name;
    info.innerHTML = `<div class="name">${displayName}</div><div class="desc">${c.persona}</div>`;
    
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
  openView('selectContactView');
}

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 200;
      let width = img.width, height = img.height;
      if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
      else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      tempAvatarBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('avatarPreview').src = tempAvatarBase64;
      document.getElementById('avatarPreview').style.display = 'block';
      document.getElementById('avatarPlaceholder').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function openContactForm(contactId = null) {
  editingContactId = contactId;
  const titleEl = document.getElementById('contactFormTitle');
  const nameInput = document.getElementById('formContactName');
  const personaInput = document.getElementById('formContactPersona');
  const greetingInput = document.getElementById('formContactGreeting');
  const avatarPreview = document.getElementById('avatarPreview');
  const avatarPlaceholder = document.getElementById('avatarPlaceholder');
  const goChatBtn = document.getElementById('goChatBtn');
  const delBtn = document.getElementById('deleteContactBtn');

  if (contactId) {
    const c = contacts.find(x => x.id === contactId);
    titleEl.innerText = '修改联系人资料';
    nameInput.value = c.name;
    personaInput.value = c.persona;
    greetingInput.value = c.greeting || '';
    tempAvatarBase64 = c.avatar || '';
    goChatBtn.style.display = 'block';
    delBtn.style.display = 'block';
  } else {
    titleEl.innerText = '添加新角色';
    nameInput.value = '';
    personaInput.value = '';
    greetingInput.value = '';
    tempAvatarBase64 = '';
    goChatBtn.style.display = 'none';
    delBtn.style.display = 'none';
  }
  
  if (tempAvatarBase64) {
    avatarPreview.src = tempAvatarBase64;
    avatarPreview.style.display = 'block';
    avatarPlaceholder.style.display = 'none';
  } else {
    avatarPreview.src = '';
    avatarPreview.style.display = 'none';
    avatarPlaceholder.style.display = 'block';
  }
  openView('contactFormView');
}

function saveContact() {
  const name = document.getElementById('formContactName').value.trim();
  const persona = document.getElementById('formContactPersona').value.trim();
  const greeting = document.getElementById('formContactGreeting').value.trim();

  if (!name || !persona) return alert('请填写名字和人设');

  if (editingContactId) {
    const c = contacts.find(x => x.id === editingContactId);
    c.name = name;
    c.persona = persona;
    c.greeting = greeting;
    c.avatar = tempAvatarBase64;
  } else {
    const newContact = {
      id: 'contact_' + Date.now(),
      name: name,
      persona: persona,
      greeting: greeting,
      avatar: tempAvatarBase64,
      showInChat: false, 
      history: []
    };
    if (greeting) newContact.history.push({ sender: 'bot', text: greeting });
    contacts.push(newContact);
  }
  saveContacts();
  switchTab('contacts'); 
  openView('wechatView');
}

function goToChatFromForm() {
  if (editingContactId) {
      const target = contacts.find(x => x.id === editingContactId);
      if (target) {
          target.showInChat = true;
          saveContacts();
      }
      openChatRoom(editingContactId);
  }
}

function deleteContact() {
  if(confirm('确定要删除这个角色吗？')) {
    contacts = contacts.filter(c => c.id !== editingContactId);
    saveContacts();
    switchTab('contacts');
    openView('wechatView');
  }
}

function renderContacts() {
  const container = document.getElementById('contactListContainer');
  container.innerHTML = '';
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openContactForm(c.id);
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    const info = document.createElement('div');
    info.className = 'info';
    
    const displayName = c.remark || c.name;
    info.innerHTML = `<div class="name">${displayName}</div><div class="desc">${c.persona}</div>`;
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
}

function renderChats() {
  const container = document.getElementById('chatListContainer');
  container.innerHTML = '';
  
  const activeChats = contacts.filter(c => c.showInChat === true);
  
  if (activeChats.length === 0) {
      container.innerHTML = '<div style="text-align:center; padding:40px 20px; color:#999; font-size:14px;">暂无消息，请点击右上角发起对话<br>或在通讯录中选择好友发送消息</div>';
      return;
  }

  activeChats.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.onclick = () => openChatRoom(c.id);
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    let lastMsg = '暂无消息';
    if (c.history.length > 0) lastMsg = c.history[c.history.length - 1].text;
    const info = document.createElement('div');
    info.className = 'info';
    
    const displayName = c.remark || c.name;
    info.innerHTML = `<div class="name">${displayName}</div><div class="desc">${lastMsg}</div>`;
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
}

function openChatSettingsView() {
    const contact = contacts.find(c => c.id === currentContactId);
    if (!contact) return;
    document.getElementById('chatRemarkInput').value = contact.remark || '';
    document.getElementById('chatMemoryTurnsInput').value = contact.memoryTurns || 20;
    openView('chatSettingsView');
}

function saveChatSettings() {
    const contact = contacts.find(c => c.id === currentContactId);
    if (!contact) return;
    
    contact.remark = document.getElementById('chatRemarkInput').value.trim();
    contact.memoryTurns = parseInt(document.getElementById('chatMemoryTurnsInput').value) || 20;
    
    saveContacts();
    
    document.getElementById('chatRoomTitle').innerText = contact.remark || contact.name;
    renderChats(); 
    renderContacts(); 
    openView('chatRoom');
}

function openChatRoom(contactId) {
  currentContactId = contactId;
  
  document.getElementById('msgInput').value = '';
  updateSendButtonState();
  
  const contact = contacts.find(c => c.id === contactId);
  document.getElementById('chatRoomTitle').innerText = contact.remark || contact.name; 
  renderMessages();
  openView('chatRoom');
}

function renderMessages() {
  const historyContainer = document.getElementById('chatHistory');
  historyContainer.innerHTML = '';
  const contact = contacts.find(c => c.id === currentContactId);
  const displayName = contact.remark || contact.name;

  contact.history.forEach(msg => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${msg.sender}`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'msg-avatar';
    
    if (msg.sender === 'user') {
      if (myProfile.avatar) {
          avatarDiv.innerHTML = `<img src="${myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
      } else {
          avatarDiv.innerText = myProfile.name ? myProfile.name.charAt(0) : '我';
      }
    } else {
      if (contact.avatar) {
          avatarDiv.innerHTML = `<img src="${contact.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
      } else {
          avatarDiv.innerText = displayName.charAt(0);
      }
    }

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'bubble';
    if (msg.stickerUrl) {
      bubbleDiv.classList.add('sticker-bubble');
      const stickerImg = document.createElement('img');
      stickerImg.className = 'sticker-message-image';
      stickerImg.src = msg.stickerUrl;
      stickerImg.alt = msg.text || '表情包';
      bubbleDiv.appendChild(stickerImg);
    } else {
      bubbleDiv.innerText = msg.text || '';
    }

    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(bubbleDiv);
    historyContainer.appendChild(msgDiv);
  });
  historyContainer.scrollTop = historyContainer.scrollHeight;
}

function updateSendButtonState() {
  const btn = document.getElementById('sendMsgBtn');
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  
  const isGenerating = window.generatingContacts.has(currentContactId);
  
  if (isGenerating) {
    btn.innerText = '生成中...';
    input.disabled = true;
    btn.disabled = true;
    btn.style.backgroundColor = '#999'; 
  } else {
    input.disabled = false;
    btn.disabled = false;
    
    if (text === '') {
      btn.innerText = '生成回复';
      btn.style.backgroundColor = '#333'; 
    } else {
      btn.innerText = '发送';
      btn.style.backgroundColor = '#000'; 
    }
    
    if (document.getElementById('chatRoom').classList.contains('active')) {
        input.focus();
    }
  }
}

document.getElementById('msgInput').addEventListener('input', function() {
    const isGenerating = window.generatingContacts.has(currentContactId);
    if (!isGenerating) {
        updateSendButtonState();
    }
});

function extractWorldBookInjects(textContext, contactId) {
    let injections = { system_before: [], system_after: [], user_before: [], user_after: [] };
    
    worldBooks.forEach(wb => {
        if (wb.bindContactId && wb.bindContactId !== 'all' && wb.bindContactId !== contactId) return; 
        
        let triggered = false;
        if (wb.triggerMode === 'always') triggered = true;
        else if (wb.keywords && wb.keywords.length > 0) triggered = wb.keywords.some(kw => textContext.includes(kw));
        
        if (triggered && injections[wb.position]) injections[wb.position].push(wb.content);
    });
    return injections;
}


// === 核心强化：智能标点断句模块 ===
function intelligentSplit(text) {
    // 1. 先尝试用模型偶尔吐出的伪装符切分
    let cleanText = text.replace(/\"/g, '').replace(/\[Enter\]/gi, '\n');
    let splits = cleanText.split(/\n+/).map(msg => msg.trim()).filter(msg => msg.length > 0);
    
    // 2. 只有一句话，且特别长，说明 AI 根本没有进行任何换行操作，强制断句！
    if (splits.length === 1 && splits[0].length > 15) {
        // 在中文的 句号。 感叹号！ 问号？ 以及空格处切断（保留符号本身在末尾）
        let sentences = splits[0].match(/[^。！？\s]+[。！？\s]*/g);
        
        if (sentences && sentences.length > 1) {
            let optimizedSplits = [];
            let tempStr = "";
            for (let s of sentences) {
                tempStr += s;
                // 如果积攒的句子长度大于 12 个字，就独立切分成一个聊天气泡发出来
                if (tempStr.length > 12) {
                    optimizedSplits.push(tempStr.trim());
                    tempStr = "";
                }
            }
            if (tempStr) optimizedSplits.push(tempStr.trim());
            return optimizedSplits;
        }
    }
    
    return splits;
}


