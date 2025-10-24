'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Gift, ArrowLeft, Utensils, Flame, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function TransferPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isBlindBoxOpen, setIsBlindBoxOpen] = useState(false);
  const [availableTransfers, setAvailableTransfers] = useState(0);
  const [loading, setLoading] = useState(true);

  // 转让餐品数据
  const [transferItems, setTransferItems] = useState<any[]>([]);

  // 模拟不同时间段的状态
  const [timePhase, setTimePhase] = useState('limited-transfer'); // 'before', 'limited-transfer', 'blind-box', 'after'

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // 模拟12:05的状态（12:00-12:30限时转让阶段）
      setTimePhase('limited-transfer');
      setIsBlindBoxOpen(false);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTransferItems();
  }, []);

  const fetchTransferItems = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // 获取今天的所有菜品作为转让数据
      const [breakfastRes, lunchRes, dinnerRes] = await Promise.all([
        fetch(`/api/meals?date=${today}&mealType=breakfast&available=true`),
        fetch(`/api/meals?date=${today}&mealType=lunch&available=true`),
        fetch(`/api/meals?date=${today}&mealType=dinner&available=true`)
      ]);

      const breakfastData = await breakfastRes.json();
      const lunchData = await lunchRes.json();
      const dinnerData = await dinnerRes.json();

      // 构建转让餐品数据
      const allMeals = [...breakfastData, ...lunchData, ...dinnerData];

      const transferData = allMeals.slice(0, 3).map((meal, index) => ({
        id: meal.id,
        name: meal.name,
        restaurant: meal.brand,
        tags: meal.tags ? JSON.parse(meal.tags) : [],
        ingredients: meal.foods ? JSON.parse(meal.foods) : [],
        calories: meal.calories || 0,
        price: meal.price,
        imageUrl: meal.imageUrl || '/api/placeholder/80/80',
        originalOwner: ['Eddy', 'Alice', 'Bob'][index],
        mealType: meal.mealType === 'breakfast' ? '早餐' : meal.mealType === 'lunch' ? '午餐' : '晚餐'
      }));

      setTransferItems(transferData);
      setAvailableTransfers(transferData.length);
    } catch (error) {
      console.error('获取转让餐品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    // 固定显示12:05来查看转让池效果
    return '12:05';
  };

  const handleGetTransfer = (itemId: string) => {
    // TODO: 实现获取转让餐品逻辑
    const item = transferItems.find(item => item.id === itemId);
    if (item) {
      alert(`恭喜！您成功获得了${item.originalOwner}转让的${item.name}`);
      // 从列表中移除该餐品
      setTransferItems(prev => prev.filter(item => item.id !== itemId));
      setAvailableTransfers(prev => prev - 1);
    }
  };

  const handleOpenBlindBox = () => {
    if (!isBlindBoxOpen) return;

    // TODO: 实现开盲盒逻辑
    console.log('开盲盒');

    // 模拟开盲盒结果
    setTimeout(() => {
      alert('恭喜！您获得了Eddy转让的麻辣香锅');
    }, 1000);
  };

  const getTransferStatus = () => {
    switch (timePhase) {
      case 'before':
        return {
          title: '限时转让',
          subtitle: '限时转让 12:00 - 12:30限时开放',
          description: '限时转让将于12:00开始',
          showList: false,
          showBlindBox: false
        };
      case 'limited-transfer':
        return {
          title: '限时转让',
          subtitle: '限时转让 12:00 - 12:30限时开放',
          description: '快来选择您喜欢的餐食吧！',
          showList: true,
          showBlindBox: false
        };
      case 'blind-box':
        return {
          title: '盲盒时间',
          subtitle: '盲盒时间 12:30 - 13:00限时开放',
          description: '限时开放，快来试试手气！',
          showList: false,
          showBlindBox: true
        };
      case 'after':
        return {
          title: '转让已结束',
          subtitle: '今日转让已结束',
          description: '请明天再来',
          showList: false,
          showBlindBox: false
        };
      default:
        return {
          title: '限时转让',
          subtitle: '限时转让 12:00 - 12:30限时开放',
          description: '快来选择您喜欢的餐食吧！',
          showList: true,
          showBlindBox: false
        };
    }
  };

  const status = getTransferStatus();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 max-w-md mx-auto flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white p-4 flex justify-center items-center gap-3">
        {/* <Link href="/">
          <Button variant="ghost" size="sm" className="p-1">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link> */}
        <h1 className="text-lg font-bold">转让池</h1>
        {/* <div className="ml-auto flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium">{formatTime(currentTime)}</span>
        </div> */}
      </div>

      <div className="p-4">
        {/* Status Header */}
        <Card className="mb-4">
          <CardContent className="p-4 text-center relative pl-10">
            {timePhase === 'limited-transfer' ? 
            <img src="/jim-wait.png" alt="转让池" className="w-[183px] mx-auto mb-4 absolute bottom-[-45px] left-[-21px]" /> : 
            <img src="/jim-chef.png" alt="转让池" className="w-[183px] mx-auto mb-4 absolute bottom-[-45px] left-[-21px]" />}
            <h2 className={`text-lg font-bold mb-1 ${status.showList ? 'text-orange-500' : 'text-gray-600'
              }`}>
              {status.subtitle}
            </h2>
            <p className="text-gray-600 text-sm">
              {status.description}
            </p>

            {availableTransfers > 0 && status.showList && (
              <div className="mt-3">
                <span className="text-xl font-bold text-orange-500">{availableTransfers}</span>
                <span className="text-gray-600 ml-2">份待转让餐食</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transfer List - 限时转让阶段显示 */}
        {status.showList && (
          <div className="space-y-3 mb-4">
            {transferItems.map((item) => (
              <Card key={item.id} className="bg-white">
                <CardContent className="p-3">
                  <div className="flex gap-3">
                    {/* 餐品图片 */}
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Utensils className="w-6 h-6 text-gray-400" />
                    </div>

                    {/* 餐品信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <div className="min-w-0">
                          <h3 className="font-medium text-sm truncate">{item.name}</h3>
                          <p className="text-xs text-gray-500">{item.restaurant}</p>
                        </div>
                        <div className="text-right ml-2">
                          <div className="text-xs text-gray-400">{item.mealType}</div>
                        </div>
                      </div>

                      {/* 标签 */}
                      <div className="flex gap-1 mb-2">
                        {item.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      {/* 食材和热量 */}
                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                        <span>食材：{item.ingredients.join('、')}</span>
                        <div className="flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          <span>{item.calories}Cal</span>
                        </div>
                      </div>

                      {/* 转让信息 */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          转让方：{item.originalOwner}
                        </span>
                        <Button
                          size="sm"
                          onClick={() => handleGetTransfer(item.id)}
                          className="text-xs bg-orange-500 hover:bg-orange-600 text-white"
                        >
                          获取
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Blind Box Section - 盲盒阶段显示 */}
        {status.showBlindBox && (
          <Card className="mb-6">
            <CardContent className="p-6 text-center">
              <div className="mb-4">
                <Gift className="w-16 h-16 mx-auto mb-4 text-orange-500" />
              </div>

              <h2 className="text-xl font-bold mb-2 text-orange-500">
                盲盒时间 开放中
              </h2>

              <p className="text-gray-600 text-sm mb-6">
                限时开放，快来试试手气！
              </p>

              {availableTransfers > 0 && (
                <div className="mb-4">
                  <span className="text-2xl font-bold text-orange-500">{availableTransfers}</span>
                  <span className="text-gray-600 ml-2">份待转让餐食</span>
                </div>
              )}

              <Button
                onClick={handleOpenBlindBox}
                className="w-full py-4 text-lg font-medium bg-blue-500 hover:bg-blue-600 text-white"
              >
                开盲盒
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!status.showList && !status.showBlindBox && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>

              <h3 className="text-lg font-medium text-gray-700 mb-2">
                {timePhase === 'before' ? '等待限时转让开始' : '今日转让已结束'}
              </h3>

              <p className="text-gray-500 text-sm">
                {status.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Rules */}
        <Card className="mt-4">
          <CardContent className="p-4">
            <h3 className="font-medium text-sm mb-2">
              {status.showList ? '限时转让规则' : '盲盒规则'}
            </h3>
            <ul className="text-xs text-gray-600 space-y-1">
              {status.showList ? (
                <>
                  <li>• 12:00-12:30为限时转让时间</li>
                  <li>• 可以直接选择心仪的餐食进行获取</li>
                  <li>• 先到先得，获取后餐食从列表移除</li>
                  <li>• 每人可获取多份转让餐食</li>
                </>
              ) : (
                <>
                  <li>• 每日12:30-13:00为盲盒开放时间</li>
                  <li>• 开放时间内可随机获得一份转让餐食</li>
                  <li>• 获得的餐食将自动加入您的今日订单</li>
                  <li>• 每人每天只能参与一次盲盒</li>
                </>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t max-w-md mx-auto">
        <div className="grid grid-cols-3 py-2">
          <Link href="/">
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 w-full">
              <img src="/dinner-unselect@2x.png" alt="订餐" className="w-5 h-5" />
              <span className="text-xs">订餐</span>
            </Button>
          </Link>
          <Link href="/transfer">
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 text-orange-500 w-full">
              <img src="/return@2x.png" alt="转让池" className="w-5 h-5" />
              <span className="text-xs">转让池</span>
            </Button>
          </Link>
          <Link href="/ranking">
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 w-full">
              <img src="/rank-unselect.png" alt="红黑榜" className="w-5 h-5" />
              <span className="text-xs">红黑榜</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}