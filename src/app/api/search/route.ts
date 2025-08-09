import { NextRequest, NextResponse } from 'next/server';
import { searchSeatByRollAndDate } from '@/lib/srm';

export const runtime = 'nodejs';

function isValidDate(ddmmyyyy: string): boolean {
  return /^\d{2}\/\d{2}\/\d{4}$/.test(ddmmyyyy);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || '';
    const roll = searchParams.get('roll') || '';

    if (!isValidDate(date)) {
      return NextResponse.json({ error: 'Invalid date format. Use DD/MM/YYYY' }, { status: 400 });
    }
    if (!roll || roll.length < 5) {
      return NextResponse.json({ error: 'Roll/registration must be at least 5 characters' }, { status: 400 });
    }

    const data = await searchSeatByRollAndDate({ date, rollNumber: roll });
    return NextResponse.json({ results: data });
  } catch (_e) {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}


