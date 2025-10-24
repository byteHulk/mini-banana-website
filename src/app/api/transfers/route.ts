import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let transfers;

    if (status === 'available') {
      transfers = await db.transfer.findMany({
        where: {
          status: 'available',
        },
        include: {
          orderItem: {
            include: {
              meal: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    } else {
      transfers = await db.transfer.findMany({
        include: {
          orderItem: {
            include: {
              meal: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    }

    return NextResponse.json(transfers);
  } catch (error) {
    console.error('Error fetching transfers:', error);
    return NextResponse.json({ error: 'Failed to fetch transfers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderItemId, userId } = body;

    if (!orderItemId || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 检查订单项是否存在且属于该用户
    const orderItem = await db.orderItem.findFirst({
      where: {
        id: orderItemId,
        order: {
          userId,
        },
      },
    });

    if (!orderItem) {
      return NextResponse.json({ error: 'Order item not found or unauthorized' }, { status: 404 });
    }

    // 创建转让记录
    const transfer = await db.transfer.create({
      data: {
        orderItemId,
        userId,
        status: 'available',
      },
      include: {
        orderItem: {
          include: {
            meal: true,
          },
        },
      },
    });

    // 更新订单项状态
    await db.orderItem.update({
      where: {
        id: orderItemId,
      },
      data: {
        isTransferred: true,
      },
    });

    return NextResponse.json(transfer, { status: 201 });
  } catch (error) {
    console.error('Error creating transfer:', error);
    return NextResponse.json({ error: 'Failed to create transfer' }, { status: 500 });
  }
}