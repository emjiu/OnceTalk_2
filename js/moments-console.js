// OnceTalk 朋友圈模块：moments-console.js
function togglePermission() {
    const card = document.getElementById('permissionCard');
    if (!card) return;
    card.classList.toggle('expanded');
    document.getElementById('permissionArrow').textContent = card.classList.contains('expanded') ? '⌃' : '⌄';
}

function updatePermissionSummary() {
    const el = document.getElementById('permissionSummary');
    if (!el) return;
    const enabled = document.querySelectorAll('.ai-allow-cb:checked').length;
    el.textContent = `已启用 ${enabled} 位联系人`;
}

function renderMomentConsoleStats() {
    const today = new Date();
    const key = `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`;
    const history = JSON.parse(localStorage.getItem('ai_moments_history') || '[]');
    const todayItems = history.filter(x => x.day === key);
    const count = document.getElementById('aiTodayCount');
    const last = document.getElementById('aiLastGenerated');
    const list = document.getElementById('aiMomentHistory');
    if (count) count.textContent = todayItems.length;
    if (last) last.textContent = history.length ? `最近：${history[0].name} · ${history[0].time}` : '暂无生成记录';
    if (list) list.innerHTML = history.slice(0, 6).map(x => `<div class="console-history-item"><span>${x.name}</span><span>${x.time}</span></div>`).join('') || '暂无记录';
}

function openMomentsConsoleView() {
    const allowList = document.getElementById('aiMomentsBotList');
    const blockList = document.getElementById('aiMomentsBlockList');
    const forceSelect = document.getElementById('forcePostSelect');
    allowList.innerHTML = ''; blockList.innerHTML = ''; forceSelect.innerHTML = '<option value="">选择联系人</option>';
    document.getElementById('aiMomentsEnabled').checked = aiMomentsConfig.enabled !== false;
    document.getElementById('aiPostIntervalInput').value = aiMomentsConfig.interval || 60;
    document.getElementById('aiPostCountInput').value = aiMomentsConfig.count || 1;
    if (contacts.length === 0) {
        allowList.innerHTML = '<div class="console-empty">暂无联系人</div>';
        blockList.innerHTML = '<div class="console-empty">暂无联系人</div>';
    } else {
        contacts.forEach(c => {
            const allowed = (aiMomentsConfig.allowedBots || []).includes(c.id);
            const allowDiv = document.createElement('label');
            allowDiv.className = 'bot-scroll-item';
            allowDiv.innerHTML = `<input type="checkbox" value="${c.id}" class="ai-allow-cb" ${allowed ? 'checked' : ''}><span class="bot-scroll-item-name">${c.name}</span>`;
            allowDiv.querySelector('input').addEventListener('change', updatePermissionSummary);
            allowList.appendChild(allowDiv);
            const blocked = (aiMomentsConfig.blockedCommenters || []).includes(c.id);
            const blockDiv = document.createElement('label');
            blockDiv.className = 'bot-scroll-item';
            blockDiv.innerHTML = `<input type="checkbox" value="${c.id}" class="ai-block-cb" ${blocked ? 'checked' : ''}><span class="bot-scroll-item-name">${c.name}</span>`;
            blockList.appendChild(blockDiv);
            const option = document.createElement('option'); option.value = c.id; option.textContent = c.name; forceSelect.appendChild(option);
        });
    }
    const card = document.getElementById('permissionCard');
    card.classList.remove('expanded');
    document.getElementById('permissionArrow').textContent = '⌄';
    updatePermissionSummary();
    renderMomentConsoleStats();
    openView('momentsConsoleView');
}

function saveMomentsConsole() {
    aiMomentsConfig.enabled = document.getElementById('aiMomentsEnabled').checked;
    aiMomentsConfig.interval = Math.max(1, Math.min(10080, parseInt(document.getElementById('aiPostIntervalInput').value) || 60));
    aiMomentsConfig.count = Math.max(1, Math.min(5, parseInt(document.getElementById('aiPostCountInput').value) || 1));
    aiMomentsConfig.allowedBots = Array.from(document.querySelectorAll('.ai-allow-cb:checked')).map(cb => cb.value);
    aiMomentsConfig.blockedCommenters = Array.from(document.querySelectorAll('.ai-block-cb:checked')).map(cb => cb.value);
    localStorage.setItem('ai_moments_config', JSON.stringify(aiMomentsConfig));
    openView('myHomeView');
}

