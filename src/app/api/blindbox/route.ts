import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // 检查当前时间是否在盲盒开放时间内 (12:30-13:00)
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTimeInMinutes = hours * 60 + minutes;
    const startTime = 12 * 60 + 30; // 12:30
    const endTime = 13 * 60; // 13:00

    if (currentTimeInMinutes < startTime || currentTimeInMinutes >= endTime) {
      return NextResponse.json({ error: 'Blind box is not open at this time' }, { status: 400 });
    }

    // 检查用户今天是否已经开过盲盒
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    const existingTransfer = await db.transfer.findFirst({
      where: {
        receiverId: userId,
        createdAt: {
          gte: todayStart,
          lt: todayEnd,
        },
      },
    });

    if (existingTransfer) {
      return NextResponse.json({ error: 'You have already opened a blind box today' }, { status: 400 });
    }

    // 获取所有可用的转让
    const availableTransfers = await db.transfer.findMany({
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

    if (availableTransfers.length === 0) {
      return NextResponse.json({ error: 'No transfers available' }, { status: 404 });
    }

    // 随机选择一个转让
    const randomIndex = Math.floor(Math.random() * availableTransfers.length);
    const selectedTransfer = availableTransfers[randomIndex];

    // 更新转让状态
    const updatedTransfer = await db.transfer.update({
      where: {
        id: selectedTransfer.id,
      },
      data: {
        receiverId: userId,
        status: 'taken',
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

    return NextResponse.json({
      transfer: updatedTransfer,
      message: `恭喜！您获得了${selectedTransfer.user.name}转让的${selectedTransfer.orderItem.meal?.name}`,
    });
  } catch (error) {
    console.error('Error opening blind box:', error);
    return NextResponse.json({ error: 'Failed to open blind box' }, { status: 500 });
  }
}