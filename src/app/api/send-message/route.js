import { NextResponse } from 'next/server';
import { sendKwikengage } from '../../lib/kwikengageClient';
import { addMessage } from '../../lib/kwikengageStore';

export async function POST(req) {
  try {
    const body = await req.json();
    const { number, message } = body;

    if (!number || !message) {
      return NextResponse.json({ success: false, error: 'Number and message are required' }, { status: 400 });
    }

    const res = await sendKwikengage(number, message);

    // store outgoing message
    try {
      addMessage({ messageId: `out_${Date.now()}`, sender_name: 'Bharattapp Bot', from: number, text: message, timestamp: new Date().toISOString(), outgoing: true });
    } catch (err) {
      console.error('[send-message] store outgoing failed', err);
    }

    return NextResponse.json({ success: true, response: res });
  } catch (error) {
    console.error('SEND MESSAGE ERROR:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
