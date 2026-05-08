// Global in-memory message store
if (!global.kwikMessages) {
  global.kwikMessages = [];
}

export function addMessage(messageData) {
  const message = {
    id: messageData.messageId || messageData.id || Date.now(),
    name: messageData.sender_name || messageData.name || 'Unknown',
    number: messageData.from || messageData.number || 'Unknown',
    text: messageData.text || '',
    timestamp: messageData.timestamp || new Date().toISOString(),
    incoming: messageData.incoming !== false && !messageData.outgoing,
    outgoing: messageData.outgoing || false,
    content_type: messageData.content_type || 'text',
    media_url: messageData.media_url || null,
  };

  global.kwikMessages.unshift(message);

  // Limit store to 1000 messages
  if (global.kwikMessages.length > 1000) {
    global.kwikMessages.length = 1000;
  }

  return message;
}

export function getAllMessages() {
  return global.kwikMessages || [];
}

export function getMessages(options = {}) {
  const messages = global.kwikMessages || [];
  const limit = options.limit || 100;
  return messages.slice(0, limit);
}

export function clearMessages() {
  global.kwikMessages = [];
}
