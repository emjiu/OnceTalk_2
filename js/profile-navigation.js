const svgLocked = `<svg width="22" height="30" viewBox="0 0 24 32" fill="white"><path d="M17 12V8C17 5.24 14.76 3 12 3S7 5.24 7 8v4H6C4.9 12 4 12.9 4 14v13C4 28.1 4.9 29 6 29h12c1.1 0 2-.9 2-2V14C20 12.9 19.1 12 18 12h-1ZM9 12V8C9 6.34 10.34 5 12 5S15 6.34 15 8v4H9Z"/></svg>`;
const svgUnlocked = `<svg width="22" height="30" viewBox="0 0 24 32" fill="white"><path d="M12 3C9.24 3 7 5.24 7 8v4H6C4.9 12 4 12.9 4 14v13C4 28.1 4.9 29 6 29h12c1.1 0 2-.9 2-2V14C20 12.9 19.1 12 18 12H9V8C9 6.34 10.34 5 12 5S15 6.34 15 8h2C17 5.24 14.76 3 12 3Z"/></svg>`;
const svgEyeClosed = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
const svgEyeOpen = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const svgPlus = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;

function loadMyProfile() {
  const data = localStorage.getItem('my_profile');
  if (data) myProfile = JSON.parse(data);
  updateMyProfileDisplay();
}

function updateMyProfileDisplay() {
  const nameDisplay = document.getElementById('meNameDisplay');
  const idDisplay = document.getElementById('meIdDisplay');
  const sigDisplay = document.getElementById('meSigDisplay');
  const avatarDisplay = document.getElementById('meAvatarDisplay');
  
  const mName = document.getElementById('momentsNameDisplay');
  const mAvatar = document.getElementById('momentsAvatarDisplay');
  const mSignature = document.getElementById('momentsSignatureDisplay');
  const homeName = document.getElementById('myHomeName');
  const homeId = document.getElementById('myHomeId');
  const homeSignature = document.getElementById('myHomeSignature');
  const homeAvatar = document.getElementById('myHomeAvatar');

  if(nameDisplay) nameDisplay.innerText = myProfile.name || '我';
  if(mName) mName.innerText = myProfile.name || '我';
  if(mSignature) mSignature.innerText = myProfile.signature || '这个人很懒，什么都没写...';
  if(homeName) homeName.innerText = myProfile.name || '我';
  if(homeId) homeId.innerText = `OnceTalk ID：${myProfile.wechatId || '未设置'}`;
  if(homeSignature) homeSignature.innerText = myProfile.signature || '这个人很懒，什么都没写...';
  if(idDisplay) idDisplay.innerText = `微信号: ${myProfile.wechatId || '未设置'}`;
  if(sigDisplay) sigDisplay.innerText = myProfile.signature || '个性签名...';
  
  if (avatarDisplay && mAvatar) {
      if (myProfile.avatar) {
          const imgStr = `<img src="${myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
          avatarDisplay.innerHTML = imgStr;
          mAvatar.innerHTML = imgStr;
          if (homeAvatar) homeAvatar.innerHTML = imgStr;
      } else {
          const char = myProfile.name ? myProfile.name.charAt(0) : '我';
          avatarDisplay.innerText = char;
          mAvatar.innerText = char;
          if (homeAvatar) homeAvatar.innerText = char;
      }
  }
}

function openMyHomeView() {
  updateMyProfileDisplay();
  openView('myHomeView');
}

function openEditProfileView() {
  document.getElementById('myNameInput').value = myProfile.name || '';
  document.getElementById('myIdInput').value = myProfile.wechatId || '';
  document.getElementById('mySigInput').value = myProfile.signature || '';
  tempMyAvatarBase64 = myProfile.avatar || '';
  
  const preview = document.getElementById('myAvatarPreview');
  const placeholder = document.getElementById('myAvatarPlaceholder');
  if (tempMyAvatarBase64) {
      preview.src = tempMyAvatarBase64;
      preview.style.display = 'block';
      placeholder.style.display = 'none';
  } else {
      preview.src = '';
      preview.style.display = 'none';
      placeholder.style.display = 'block';
  }
  openView('editProfileView');
}

function handleMyAvatarUpload(event) {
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
      
      tempMyAvatarBase64 = canvas.toDataURL('image/jpeg', 0.8);
      document.getElementById('myAvatarPreview').src = tempMyAvatarBase64;
      document.getElementById('myAvatarPreview').style.display = 'block';
      document.getElementById('myAvatarPlaceholder').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function saveMyProfile() {
  const name = document.getElementById('myNameInput').value.trim();
  const wechatId = document.getElementById('myIdInput').value.trim();
  const signature = document.getElementById('mySigInput').value.trim();

  if (!name) return alert('名称不能为空！');

  myProfile.name = name;
  myProfile.wechatId = wechatId;
  myProfile.signature = signature;
  myProfile.avatar = tempMyAvatarBase64;

  localStorage.setItem('my_profile', JSON.stringify(myProfile));
  updateMyProfileDisplay();
  
  if (currentContactId) renderMessages();
  renderMomentsFeed(); 
  openView('myHomeView');
}

function toggleAccordion(contentId, headerEl) {
  const content = document.getElementById(contentId);
  const chevron = headerEl.querySelector('.chevron');
  if (content.classList.contains('open')) {
    content.classList.remove('open');
    chevron.classList.remove('open');
  } else {
    content.classList.add('open');
    chevron.classList.add('open');
  }
}

function inputPasscode(num) {
  if (currentPasscode.length < 4) { currentPasscode += num; updateDots(); }
  if (currentPasscode.length === 4) setTimeout(verifyPasscode, 50); 
}
function deletePasscode() { currentPasscode = currentPasscode.slice(0, -1); updateDots(); }
function cancelPasscode() { currentPasscode = ''; updateDots(); document.getElementById('lockScreen').classList.remove('show-passcode'); }
function updateDots() {
  const dots = document.querySelectorAll('#lsDots .dot');
  dots.forEach((dot, index) => {
      if (index < currentPasscode.length) dot.classList.add('filled');
      else dot.classList.remove('filled');
  });
}

function verifyPasscode() {
  let target = localStorage.getItem('lock_passcode') || '0000';
  if (currentPasscode === target) {
      const lockIcon = document.getElementById('lockIcon');
      lockIcon.innerHTML = svgUnlocked;
      lockIcon.firstElementChild.classList.add('unlocked-shake');
      setTimeout(() => {
          document.getElementById('lockScreen').classList.add('unlocked');
          setTimeout(() => { 
              lockIcon.innerHTML = svgLocked; currentPasscode = ''; updateDots(); 
              document.getElementById('lockScreen').classList.remove('show-passcode'); 
          }, 600);
      }, 250);
  } else {
      const dotsContainer = document.getElementById('lsDots');
      dotsContainer.classList.add('shake');
      document.getElementById('lsPasscodeTitle').innerText = '密码错误，请重试';
      setTimeout(() => {
          dotsContainer.classList.remove('shake');
          currentPasscode = ''; updateDots();
          let savedPasscode = localStorage.getItem('lock_passcode');
          document.getElementById('lsPasscodeTitle').innerText = savedPasscode ? '输入密码' : '输入密码 (初始:0000)';
      }, 400);
  }
}

function updatePasscodeHint() {
  const hintEl = document.getElementById('currentPasscodeHint');
  if (hintEl) {
      let current = localStorage.getItem('lock_passcode') || '0000';
      hintEl.innerHTML = `当前锁定密码: <strong style="letter-spacing: 2px;">${current}</strong>`;
  }
}
function changePasscode() {
  let oldP = document.getElementById('oldPasscode').value;
  let newP = document.getElementById('newPasscode').value;
  let current = localStorage.getItem('lock_passcode') || '0000';
  if (oldP !== current) return alert('原密码验证失败');
  if (newP.length !== 4 || isNaN(newP)) return alert('新密码必须是4位纯数字');
  localStorage.setItem('lock_passcode', newP);
  alert('锁屏密码修改成功');
  document.getElementById('oldPasscode').value = ''; document.getElementById('newPasscode').value = '';
  updatePasscodeHint(); 
}

function openView(viewId) {
  if (document.activeElement) document.activeElement.blur();
  
  if (viewId !== 'momentsView') {
      const commentBar = document.getElementById('momentCommentBar');
      if(commentBar) commentBar.style.display = 'none';
  }

  window.scrollTo(0, 0); document.body.scrollTop = 0;
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');
  
  // 核心优化：不再强行把所有联系人的 isWaitingForAi 置为 false，让后台队列继续跑
  if (viewId !== 'chatRoom') { 
      updateSendButtonState();
  }
  
  if (viewId === 'worldBookMainView') renderWorldBooks();
  if (viewId === 'settingsView') updatePasscodeHint();
  if (viewId === 'momentsView') renderMomentsFeed();
}

function switchTab(tabName) {
  const tabs = document.querySelectorAll('.tab-item');

  tabs.forEach(t => t.classList.remove('active'));

  const allContents = [
    'tabChats',
    'tabContacts',
    'tabMoments',
    'tabMe'
  ];

  allContents.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  // 获取两个独立的加号
  const chatBtn = document.getElementById('wechatChatActionBtn');
  const contactBtn = document.getElementById('wechatContactActionBtn');
  const titleEl = document.getElementById('wechatTitle');

  // 默认全部隐藏
  if (chatBtn) chatBtn.style.display = 'none';
  if (contactBtn) contactBtn.style.display = 'none';

  if (tabName === 'chats') {
    tabs[0].classList.add('active');
    document.getElementById('tabChats').style.display = 'block';

    titleEl.innerText = '微信';

    // 消息页面加号：选择联系人聊天
    if (chatBtn) chatBtn.style.display = 'flex';

    renderChats();

  } else if (tabName === 'contacts') {
    tabs[1].classList.add('active');
    document.getElementById('tabContacts').style.display = 'block';

    titleEl.innerText = '通讯录';

    // 通讯录页面加号：添加新联系人
    if (contactBtn) contactBtn.style.display = 'flex';

    renderContacts();

  } else if (tabName === 'moments') {
    tabs[2].classList.add('active');
    document.getElementById('tabMoments').style.display = 'block';

    titleEl.innerText = '发现';

  } else if (tabName === 'me') {
    tabs[3].classList.add('active');
    updateMyProfileDisplay();
    openView('myHomeView');
  }
}

function showMyHomeNotice(sectionName) {
  alert(sectionName + '功能暂未开放');
}

