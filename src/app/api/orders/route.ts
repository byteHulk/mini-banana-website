import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const date = searchParams.get('date');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    let orders;
    
    if (date) {
      // 获取特定日期的订单
      orders = await db.order.findMany({
        where: {
          userId,
          date: new Date(date),
        },
        include: {
          orderItems: {
            include: {
              meal: true,
            },
          },
        },
      });
    } else {
      // 获取用户的所有订单
      orders = await db.order.findMany({
        where: {
          userId,
        },
        include: {
          orderItems: {
            include: {
              meal: true,
            },
          },
        },
        orderBy: {
          date: 'desc',
        },
      });
    }

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, date, mealItems } = body;

    if (!userId || !date || !mealItems || !Array.isArray(mealItems)) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 });
    }

    // 计算总金额
    const totalAmount = mealItems.reduce((sum: number, item: any) => sum + item.price, 0);

    // 创建订单
    const order = await db.order.create({
      data: {
        userId,
        date: new Date(date),
        totalAmount,
        status: 'pending',
        orderItems: {
          create: mealItems.map((item: any) => ({
            mealId: item.mealId,
            mealType: item.mealType,
            price: item.price,
          })),
        },
      },
      include: {
        orderItems: {
          include: {
            meal: true,
          },
        },
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}