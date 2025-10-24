import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'red' or 'black'
    const mealId = searchParams.get('mealId');

    let reviews;

    if (mealId) {
      reviews = await db.review.findMany({
        where: {
          mealId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          meal: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else if (type === 'red') {
      reviews = await db.review.findMany({
        where: {
          type: 'red',
          rating: {
            gte: 4,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          meal: true,
        },
        orderBy: {
          rating: 'desc',
        },
        take: 10,
      });
    } else if (type === 'black') {
      reviews = await db.review.findMany({
        where: {
          type: 'black',
          rating: {
            lte: 3,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          meal: true,
        },
        orderBy: {
          rating: 'asc',
        },
        take: 10,
      });
    } else {
      reviews = await db.review.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          meal: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, mealId, rating, comment, type } = body;

    if (!userId || !mealId || rating === undefined || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    const review = await db.review.create({
      data: {
        userId,
        mealId,
        rating,
        comment,
        type,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        meal: true,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}