'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ThumbsUp, ThumbsDown, Star, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';

export default function RankingPage() {
  const [activeTab, setActiveTab] = useState<'red' | 'black'>('red');
  const [loading, setLoading] = useState(true);
  const [meals, setMeals] = useState<any[]>([]);

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const res = await fetch('/api/meals?available=true');
      const data = await res.json();
      
      // 模拟评价数据，为每个菜品添加评分和评价数量
      const mealsWithRatings = data.map((meal: any) => ({
        ...meal,
        rating: Math.random() * 3 + 2, // 2-5分
        reviewCount: Math.floor(Math.random() * 200) + 50 // 50-250条评价
      }));

      setMeals(mealsWithRatings);
    } catch (error) {
      console.error('获取菜品数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 根据评分排序，分离红榜和黑榜
  const sortedMeals = [...meals].sort((a, b) => b.rating - a.rating);
  const redList = sortedMeals.slice(0, 3);
  const blackList = [...sortedMeals].reverse().slice(0, 3);

  const handleParticipate = () => {
    // TODO: 跳转到评价页面
    console.log('参与评价');
  };

  const renderMealCard = (item: any, rank: number, type: 'black' | 'red') => (
    <Card key={item.id} className="mb-3">
      <CardContent className="p-4">
        <div className="flex gap-3">
          {/* Rank Badge */}
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
            type === 'black' ? 'bg-black' : 'bg-red-500'
          }`}>
            {rank}
          </div>
          
          {/* Meal Image */}
          <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
            <img 
              src={item.imageUrl || '/api/placeholder/80/80'} 
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/api/placeholder/80/80';
              }}
            />
          </div>
          
          {/* Meal Info */}
          <div className="flex-1">
            <h3 className="font-medium text-base mb-1">
              {item.name}
            </h3>
            <p className="text-sm text-gray-500 mb-1">{item.brand}</p>
            
            {/* Tags */}
            <div className="flex gap-1 mb-2">
              {item.tags && JSON.parse(item.tags).map((tag: string, index: number) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            
            {/* Rating and Reviews */}
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Star className={`w-4 h-4 ${
                  type === 'black' ? 'text-black' : 'text-red-500'
                }`} />
                <span className="font-medium">{item.rating.toFixed(1)}</span>
              </div>
              <span className="text-gray-500">{item.reviewCount}条评价</span>
              <span className={`font-bold ${
                type === 'black' ? 'text-black' : 'text-red-500'
              }`}>
                ¥{item.price}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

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
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 border-b">
        <Link href="/">
          <Button variant="ghost" size="sm" className="p-1">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-bold">红黑榜</h1>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white px-4 py-3 border-b">
        <div className="flex gap-4">
          <Button
            variant={activeTab === 'red' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('red')}
            className={`flex items-center gap-2 ${
              activeTab === 'red' 
                ? 'bg-red-500 text-white' 
                : 'text-gray-600 hover:text-red-500'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            红榜
          </Button>
          <Button
            variant={activeTab === 'black' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('black')}
            className={`flex items-center gap-2 ${
              activeTab === 'black' 
                ? 'bg-black text-white' 
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            黑榜
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'red' ? (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <ThumbsUp className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-bold text-red-500">红榜 TOP 3</h2>
              <span className="text-sm text-gray-500">强烈推荐</span>
            </div>
            {redList.map((item, index) => renderMealCard(item, index + 1, 'red'))}
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <ThumbsDown className="w-5 h-5 text-black" />
              <h2 className="text-lg font-bold">黑榜 TOP 3</h2>
              <span className="text-sm text-gray-500">踩雷预警</span>
            </div>
            {blackList.map((item, index) => renderMealCard(item, index + 1, 'black'))}
          </div>
        )}

        {/* Participate Section */}
        <Card className="mt-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-base mb-1">参与评价</h3>
                <p className="text-sm text-gray-600">
                  用餐后分享您的体验，帮助其他用户做出选择
                </p>
              </div>
              <Button 
                onClick={handleParticipate}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                去评价
              </Button>
            </div>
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
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 w-full">
              <img src="/return-unselect@2x.png" alt="转让池" className="w-5 h-5" />
              <span className="text-xs">转让池</span>
            </Button>
          </Link>
          <Link href="/ranking">
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 text-orange-500 w-full">
              <img src="/rank.png" alt="红黑榜" className="w-5 h-5" />
              <span className="text-xs">红黑榜</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}