async function sendMessage() {
  if (!currentContactId) return;
  const isGenerating = window.generatingContacts.has(currentContactId);
  if (isGenerating) return;

  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  const contact = contacts.find(c => c.id === currentContactId);

  if (text) {
    contact.history.push({ sender: 'user', text: text });
    saveContacts();
    renderMessages();
    
    input.value = '';
    updateSendButtonState(); 
    return; 
  }

  const apiKey = localStorage.getItem('apiKey') || '';
  let apiUrl = localStorage.getItem('apiUrl'); 
  const apiModel = localStorage.getItem('apiModel');

  if (!apiUrl || !apiModel) {
    alert('请先在桌面【设置】中配置 API 接口和选择模型');
    return;
  }

  apiUrl = apiUrl.trim().replace(/\/+$/, '');
  if (!apiUrl.endsWith('/chat/completions')) apiUrl += '/chat/completions';
  
  let lastUserMsg = "";
  for (let i = contact.history.length - 1; i >= 0; i--) {
      if (contact.history[i].sender === 'user') {
          lastUserMsg = contact.history[i].text;
          break;
      }
  }
  
  let injections = extractWorldBookInjects(lastUserMsg, currentContactId);
  const messagesPayload = [];
  
  let myName = myProfile.name || "我";
  let systemContent = `【核心系统指令】\n你现在正在进行一场深度的微信聊天角色扮演。请彻底忘掉你是一个AI、语言模型或虚拟助理。\n你现在的身份是：${contact.name}。\n和你聊天的好友名字是：${myName}。\n\n【你的具体人设】\n`;
  
  if (injections.system_before.length > 0) systemContent += injections.system_before.join("\n") + "\n\n";
  systemContent += contact.persona;
  if (injections.system_after.length > 0) systemContent += "\n\n" + injections.system_after.join("\n");
  
  systemContent += `\n\n【强制遵守的交流规则】\n1. 极度口语化，展现人设性格，就像真人拿着手机发微信一样。\n2. 严禁出现“有什么我可以帮忙的”、“作为AI”、“请问”等任何机械或客服风格的话。\n3. 注意仔细阅读聊天记录（上文），承接刚才的话题，严禁前言不搭后语。\n4. 【绝对指令】如果你想说的话超过10个字，必须拆分成多个短句。拆分时，请在两句话之间插入 [Enter] 这个标记。系统遇到 [Enter] 就会自动切断变成一条新的消息！`;

  // 将当前联系人有权限使用的表情包名称提供给模型，模型只返回 ID 标记，不直接拼接图片地址。
  if (typeof getStickersForContact === 'function') {
    const availableStickers = getStickersForContact(contact.id);
    if (availableStickers.length) {
      const stickerCatalog = availableStickers.map(item => `名称：${item.name}；ID：${item.id}`).join('\n');
      systemContent += `\n\n【可用表情包】\n你可以根据聊天语境，在合适时发送一个表情包。表情包名称用于理解它表达的意思。不要每条消息都发送，只有确实合适时才发送。需要发送时，把下面的标记单独放在一行：[[STICKER:表情包ID]]。只能使用下列清单中的 ID，不要编造 ID，也不要输出图片链接。\n${stickerCatalog}`;
    }
  }
  
  messagesPayload.push({ role: "system", content: systemContent });

  const turns = contact.memoryTurns || 20; 
  const maxHistoryLength = turns * 2; 
  const recentHistory = contact.history.slice(-maxHistoryLength);
  
  recentHistory.forEach((m, index) => {
    let msgRole = m.sender === 'user' ? 'user' : 'assistant';
    let msgContent = m.text;
    
    if (index === recentHistory.length - 1 && msgRole === 'user') {
        let finalUserText = "";
        if (injections.user_before.length > 0) finalUserText += injections.user_before.join("\n") + "\n\n";
        finalUserText += msgContent;
        if (injections.user_after.length > 0) finalUserText += "\n\n" + injections.user_after.join("\n");
        msgContent = finalUserText;
    }
    messagesPayload.push({ role: msgRole, content: msgContent });
  });

  window.generatingContacts.add(currentContactId);
  
  const sendBtn = document.getElementById('sendMsgBtn');
  const inputArea = document.getElementById('msgInput');
  
  sendBtn.disabled = true;
  inputArea.disabled = true; 
  sendBtn.innerText = '生成中...';
  sendBtn.style.backgroundColor = '#999';
  
  const chatTitleEl = document.getElementById('chatRoomTitle');
  chatTitleEl.innerText = '对方正在输入中…';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model: apiModel, messages: messagesPayload, temperature: 0.85 }) 
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message || '接口调用异常');

    // 普通文字继续使用原有断句逻辑；模型选择表情包时，生成独立图片消息。
    const botReply = data.choices[0].message.content;
    const replySegments = typeof parseStickerReplySegments === 'function'
      ? parseStickerReplySegments(botReply, contact.id)
      : intelligentSplit(botReply).map(text => ({ type: 'text', text }));

    for (let i = 0; i < replySegments.length; i++) {
        const segment = replySegments[i];
        let notificationText = '';
        if (segment.type === 'sticker' && segment.sticker) {
            const sticker = segment.sticker;
            notificationText = `发送了表情包：${sticker.name}`;
            contact.history.push({
              sender: 'bot',
              text: `[表情包] ${sticker.name}`,
              stickerId: sticker.id,
              stickerUrl: sticker.src
            });
        } else {
            notificationText = segment.text;
            contact.history.push({ sender: 'bot', text: segment.text });
        }
        saveContacts();

        if (currentContactId === contact.id && document.getElementById('chatRoom').classList.contains('active')) {
            renderMessages();
        } else {
            pushNotification(contact.remark || contact.name, notificationText, contact.avatar, contact.id);
        }

        if (i < replySegments.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1200));
        }
    }
    
  } catch (error) {
    contact.history.push({ sender: 'bot', text: `出错了: ${error.message}` });
    saveContacts();
    if (currentContactId === contact.id && document.getElementById('chatRoom').classList.contains('active')) {
        renderMessages();
    }
  } finally {
    window.generatingContacts.delete(contact.id);
    
    if (currentContactId === contact.id) {
        chatTitleEl.innerText = contact.remark || contact.name;
        updateSendButtonState();
    }
  }
}

document.getElementById('msgInput').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault(); 
    const isGenerating = window.generatingContacts.has(currentContactId);
    if (!isGenerating) {
      sendMessage(); 
    }
  }
});
