// Helper to send messages via Kwikengage v2 API using env config.

export async function sendKwikengage(number, message) {
  const KWIK_ENDPOINT = process.env.KWIKENGAGE_ENDPOINT || 'https://api.kwikengage.ai/send-message/v2';
  const KWIK_KEY = process.env.KWIKENGAGE_API_KEY || process.env.KWIKENGAGE_TOKEN || '';

  if (!KWIK_KEY) {
    throw new Error('Missing KWIKENGAGE_API_KEY in environment');
  }

  const payload = {
    to: String(number),
    channel: 'whatsapp',
    type: 'session',
    content: {
      type: 'text',
      text: String(message),
    },
  };

  const res = await fetch(KWIK_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': KWIK_KEY,
    },
    body: JSON.stringify(payload),
  });

  let data;
  try { data = await res.json(); } catch (e) { data = { raw: await res.text() }; }

  if (!res.ok) {
    const err = new Error('Kwikengage send failed: ' + res.status);
    err.status = res.status;
    err.response = data;
    throw err;
  }

  return data;
}
