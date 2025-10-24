import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const preferences = await db.userPreference.findUnique({
      where: {
        userId,
      },
    });

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('Error fetching preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, floor, status, loveFoods, avoidFoods, taste } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const preferences = await db.userPreference.upsert({
      where: {
        userId,
      },
      update: {
        floor,
        status,
        loveFoods: loveFoods ? JSON.stringify(loveFoods) : null,
        avoidFoods: avoidFoods ? JSON.stringify(avoidFoods) : null,
        taste,
      },
      create: {
        userId,
        floor,
        status,
        loveFoods: loveFoods ? JSON.stringify(loveFoods) : null,
        avoidFoods: avoidFoods ? JSON.stringify(avoidFoods) : null,
        taste,
      },
    });

    return NextResponse.json(preferences, { status: 201 });
  } catch (error) {
    console.error('Error saving preferences:', error);
    return NextResponse.json({ error: 'Failed to save preferences' }, { status: 500 });
  }
}