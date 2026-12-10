// OnceTalk 朋友圈模块：moments-feed.js
function buildSingleMomentHTML(m) {
    let name = '未知', avatarSrc = '我';
    if (m.senderId === 'me') {
        name = myProfile.name || '我';
        avatarSrc = myProfile.avatar ? `<img src="${myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">` : name.charAt(0);
    } else {
        const c = contacts.find(x => x.id === m.senderId);
        if (c) {
            name = c.name;
            avatarSrc = c.avatar ? `<img src="${c.avatar}" style="width:100%;height:100%;object-fit:cover;">` : name.charAt(0);
        }
    }
    
    let tagsHtml = '';
    if (m.location) tagsHtml += `<span class="moment-tag moment-location-tag"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>${m.location}</span>`;
    if (m.mentions && m.mentions.length > 0) tagsHtml += `<span class="moment-tag">@ ${m.mentions.join(', ')}</span>`;
    
    let likesHtml = '';
    if (m.likes && m.likes.length > 0) {
        likesHtml = `<div class="moment-likes"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg> <span>${m.likes.join(', ')}</span></div>`;
    }
    
    let commentsHtml = '';
    if (m.comments && m.comments.length > 0) {
        commentsHtml = m.comments.map(com => {
            const replyStr = com.replyTo ? ` 回复 <span class="moment-comment-name">${com.replyTo}</span>` : '';
            return `<div class="moment-comment-line" onclick="openCommentInput(${m.id}, '${com.name}')"><span class="moment-comment-name">${com.name}</span>${replyStr}: ${com.text}</div>`;
        }).join('');
    }
    
    let interactAreaHtml = '';
    if (likesHtml || commentsHtml) {
        interactAreaHtml = `<div class="moment-comments-area">${likesHtml}${commentsHtml}</div>`;
    }
    
    let deleteHtml = '';
    if (m.senderId === 'me') {
        deleteHtml = `<span class="moment-delete-icon" onclick="deleteMoment(${m.id})" title="删除">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </span>`;
    }

    // === 核心新增：加入动态的分组可见 SVG 标记 ===
    let blockIconHtml = '';
    if (m.blocks && m.blocks.length > 0) {
        blockIconHtml = `<span class="moment-block-icon" title="部分联系人不可见">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                         </span>`;
    }

    return `
      <div class="moment-item" id="moment_${m.id}">
         <div class="moment-avatar">${avatarSrc}</div>
         <div class="moment-body">
            <div class="moment-name">${name}</div>
            ${m.text ? `<div class="moment-text">${m.text}</div>` : ''}
            ${m.img ? `<img class="moment-img" src="${m.img}">` : ''}
            ${tagsHtml ? `<div class="moment-tags-container">${tagsHtml}</div>` : ''}
            
            <div class="moment-time-action">
              <div class="moment-time">${getTimeAgo(m.time)} ${(deleteHtml || blockIconHtml) ? `<span class="moment-time-icons">${deleteHtml}${blockIconHtml}</span>` : ""}</div>
              <div class="moment-interact-btn" onclick="toggleMomentMenu(${m.id})">
                 <svg width="16" height="16" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2"></circle><circle cx="18" cy="12" r="2"></circle></svg>
              </div>
              <div class="moment-menu" id="menu_${m.id}">
                 <div class="moment-menu-item" onclick="likeMoment(${m.id})"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>点赞</div>
                 <div class="moment-menu-divider"></div>
                 <div class="moment-menu-item" onclick="openCommentInput(${m.id}, null)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>评论</div>
              </div>
            </div>
            ${interactAreaHtml}
         </div>
      </div>
    `;
}

function updateMomentDOM(id) {
    const m = momentsData.find(x => x.id === id);
    const oldEl = document.getElementById(`moment_${id}`);
    if (!oldEl || !m) return;
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = buildSingleMomentHTML(m);
    const newEl = tempDiv.firstElementChild;
    
    const interactArea = newEl.querySelector('.moment-comments-area');
    if (interactArea) interactArea.classList.add('animate-pop'); 

    oldEl.replaceWith(newEl);
}

function prependNewMomentToDOM(m) {
    const feed = document.getElementById('momentsFeed');
    if (feed.innerHTML.includes('点击右上角相机')) feed.innerHTML = '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = buildSingleMomentHTML(m);
    const newEl = tempDiv.firstElementChild;
    newEl.classList.add('animate-pop'); 
    
    feed.insertBefore(newEl, feed.firstChild);
}

function renderMomentsFeed() {
  const feed = document.getElementById('momentsFeed');
  feed.innerHTML = '';
  
  if(momentsData.length === 0) {
    feed.innerHTML = '<div style="text-align:center; color:#999; padding:40px 20px;">点击右上角相机发表你的第一条动态吧</div>';
    return;
  }
  
  momentsData.forEach(m => {
      feed.innerHTML += buildSingleMomentHTML(m);
  });
}

function getTimeAgo(time) {
    const diff = Math.floor((new Date().getTime() - time) / 60000); 
    if (diff < 1) return '刚刚';
    if (diff < 60) return diff + '分钟前';
    if (diff < 1440) return Math.floor(diff / 60) + '小时前';
    return Math.floor(diff / 1440) + '天前';
}

function deleteMoment(id) {
    if(confirm('确定要删除这条朋友圈吗？')) {
        momentsData = momentsData.filter(m => m.id !== id);
        saveMoments();
        const el = document.getElementById(`moment_${id}`);
        if(el) el.remove();
        if(momentsData.length === 0) renderMomentsFeed();
    }
}

function toggleMomentMenu(id) {
    const menus = document.querySelectorAll('.moment-menu');
    menus.forEach(m => {
        if (m.id !== `menu_${id}`) m.classList.remove('show');
    });
    document.getElementById(`menu_${id}`).classList.toggle('show');
}

function likeMoment(id) {
    const m = momentsData.find(x => x.id === id);
    if (!m.likes) m.likes = [];
    const myName = myProfile.name || '我';
    if (m.likes.includes(myName)) m.likes = m.likes.filter(n => n !== myName); 
    else m.likes.push(myName);
    
    saveMoments();
    updateMomentDOM(id); 
}

let activeCommentMomentId = null;
let activeCommentReplyTo = null; 

function openCommentInput(id, replyToName = null) {
    toggleMomentMenu(id); 
    activeCommentMomentId = id;
    activeCommentReplyTo = replyToName;
    const bar = document.getElementById('momentCommentBar');
    bar.style.display = 'flex';
    const input = document.getElementById('momentCommentInput');
    input.value = '';
    input.placeholder = replyToName ? `回复 ${replyToName}:` : '评论...';
    input.focus();
}

function submitMomentComment() {
    const text = document.getElementById('momentCommentInput').value.trim();
    if (!text || !activeCommentMomentId) return;
    
    const m = momentsData.find(x => x.id === activeCommentMomentId);
    if (!m.comments) m.comments = [];
    
    m.comments.push({
        name: myProfile.name || '我',
        replyTo: activeCommentReplyTo, 
        text: text,
        isUser: true, 
        aiHandled: false 
    });
    
    saveMoments();
    document.getElementById('momentCommentInput').value = '';
    document.getElementById('momentCommentBar').style.display = 'none';
    
    updateMomentDOM(activeCommentMomentId); 
    setTimeout(aiMomentsCronJob, 1000);
}

document.getElementById('momentCommentInput').addEventListener('blur', function() {
    setTimeout(() => { document.getElementById('momentCommentBar').style.display = 'none'; }, 150); 
});

document.getElementById('momentCommentInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') { e.preventDefault(); submitMomentComment(); }
});

document.addEventListener('click', function(e) {
    if (!e.target.closest('.moment-interact-btn') && !e.target.closest('.moment-menu')) {
        document.querySelectorAll('.moment-menu').forEach(m => m.classList.remove('show'));
    }
});

