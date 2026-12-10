let contacts = [];
let worldBooks = []; 
let currentContactId = null;
let editingContactId = null;
let editingWbId = null; 
let tempAvatarBase64 = '';
let currentPasscode = ''; 
let myProfile = { name: '我', wechatId: '未设置', signature: '这个人很懒，什么都没写...', avatar: '' };
let tempMyAvatarBase64 = ''; 
let momentsData = [];
let momentsCoverBase64 = '';
let tempMomentImgBase64 = '';
let aiMomentsConfig = { interval: 60, allowedBots: [], blockedCommenters: [] };

window.generatingContacts = new Set(); 
let notifications = [];


document.addEventListener('DOMContentLoaded', async () => {
  try {
    loadNotifications();
    initLockScreen();
    loadSettings();
    loadContacts();
    loadWorldBooks();
    loadMyProfile();

    loadMoments();
    loadMomentsConfig();

    renderContacts();
    renderChats();
    renderWorldBooks();

    // 主题加载交给启动系统等待
    if (window.onceTalkWaitForTheme) {
      await window.onceTalkWaitForTheme(loadTheme);
    } else {
      await loadTheme();
    }

  } catch (error) {
    console.error('OnceTalk 初始化异常:', error);
  }

  setInterval(aiMomentsCronJob, 20000);
});


