import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const available = searchParams.get('available');
    const date = searchParams.get('date');
    const mealType = searchParams.get('mealType');

    let whereClause: any = {};

    if (available === 'true') {
      whereClause.isAvailable = true;
    }

    if (date) {
      whereClause.date = {
        gte: new Date(date),
        lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
      };
    }

    if (mealType) {
      whereClause.mealType = mealType;
    }

    const meals = await db.meal.findMany({
      where: whereClause,
      orderBy: [
        { date: 'asc' },
        { mealType: 'asc' },
        { createdAt: 'desc' }
      ],
    });

    return NextResponse.json(meals);
  } catch (error) {
    console.error('Error fetching meals:', error);
    return NextResponse.json({ error: 'Failed to fetch meals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, restaurant, ingredients, calories, price, tags, imageUrl } = body;

    if (!name || !restaurant || price === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const meal = await db.meal.create({
      data: {
        name,
        restaurant,
        ingredients: ingredients ? JSON.stringify(ingredients) : null,
        calories,
        price,
        tags: tags ? JSON.stringify(tags) : null,
        imageUrl,
      },
    });

    return NextResponse.json(meal, { status: 201 });
  } catch (error) {
    console.error('Error creating meal:', error);
    return NextResponse.json({ error: 'Failed to create meal' }, { status: 500 });
  }
}