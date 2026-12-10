// OnceTalk 朋友圈模块：moments-ai.js
function getMomentApiConfig() {
    const apiKey = localStorage.getItem('apiKey');
    let apiUrl = localStorage.getItem('apiUrl');
    const apiModel = localStorage.getItem('apiModel');
    if (!apiKey || !apiUrl || !apiModel) return null;
    apiUrl = apiUrl.trim().replace(/\/+$/, '');
    if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';
    return { apiKey, apiUrl, apiModel };
}

function addMomentGenerationHistory(bot) {
    const now = new Date();
    const day = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
    const history = JSON.parse(localStorage.getItem('ai_moments_history') || '[]');
    history.unshift({ name: bot.name, day, time: now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) });
    localStorage.setItem('ai_moments_history', JSON.stringify(history.slice(0, 50)));
    renderMomentConsoleStats();
}

function forceSpecificAiMoment() {
    if (aiMomentsConfig.enabled === false) return alert('朋友圈生成总开关已关闭，请先开启。');
    const targetBotId = document.getElementById('forcePostSelect').value;
    if (!targetBotId) return alert('请先选择联系人。');
    if (!(aiMomentsConfig.allowedBots || []).includes(targetBotId)) return alert('该联系人尚未开启发布权限。');
    const api = getMomentApiConfig();
    if (!api) return alert('请先配置 API。');
    triggerAiGenerateMoment(api.apiUrl, api.apiKey, api.apiModel, targetBotId);
    alert('已提交生成请求，完成后会自动出现在朋友圈。');
}

function randomThreeAiMoments() {
    if (aiMomentsConfig.enabled === false) return alert('朋友圈生成总开关已关闭，请先开启。');
    const pool = contacts.filter(c => (aiMomentsConfig.allowedBots || []).includes(c.id));
    if (!pool.length) return alert('没有已开启权限的联系人。');
    const api = getMomentApiConfig();
    if (!api) return alert('请先配置 API。');
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(3, pool.length));
    shuffled.forEach((bot, i) => setTimeout(() => triggerAiGenerateMoment(api.apiUrl, api.apiKey, api.apiModel, bot.id), i * 900));
    alert(`已提交 ${shuffled.length} 条生成请求。`);
}

async function aiMomentsCronJob() {
    if (!aiMomentsConfig || aiMomentsConfig.enabled === false || !aiMomentsConfig.allowedBots || aiMomentsConfig.allowedBots.length === 0) return;
    const api = getMomentApiConfig();
    if (!api) return;
    const { apiKey, apiUrl, apiModel } = api;
    
    const now = Date.now();
    let needsSave = false;
    
    for (let m of momentsData) {
        if (m.senderId === 'me' && !m.aiHandled) {
            m.aiHandled = true; 
            needsSave = true;
            
            const validBots = aiMomentsConfig.allowedBots.filter(id => !aiMomentsConfig.blockedCommenters.includes(id));
            if (validBots.length > 0) {
                const botId = validBots[Math.floor(Math.random() * validBots.length)];
                const bot = contacts.find(c => c.id === botId);
                
                // 核心修改：如果是由于设置了不给谁看，那么那个人绝对不会来点赞评论
                if (bot && (!m.blocks || !m.blocks.includes(bot.name))) {
                    triggerAiInteraction(apiUrl, apiKey, apiModel, bot, m, "post", null);
                }
            }
        }
        
        if (m.comments) {
            for (let c of m.comments) {
                if (c.isUser && !c.aiHandled) {
                    c.aiHandled = true;
                    needsSave = true;
                    
                    let targetBotName = c.replyTo; 
                    if (!targetBotName && m.senderId !== 'me') {
                        const poster = contacts.find(x => x.id === m.senderId);
                        if (poster) targetBotName = poster.name;
                    }
                    
                    if (targetBotName) {
                        const bot = contacts.find(x => x.name === targetBotName);
                        if (bot && aiMomentsConfig.allowedBots.includes(bot.id) && !aiMomentsConfig.blockedCommenters.includes(bot.id)) {
                            triggerAiInteraction(apiUrl, apiKey, apiModel, bot, m, "comment", c.text);
                        }
                    }
                }
            }
        }
    }
    
    if (needsSave) saveMoments();
    
    const lastPostTime = parseInt(localStorage.getItem('ai_last_post_time') || '0');
    if (now - lastPostTime > (aiMomentsConfig.interval || 60) * 60000) {
        localStorage.setItem('ai_last_post_time', now.toString());
        const pool = aiMomentsConfig.allowedBots.filter(id => contacts.some(c => c.id === id));
        const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(aiMomentsConfig.count || 1, pool.length));
        shuffled.forEach((id, index) => setTimeout(() => triggerAiGenerateMoment(apiUrl, apiKey, apiModel, id), index * 900));
    }
}

async function triggerAiInteraction(apiUrl, apiKey, apiModel, bot, momentObj, type, userCommentText) {
    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));

    let userPrompt = "";
    if (type === "post") {
        userPrompt = `你是：${bot.name}。\n你的朋友在朋友圈发了一条动态内容："${momentObj.text || '[仅分享了一张图片]'}"。\n任务：请作为朋友，用极其符合你人设（${bot.persona}）的口吻，在朋友圈底下简短地回复一句评论。要求极度口语化，不要任何废话前缀，直接输出回复的话即可。`;
    } else if (type === "comment") {
        userPrompt = `你是：${bot.name}。\n你的朋友在朋友圈对你评论道："${userCommentText}"。\n任务：请用完全符合你人设（${bot.persona}）的口吻，简短自然地反驳或回复他/她。要求极度口语化，像活人在社交，直接输出回复内容。`;
    }
    
    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({ 
                model: apiModel, 
                messages: [
                    {role:"system", content: "你现在在玩一个微信朋友圈互动扮演游戏。请忘掉AI身份，完全化身为提供给你的角色。"},
                    {role:"user", content: userPrompt}
                ], 
                temperature: 0.8 
            })
        });
        
        const data = await res.json();
        if (data.choices && data.choices.length > 0) {
            let reply = data.choices[0].message.content.replace(/\"/g, '').replace(/\[Enter\]/gi, '');
            
            if (type === "post") {
                if (!momentObj.likes) momentObj.likes = [];
                if (Math.random() > 0.3 && !momentObj.likes.includes(bot.name)) momentObj.likes.push(bot.name);
            }
            
            if (!momentObj.comments) momentObj.comments = [];
            const myName = myProfile.name || '我';
            momentObj.comments.push({ name: bot.name, replyTo: myName, text: reply });
            
            saveMoments();
            if (document.getElementById('momentsView').classList.contains('active')) {
                updateMomentDOM(momentObj.id); 
            }
        }
    } catch(e) { console.error("AI 互动失败:", e); }
}

async function triggerAiGenerateMoment(apiUrl, apiKey, apiModel, botId) {
    const bot = contacts.find(c => c.id === botId);
    if (!bot || aiMomentsConfig.enabled === false || !(aiMomentsConfig.allowedBots || []).includes(botId)) return;
    
    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({ 
                model: apiModel, 
                messages: [
                    {role: "system", content: "这是一个朋友圈发文扮演游戏。"},
                    {role: "user", content: `你是：${bot.name}。你的人设是：${bot.persona}。\n请完全沉浸在此人设中，自言自语发一条简短的朋友圈动态，分享你的生活、吐槽或心情。只需文字，不要带任何前置动作说明或引号。`}
                ], 
                temperature: 0.9 
            })
        });
        
        const data = await res.json();
        if (data.choices && data.choices.length > 0) {
            let text = data.choices[0].message.content.replace(/\"/g, '').replace(/\[Enter\]/gi, '\n');
            
            const newMoment = {
                id: Date.now(),
                senderId: bot.id,
                text: text,
                img: '',
                location: '',
                mentions: [],
                blocks: [],
                time: new Date().getTime(),
                likes: [],
                comments: []
            };
            momentsData.unshift(newMoment);
            saveMoments();
            addMomentGenerationHistory(bot);
            localStorage.setItem('ai_last_post_time', Date.now().toString());
            
            if (document.getElementById('momentsView').classList.contains('active')) {
                prependNewMomentToDOM(newMoment);
            }
        }
    } catch(e) { console.error("AI 发圈失败:", e); }
}
