// OnceTalk 朋友圈模块：moments-publish.js
let currentSelectMode = ''; 
let selectedMentions = [];
let selectedVisibility = [];

function openPostMomentView() {
  document.getElementById('momentTextInput').value = '';
  document.getElementById('momentLocInput').value = '';
  
  selectedMentions = [];
  selectedVisibility = [];
  document.getElementById('momentMentionValue').textContent = '选择联系人';
  document.getElementById('momentVisValue').textContent = '选择联系人';
  
  tempMomentImgBase64 = '';
  document.getElementById('momentImgPreview').style.display = 'none';
  document.getElementById('momentImgPlus').style.display = 'block';
  
  openView('postMomentView');
}

function handleMomentImg(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 800;
      let width = img.width, height = img.height;
      if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
      else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
      canvas.width = width; canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      tempMomentImgBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('momentImgPreview').src = tempMomentImgBase64;
      document.getElementById('momentImgPreview').style.display = 'block';
      document.getElementById('momentImgPlus').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function openMomentContactSelect(mode) {
  currentSelectMode = mode;
  document.getElementById('momentContactSelectTitle').innerText = mode === 'mention' ? '提醒谁看' : '不给谁看';
  
  const container = document.getElementById('momentContactSelectList');
  container.innerHTML = '';
  
  contacts.forEach(c => {
    const item = document.createElement('div');
    item.className = 'list-item';
    const isSelected = mode === 'mention' ? selectedMentions.includes(c.name) : selectedVisibility.includes(c.name);
    item.style.background = isSelected ? '#e8f4ff' : '#fff';
    
    item.onclick = () => {
        if (mode === 'mention') {
            if (selectedMentions.includes(c.name)) selectedMentions = selectedMentions.filter(n => n !== c.name);
            else selectedMentions.push(c.name);
            document.getElementById('momentMentionValue').textContent = selectedMentions.length ? selectedMentions.join('、') : '选择联系人';
        } else {
            if (selectedVisibility.includes(c.name)) selectedVisibility = selectedVisibility.filter(n => n !== c.name);
            else selectedVisibility.push(c.name);
            document.getElementById('momentVisValue').textContent = selectedVisibility.length ? selectedVisibility.join('、') : '选择联系人';
        }
        openMomentContactSelect(mode);
    };
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    if (c.avatar) avatar.innerHTML = `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    else avatar.innerText = c.name.charAt(0);
    
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<div class="name">${c.name}</div>`;
    
    item.appendChild(avatar);
    item.appendChild(info);
    container.appendChild(item);
  });
  
  openView('momentContactSelectView');
}

function publishMoment() {
  const text = document.getElementById('momentTextInput').value.trim();
  if (!text && !tempMomentImgBase64) return alert('不能发表空的动态哦');

  const location = document.getElementById('momentLocInput').value.trim();

  const newMoment = {
      id: Date.now(),
      senderId: 'me', 
      text: text,
      img: tempMomentImgBase64,
      location: location,
      mentions: selectedMentions,
      blocks: selectedVisibility,
      time: new Date().getTime(),
      aiHandled: false, 
      likes: [],
      comments: []
  };
  momentsData.unshift(newMoment);
  saveMoments();
  
  prependNewMomentToDOM(newMoment);
  openView('momentsView');
  setTimeout(aiMomentsCronJob, 2000); 
}

