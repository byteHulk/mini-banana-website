import { NextRequest, NextResponse } from 'next/server';
import { seedMealData } from '@/lib/seed-data';

export async function POST(request: NextRequest) {
  try {
    await seedMealData();
    return NextResponse.json({ 
      success: true, 
      message: '菜品数据初始化成功' 
    });
  } catch (error) {
    console.error('初始化失败:', error);
    return NextResponse.json({ 
      success: false, 
      message: '菜品数据初始化失败' 
    }, { status: 500 });
  }
}