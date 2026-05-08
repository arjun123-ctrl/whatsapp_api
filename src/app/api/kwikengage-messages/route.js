import { NextResponse } from 'next/server';
import { getMessages } from '../../lib/kwikengageStore';

export async function GET() {
  try {
    const msgs = getMessages({ limit: 200 });
    const sanitized = msgs.map(m => ({ id: m.id, name: m.name, number: m.number, text: m.text, timestamp: m.timestamp, incoming: !!m.incoming, outgoing: !!m.outgoing }));
    return NextResponse.json({ success: true, messages: sanitized });
  } catch (e) {
    console.error('[kwikengage-messages] error', e);
    return NextResponse.json({ success: false, error: String(e) }, { status: 500 });
  }
}
