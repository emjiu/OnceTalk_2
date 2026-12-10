// OnceTalk 朋友圈模块：moments-core.js
function loadMoments() {
  const data = localStorage.getItem('wechat_moments');
  if (data) momentsData = JSON.parse(data);
  
  const cover = localStorage.getItem('moments_cover');
  if (cover) {
      momentsCoverBase64 = cover;
      document.getElementById('momentsCoverImg').src = cover;
      document.getElementById('momentsCoverImg').style.display = 'block';
  }
  if (typeof updateMyProfileDisplay === 'function') updateMyProfileDisplay();
}

function saveMoments() {
  localStorage.setItem('wechat_moments', JSON.stringify(momentsData));
}

function loadMomentsConfig() {
  const conf = localStorage.getItem('ai_moments_config');
  if (conf) {
      aiMomentsConfig = JSON.parse(conf);
      if (!aiMomentsConfig.blockedCommenters) aiMomentsConfig.blockedCommenters = [];
      if (aiMomentsConfig.enabled === undefined) aiMomentsConfig.enabled = true;
      if (!aiMomentsConfig.count) aiMomentsConfig.count = 1;
  } else {
      aiMomentsConfig = { enabled: true, interval: 60, count: 1, allowedBots: contacts.map(c => c.id), blockedCommenters: [] };
  }
  if (!localStorage.getItem('ai_last_post_time')) localStorage.setItem('ai_last_post_time', Date.now().toString());
  const intervalInput = document.getElementById('aiPostIntervalInput');
  const countInput = document.getElementById('aiPostCountInput');
  const enabledInput = document.getElementById('aiMomentsEnabled');
  if (intervalInput) intervalInput.value = aiMomentsConfig.interval || 60;
  if (countInput) countInput.value = aiMomentsConfig.count || 1;
  if (enabledInput) enabledInput.checked = aiMomentsConfig.enabled !== false;
}

function handleMomentsScroll(el) {
  const topBar = document.getElementById('momentsTopBar');
  const title = document.getElementById('momentsTopTitle');
  const icons = topBar.querySelectorAll('svg');
  
  if (el.scrollTop > 180) {
      topBar.style.background = '#ededed';
      topBar.style.borderBottom = '1px solid #d9d9d9';
      title.style.opacity = '1';
      icons.forEach(i => i.setAttribute('stroke', '#000'));
  } else {
      topBar.style.background = 'transparent';
      topBar.style.borderBottom = 'none';
      title.style.opacity = '0';
      icons.forEach(i => i.setAttribute('stroke', '#fff'));
  }
}

function handleMomentsCover(event) {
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
      
      momentsCoverBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('momentsCoverImg').src = momentsCoverBase64;
      document.getElementById('momentsCoverImg').style.display = 'block';
      localStorage.setItem('moments_cover', momentsCoverBase64);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

