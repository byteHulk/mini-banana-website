'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, Plus, ArrowRight, ThumbsUp, ThumbsDown, Settings, X, ArrowLeft } from 'lucide-react';
import { WeekDay, Order, OrderItem, Meal } from '@/types';
import Link from 'next/link';

export default function Home() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<WeekDay | null>(null);
  const [todayMeals, setTodayMeals] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMealSlot, setSelectedMealSlot] = useState<{
    date: number;
    mealType: 'breakfast' | 'lunch' | 'dinner';
    meal: any;
  } | null>(null);
  const [orderingSlot, setOrderingSlot] = useState<{
    date: number;
    mealType: 'breakfast' | 'lunch' | 'dinner';
    availableMeals: any[];
  } | null>(null);
  const [selectedMealToOrder, setSelectedMealToOrder] = useState<any>(null);
  const [orderedMeals, setOrderedMeals] = useState<Record<string, any>>({});
  const [showOneClickOrderModal, setShowOneClickOrderModal] = useState(false);
  const [showAIRecommendationModal, setShowAIRecommendationModal] = useState(false);
  const [aiRecommendations, setAIRecommendations] = useState<any>(null);
  const [userPreferences, setUserPreferences] = useState({
    floor: '10楼',
    status: '减肥',
    favorites: ['牛肉', '猪肉', '鸡肉', '辣'],
    allergens: ['花生', '牛奶', '海鲜']
  });
  const [userLikes, setUserLikes] = useState<Record<string, boolean>>({});
  const [userDislikes, setUserDislikes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayMeals();
  }, []);

  const fetchTodayMeals = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // 获取今天的菜品数据
      const [breakfastRes, lunchRes, dinnerRes] = await Promise.all([
        fetch(`/api/meals?date=${today}&mealType=breakfast&available=true`),
        fetch(`/api/meals?date=${today}&mealType=lunch&available=true`),
        fetch(`/api/meals?date=${today}&mealType=dinner&available=true`)
      ]);

      const breakfastData = await breakfastRes.json();
      const lunchData = await lunchRes.json();
      const dinnerData = await dinnerRes.json();

      // 构建今日餐单数据
      const todayMealsData = {
        breakfast: breakfastData[0] ? {
          meal: breakfastData[0],
          isLocked: true,
          orderItem: { id: breakfastData[0].id, price: breakfastData[0].price },
          orderedCount: Math.floor(Math.random() * 150) + 50,
          likedCount: Math.floor(Math.random() * 100) + 50,
          dislikedCount: Math.floor(Math.random() * 20) + 5
        } : null,
        lunch: lunchData[0] ? {
          meal: lunchData[0],
          isLocked: false,
          orderItem: { id: lunchData[0].id, price: lunchData[0].price },
          orderedCount: Math.floor(Math.random() * 150) + 50,
          likedCount: Math.floor(Math.random() * 100) + 50,
          dislikedCount: Math.floor(Math.random() * 20) + 5
        } : null,
        dinner: dinnerData[0] ? {
          meal: dinnerData[0],
          isLocked: false,
          orderItem: { id: dinnerData[0].id, price: dinnerData[0].price },
          orderedCount: Math.floor(Math.random() * 150) + 50,
          likedCount: Math.floor(Math.random() * 100) + 50,
          dislikedCount: Math.floor(Math.random() * 20) + 5
        } : null
      };

      setTodayMeals(todayMealsData);
    } catch (error) {
      console.error('获取今日餐单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    // 固定显示12:05来查看转让池效果
    return '12:05';
  };

  const handleOneClickOrder = () => {
    setShowOneClickOrderModal(true);
  };

  const handleTransfer = (mealType: string) => {
    // TODO: 实现转让逻辑
    console.log(`转让 ${mealType}`);
  };

  const handleCancel = (mealType: string) => {
    // TODO: 实现取消逻辑
    console.log(`取消 ${mealType}`);
  };

  const handleLike = (mealType: string) => {
    const key = mealType;
    const isCurrentlyLiked = userLikes[key];
    const isCurrentlyDisliked = userDislikes[key];
    
    // 如果当前已点赞，取消点赞
    if (isCurrentlyLiked) {
      setUserLikes(prev => {
        const newLikes = { ...prev };
        delete newLikes[key];
        return newLikes;
      });
      // 减少点赞数
      setTodayMeals(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [mealType]: {
            ...prev[mealType],
            likedCount: Math.max(0, prev[mealType].likedCount - 1)
          }
        };
      });
    } else {
      // 如果当前已踩踏，先取消踩踏
      if (isCurrentlyDisliked) {
        setUserDislikes(prev => {
          const newDislikes = { ...prev };
          delete newDislikes[key];
          return newDislikes;
        });
        // 减少踩踏数
        setTodayMeals(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            [mealType]: {
              ...prev[mealType],
              dislikedCount: Math.max(0, prev[mealType].dislikedCount - 1)
            }
          };
        });
      }
      
      // 添加点赞
      setUserLikes(prev => ({ ...prev, [key]: true }));
      // 增加点赞数
      setTodayMeals(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [mealType]: {
            ...prev[mealType],
            likedCount: prev[mealType].likedCount + 1
          }
        };
      });
    }
  };

  const handleDislike = (mealType: string) => {
    const key = mealType;
    const isCurrentlyLiked = userLikes[key];
    const isCurrentlyDisliked = userDislikes[key];
    
    // 如果当前已踩踏，取消踩踏
    if (isCurrentlyDisliked) {
      setUserDislikes(prev => {
        const newDislikes = { ...prev };
        delete newDislikes[key];
        return newDislikes;
      });
      // 减少踩踏数
      setTodayMeals(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [mealType]: {
            ...prev[mealType],
            dislikedCount: Math.max(0, prev[mealType].dislikedCount - 1)
          }
        };
      });
    } else {
      // 如果当前已点赞，先取消点赞
      if (isCurrentlyLiked) {
        setUserLikes(prev => {
          const newLikes = { ...prev };
          delete newLikes[key];
          return newLikes;
        });
        // 减少点赞数
        setTodayMeals(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            [mealType]: {
              ...prev[mealType],
              likedCount: Math.max(0, prev[mealType].likedCount - 1)
            }
          };
        });
      }
      
      // 添加踩踏
      setUserDislikes(prev => ({ ...prev, [key]: true }));
      // 增加踩踏数
      setTodayMeals(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          [mealType]: {
            ...prev[mealType],
            dislikedCount: prev[mealType].dislikedCount + 1
          }
        };
      });
    }
  };

  // 获取指定日期和餐次的菜品
  const getMealForSlot = async (date: number, mealType: 'breakfast' | 'lunch' | 'dinner') => {
    try {
      const dateStr = `2025-10-${date.toString().padStart(2, '0')}`;
      const response = await fetch(`/api/meals?date=${dateStr}&mealType=${mealType}&available=true`);
      const meals = await response.json();
      return meals[0] || null;
    } catch (error) {
      console.error('获取菜品失败:', error);
      return null;
    }
  };

  // 获取指定日期和餐次的所有可选菜品
  const getAvailableMealsForSlot = async (date: number, mealType: 'breakfast' | 'lunch' | 'dinner') => {
    try {
      const dateStr = `2025-10-${date.toString().padStart(2, '0')}`;
      const response = await fetch(`/api/meals?date=${dateStr}&mealType=${mealType}&available=true`);
      const meals = await response.json();
      return meals || [];
    } catch (error) {
      console.error('获取可选菜品失败:', error);
      return [];
    }
  };

  // 处理周历格子点击
  const handleMealSlotClick = async (date: number, mealType: 'breakfast' | 'lunch' | 'dinner', isOrdered: boolean) => {
    if (isOrdered) {
      // 已点餐 - 从orderedMeals状态中获取菜品信息
      const meal = orderedMeals[`${date}-${mealType}`];
      if (meal) {
        setSelectedMealSlot({ date, mealType, meal });
      }
    } else {
      // 未点餐 - 显示点餐界面
      const availableMeals = await getAvailableMealsForSlot(date, mealType);
      setOrderingSlot({ date, mealType, availableMeals });
      setSelectedMealToOrder(null);
    }
  };

  // 关闭菜品详情卡片
  const closeMealDetail = () => {
    setSelectedMealSlot(null);
  };

  // 关闭点餐界面
  const closeOrdering = () => {
    setOrderingSlot(null);
    setSelectedMealToOrder(null);
  };

  // 选择要点的菜品
  const selectMealToOrder = (meal: any) => {
    setSelectedMealToOrder(meal);
  };

  // 确认点餐
  const confirmOrder = () => {
    if (selectedMealToOrder && orderingSlot) {
      console.log(`确认点餐: ${orderingSlot.date}号 ${orderingSlot.mealType} - ${selectedMealToOrder.name}`);
      
      // 将菜品添加到已点餐状态
      const key = `${orderingSlot.date}-${orderingSlot.mealType}`;
      setOrderedMeals(prev => ({
        ...prev,
        [key]: selectedMealToOrder
      }));
      
      closeOrdering();
    }
  };

  // 获取餐次名称
  const getMealTypeName = (mealType: 'breakfast' | 'lunch' | 'dinner') => {
    switch (mealType) {
      case 'breakfast': return '早餐';
      case 'lunch': return '午餐';
      case 'dinner': return '晚餐';
      default: return '';
    }
  };

  // 处理转让
  const handleTransferMeal = () => {
    if (selectedMealSlot) {
      console.log(`转让 ${selectedMealSlot.date}号 ${selectedMealSlot.mealType}`);
      closeMealDetail();
    }
  };

  // 处理取消
  const handleCancelMeal = () => {
    if (selectedMealSlot) {
      console.log(`取消 ${selectedMealSlot.date}号 ${selectedMealSlot.mealType}`);
      
      // 从已点餐状态中移除菜品
      const key = `${selectedMealSlot.date}-${selectedMealSlot.mealType}`;
      setOrderedMeals(prev => {
        const newOrderedMeals = { ...prev };
        delete newOrderedMeals[key];
        return newOrderedMeals;
      });
      
      closeMealDetail();
    }
  };

  // 处理一键点餐确认
  const handleConfirmOneClickOrder = async () => {
    try {
      // 调用AI推荐API
      const response = await fetch('/api/ai-recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preferences: userPreferences
        })
      });
      
      const recommendations = await response.json();
      setAIRecommendations(recommendations);
      setShowOneClickOrderModal(false);
      setShowAIRecommendationModal(true);
    } catch (error) {
      console.error('获取AI推荐失败:', error);
    }
  };

  // 应用AI推荐
  const applyAIRecommendations = () => {
    if (aiRecommendations) {
      const newOrderedMeals = { ...orderedMeals };
      
      // 将AI推荐的菜品添加到已点餐状态
      Object.entries(aiRecommendations).forEach(([date, meals]: [string, any]) => {
        const dateNum = parseInt(date);
        ['breakfast', 'lunch', 'dinner'].forEach((mealType) => {
          if (meals[mealType]) {
            const key = `${dateNum}-${mealType}`;
            newOrderedMeals[key] = meals[mealType];
          }
        });
      });
      
      setOrderedMeals(newOrderedMeals);
      setShowAIRecommendationModal(false);
    }
  };

  // 更新用户偏好
  const updateUserPreferences = (key: string, value: any) => {
    setUserPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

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
      <div className="bg-white p-4 flex justify-between items-center border-b">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-gray-600" />
          <div className="text-xs">
            <div className="font-medium">Eddy</div>
            <div className="text-gray-500">10L · 减肥 · 牛肉</div>
          </div>
        </div>
        <h1 className="text-lg font-bold text-orange-500">Z食代</h1>
        <div className="flex items-center gap-2">
          <Link href="/settings">
            <Button variant="ghost" size="sm" className="p-1">
              <Settings className="w-4 h-4 text-gray-600" />
            </Button>
          </Link>
          <Clock className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium">{formatTime(currentTime)}</span>
        </div>
      </div>

      {/* One Click Order Button */}
      <div className="px-4 py-3">
        <Button 
          onClick={handleOneClickOrder}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2"
        >
          一键点餐
        </Button>
      </div>

      {/* Calendar */}
      <div className="px-4 pb-4">
        <Card className="bg-white">
          <CardContent className="p-4">
            <div className="text-xs text-gray-600 mb-2 text-center">
              2025.10.20 - 2025.10.26
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {/* Dates above weekdays */}
              {Array.from({ length: 7 }, (_, i) => {
                const date = 20 + i; // 20-26号
                return (
                  <div key={i} className="text-xs font-medium text-gray-700 py-1">
                    {date}
                  </div>
                );
              })}
              {['一', '二', '三', '四', '五', '六', '日'].map((day, index) => (
                <div key={index} className="text-xs font-medium text-gray-600 py-1">
                  {day}
                </div>
              ))}
              {/* Calendar days with meal slots */}
              {Array.from({ length: 7 }, (_, i) => {
                const date = 20 + i; // 20-26号
                
                // 检查每个格子是否已点餐
                const breakfastOrdered = !!orderedMeals[`${date}-breakfast`];
                const lunchOrdered = !!orderedMeals[`${date}-lunch`];
                const dinnerOrdered = !!orderedMeals[`${date}-dinner`];
                
                return (
                  <div key={i} className="space-y-1">
                    {/* Three meal slots */}
                    <div className="space-y-1">
                      {/* Breakfast */}
                      <div 
                        className={`h-5 w-5 mx-auto rounded cursor-pointer transition-colors ${
                          breakfastOrdered ? 'bg-gray-400 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                        onClick={() => handleMealSlotClick(date, 'breakfast', breakfastOrdered)}
                      ></div>
                      {/* Lunch */}
                      <div 
                        className={`h-5 w-5 mx-auto rounded cursor-pointer transition-colors ${
                          lunchOrdered ? 'bg-gray-400 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                        onClick={() => handleMealSlotClick(date, 'lunch', lunchOrdered)}
                      ></div>
                      {/* Dinner */}
                      <div 
                        className={`h-5 w-5 mx-auto rounded cursor-pointer transition-colors ${
                          dinnerOrdered ? 'bg-gray-400 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                        onClick={() => handleMealSlotClick(date, 'dinner', dinnerOrdered)}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Menu */}
      <div className="px-4 pb-4">
        <h2 className="text-sm font-medium text-gray-700 mb-2">今日餐单</h2>
        <div className="space-y-2">
          {/* Breakfast */}
          {todayMeals?.breakfast && (
            <Card className="bg-white">
              <CardContent className="p-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">早餐</span>
                      {todayMeals.breakfast.isLocked && (
                        <Badge variant="outline" className="text-xs">不可更改</Badge>
                      )}
                    </div>
                    <h3 className="font-medium text-sm mb-1">
                      {todayMeals.breakfast.meal.name}
                    </h3>
                    <p className="text-xs text-gray-600 mb-1">
                      品牌：{todayMeals.breakfast.meal.brand}
                    </p>
                    {todayMeals.breakfast.meal.foods && (
                      <p className="text-xs text-gray-600 mb-1">
                        食材：{JSON.parse(todayMeals.breakfast.meal.foods).join('、')}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{todayMeals.breakfast.meal.calories}Cal</span>
                    </div>
                    
                    {/* 已点人数、点赞、踩踏 */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">已点:</span>
                        <span className="text-xs font-medium text-gray-600">{todayMeals.breakfast.orderedCount}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleLike('breakfast')}
                        className={`h-6 px-2 text-xs ${
                          userLikes['breakfast'] 
                            ? 'text-green-600 bg-green-50 hover:bg-green-100' 
                            : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 mr-1 ${userLikes['breakfast'] ? 'fill-current' : ''}`} />
                        {todayMeals.breakfast.likedCount}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleDislike('breakfast')}
                        className={`h-6 px-2 text-xs ${
                          userDislikes['breakfast'] 
                            ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                            : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <ThumbsDown className={`w-3 h-3 mr-1 ${userDislikes['breakfast'] ? 'fill-current' : ''}`} />
                        {todayMeals.breakfast.dislikedCount}
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {!todayMeals.breakfast.isLocked && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleTransfer('breakfast')}
                          className="text-xs"
                        >
                          转让
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleCancel('breakfast')}
                          className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          取消
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lunch */}
          {todayMeals?.lunch && (
            <Card className="bg-white">
              <CardContent className="p-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">午餐</span>
                    </div>
                    <h3 className="font-medium text-sm mb-1">
                      {todayMeals.lunch.meal.name}
                    </h3>
                    <p className="text-xs text-gray-600 mb-1">
                      品牌：{todayMeals.lunch.meal.brand}
                    </p>
                    {todayMeals.lunch.meal.foods && (
                      <p className="text-xs text-gray-600 mb-1">
                        食材：{JSON.parse(todayMeals.lunch.meal.foods).join('、')}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{todayMeals.lunch.meal.calories}Cal</span>
                    </div>
                    
                    {/* 已点人数、点赞、踩踏 */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">已点:</span>
                        <span className="text-xs font-medium text-gray-600">{todayMeals.lunch.orderedCount}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleLike('lunch')}
                        className={`h-6 px-2 text-xs ${
                          userLikes['lunch'] 
                            ? 'text-green-600 bg-green-50 hover:bg-green-100' 
                            : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 mr-1 ${userLikes['lunch'] ? 'fill-current' : ''}`} />
                        {todayMeals.lunch.likedCount}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleDislike('lunch')}
                        className={`h-6 px-2 text-xs ${
                          userDislikes['lunch'] 
                            ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                            : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <ThumbsDown className={`w-3 h-3 mr-1 ${userDislikes['lunch'] ? 'fill-current' : ''}`} />
                        {todayMeals.lunch.dislikedCount}
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleTransfer('lunch')}
                      className="text-xs"
                    >
                      转让
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleCancel('lunch')}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      取消
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Dinner */}
          {todayMeals?.dinner && (
            <Card className="bg-white">
              <CardContent className="p-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">晚餐</span>
                    </div>
                    <h3 className="font-medium text-sm mb-1">
                      {todayMeals.dinner.meal.name}
                    </h3>
                    <p className="text-xs text-gray-600 mb-1">
                      品牌：{todayMeals.dinner.meal.brand}
                    </p>
                    {todayMeals.dinner.meal.foods && (
                      <p className="text-xs text-gray-600 mb-1">
                        食材：{JSON.parse(todayMeals.dinner.meal.foods).join('、')}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{todayMeals.dinner.meal.calories}Cal</span>
                    </div>
                    
                    {/* 已点人数、点赞、踩踏 */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">已点:</span>
                        <span className="text-xs font-medium text-gray-600">{todayMeals.dinner.orderedCount}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleLike('dinner')}
                        className={`h-6 px-2 text-xs ${
                          userLikes['dinner'] 
                            ? 'text-green-600 bg-green-50 hover:bg-green-100' 
                            : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 mr-1 ${userLikes['dinner'] ? 'fill-current' : ''}`} />
                        {todayMeals.dinner.likedCount}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleDislike('dinner')}
                        className={`h-6 px-2 text-xs ${
                          userDislikes['dinner'] 
                            ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                            : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <ThumbsDown className={`w-3 h-3 mr-1 ${userDislikes['dinner'] ? 'fill-current' : ''}`} />
                        {todayMeals.dinner.dislikedCount}
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleTransfer('dinner')}
                      className="text-xs"
                    >
                      转让
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleCancel('dinner')}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      取消
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Meal Detail Modal */}
      {selectedMealSlot && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <Card className="bg-white w-full max-w-sm shadow-lg">
            <CardContent className="p-4">
              {/* Header with close button */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-medium text-sm mb-1">
                    {selectedMealSlot.meal.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    品牌：{selectedMealSlot.meal.brand}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-1 h-6 w-6"
                  onClick={closeMealDetail}
                >
                  <X className="w-4 h-4 text-gray-600" />
                </Button>
              </div>

              {/* Food ingredients */}
              {selectedMealSlot.meal.foods && (
                <div className="mb-3">
                  <p className="text-xs text-gray-600 mb-1">食材：</p>
                  <p className="text-xs text-gray-800">
                    {JSON.parse(selectedMealSlot.meal.foods).join('、')}
                  </p>
                </div>
              )}

              {/* Calories */}
              <div className="mb-4">
                <p className="text-xs text-gray-600">
                  热量：{selectedMealSlot.meal.calories}Cal
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={handleTransferMeal}
                >
                  转让
                </Button>
                <Button 
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleCancelMeal}
                >
                  取消
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Ordering Modal */}
      {orderingSlot && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <Card className="bg-white w-full max-w-md shadow-lg relative z-10 max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="bg-white p-4 flex justify-between items-center border-b">
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-1"
                  onClick={closeOrdering}
                >
                  <ArrowLeft className="w-4 h-4 text-gray-600" />
                </Button>
                <div>
                  <h1 className="text-lg font-bold text-orange-500">Z食代</h1>
                  <p className="text-xs text-gray-600">
                    {orderingSlot.date}号 {getMealTypeName(orderingSlot.mealType)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium">{formatTime(currentTime)}</span>
              </div>
            </div>

            {/* Meal List */}
            <div className="bg-gray-50 p-4 overflow-y-auto" style={{ maxHeight: 'calc(60vh - 80px)' }}>
              <div className="space-y-3">
                {orderingSlot.availableMeals.map((meal) => (
                  <Card 
                    key={meal.id} 
                    className={`bg-white cursor-pointer transition-all ${
                      selectedMealToOrder?.id === meal.id 
                        ? 'ring-2 ring-orange-500 bg-orange-50' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => selectMealToOrder(meal)}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-sm mb-1">
                            {meal.name}
                          </h3>
                          <p className="text-xs text-gray-600 mb-1">
                            品牌：{meal.brand}
                          </p>
                          {meal.foods && (
                            <p className="text-xs text-gray-600 mb-1">
                              食材：{JSON.parse(meal.foods).join('、')}
                            </p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{meal.calories}Cal</span>
                          </div>
                        </div>
                        {selectedMealToOrder?.id === meal.id && (
                          <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Bottom Confirm Button */}
            <div className="bg-white border-t p-4">
              <Button 
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={!selectedMealToOrder}
                onClick={confirmOrder}
              >
                {selectedMealToOrder ? '确认点餐' : '请选择菜品'}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* One Click Order Confirmation Modal */}
      {showOneClickOrderModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <Card className="bg-white w-full max-w-md shadow-lg relative z-10">
            <CardContent className="p-4">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">我的偏好</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-1 h-6 w-6"
                  onClick={() => setShowOneClickOrderModal(false)}
                >
                  <X className="w-4 h-4 text-gray-600" />
                </Button>
              </div>

              {/* User Preferences Sections */}
              <div className="space-y-4">
                {/* Floor Section */}
                <div>
                  <h4 className="text-sm font-bold text-gray-800 mb-3">我所在楼层</h4>
                  <div className="flex flex-wrap gap-2">
                    {['7楼', '8楼', '9楼', '10楼', '11楼'].map((floor) => (
                      <Button
                        key={floor}
                        variant={userPreferences.floor === floor ? "default" : "outline"}
                        size="sm"
                        className={`text-xs ${
                          userPreferences.floor === floor 
                            ? 'bg-orange-500 text-white border-orange-500' 
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                        onClick={() => updateUserPreferences('floor', floor)}
                      >
                        {floor}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Status Section */}
                <div>
                  <h4 className="text-sm font-bold text-gray-800 mb-3">我的状态</h4>
                  <div className="flex flex-wrap gap-2">
                    {['增肌', '减肥', '贴秋膘', '养生', '随便'].map((status) => (
                      <Button
                        key={status}
                        variant={userPreferences.status === status ? "default" : "outline"}
                        size="sm"
                        className={`text-xs ${
                          userPreferences.status === status 
                            ? 'bg-orange-500 text-white border-orange-500' 
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                        onClick={() => updateUserPreferences('status', status)}
                      >
                        {status}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Favorites Section */}
                <div>
                  <h4 className="text-sm font-bold text-gray-800 mb-3">我爱吃的</h4>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {['牛肉', '猪肉', '鸡肉', '辣', '清淡', '酸甜', '咸鲜'].map((food) => (
                      <Button
                        key={food}
                        variant={userPreferences.favorites.includes(food) ? "default" : "outline"}
                        size="sm"
                        className={`text-xs ${
                          userPreferences.favorites.includes(food) 
                            ? 'bg-orange-500 text-white border-orange-500' 
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                        onClick={() => {
                          const favorites = userPreferences.favorites.includes(food)
                            ? userPreferences.favorites.filter(f => f !== food)
                            : [...userPreferences.favorites, food];
                          updateUserPreferences('favorites', favorites);
                        }}
                      >
                        {food}
                      </Button>
                    ))}
                  </div>
                  {/* 显示自定义添加的项目 */}
                  <div className="flex flex-wrap gap-2">
                    {userPreferences.favorites.filter(f => !['牛肉', '猪肉', '鸡肉', '辣', '清淡', '酸甜', '咸鲜'].includes(f)).map((customFavorite) => (
                      <Button
                        key={customFavorite}
                        variant="default"
                        size="sm"
                        className="text-xs bg-orange-500 text-white border-orange-500"
                        onClick={() => {
                          const favorites = userPreferences.favorites.filter(f => f !== customFavorite);
                          updateUserPreferences('favorites', favorites);
                        }}
                      >
                        {customFavorite}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white text-gray-700 border-gray-300"
                      onClick={() => {
                        const customInput = prompt('请输入您爱吃的食材：');
                        if (customInput && customInput.trim()) {
                          const newFavorite = customInput.trim();
                          if (!userPreferences.favorites.includes(newFavorite)) {
                            updateUserPreferences('favorites', [...userPreferences.favorites, newFavorite]);
                          }
                        }
                      }}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      自定义
                    </Button>
                  </div>
                </div>

                {/* Allergens Section */}
                <div>
                  <h4 className="text-sm font-bold text-gray-800 mb-3">我的忌口或过敏原</h4>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {['花生', '牛奶', '海鲜', '鸡蛋', '大豆', '坚果', '麸质'].map((allergen) => (
                      <Button
                        key={allergen}
                        variant={userPreferences.allergens.includes(allergen) ? "default" : "outline"}
                        size="sm"
                        className={`text-xs ${
                          userPreferences.allergens.includes(allergen) 
                            ? 'bg-orange-500 text-white border-orange-500' 
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                        onClick={() => {
                          const allergens = userPreferences.allergens.includes(allergen)
                            ? userPreferences.allergens.filter(a => a !== allergen)
                            : [...userPreferences.allergens, allergen];
                          updateUserPreferences('allergens', allergens);
                        }}
                      >
                        {allergen}
                      </Button>
                    ))}
                  </div>
                  {/* 显示自定义添加的项目 */}
                  <div className="flex flex-wrap gap-2">
                    {userPreferences.allergens.filter(a => !['花生', '牛奶', '海鲜', '鸡蛋', '大豆', '坚果', '麸质'].includes(a)).map((customAllergen) => (
                      <Button
                        key={customAllergen}
                        variant="default"
                        size="sm"
                        className="text-xs bg-orange-500 text-white border-orange-500"
                        onClick={() => {
                          const allergens = userPreferences.allergens.filter(a => a !== customAllergen);
                          updateUserPreferences('allergens', allergens);
                        }}
                      >
                        {customAllergen}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white text-gray-700 border-gray-300"
                      onClick={() => {
                        const customInput = prompt('请输入您的忌口或过敏原：');
                        if (customInput && customInput.trim()) {
                          const newAllergen = customInput.trim();
                          if (!userPreferences.allergens.includes(newAllergen)) {
                            updateUserPreferences('allergens', [...userPreferences.allergens, newAllergen]);
                          }
                        }
                      }}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      自定义
                    </Button>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8">
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3"
                  onClick={handleConfirmOneClickOrder}
                >
                  一键点餐
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* AI Recommendation Modal */}
      {showAIRecommendationModal && aiRecommendations && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <Card className="bg-white w-full max-w-md shadow-lg relative z-10 max-h-[80vh] overflow-hidden">
            <CardContent className="p-4">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">AI推荐餐单</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-1 h-6 w-6"
                  onClick={() => setShowAIRecommendationModal(false)}
                >
                  <X className="w-4 h-4 text-gray-600" />
                </Button>
              </div>

              {/* Recommendations */}
              <div className="space-y-4 overflow-y-auto" style={{ maxHeight: '60vh' }}>
                {Object.entries(aiRecommendations).map(([date, meals]: [string, any]) => {
                  const dateNum = parseInt(date);
                  const weekDay = ['周一', '周二', '周三', '周四', '周五'][dateNum - 20]; // 20-24对应周一到周五
                  
                  return (
                    <div key={date} className="border rounded-lg p-3">
                      <h4 className="font-medium text-sm mb-2">{weekDay} ({dateNum}号)</h4>
                      <div className="space-y-2">
                        {['breakfast', 'lunch', 'dinner'].map((mealType) => {
                          const meal = meals[mealType];
                          if (!meal) return null;
                          
                          const mealTypeNames = {
                            breakfast: '早餐',
                            lunch: '午餐',
                            dinner: '晚餐'
                          };
                          
                          return (
                            <div key={mealType} className="flex items-center gap-2 text-sm">
                              <span className="text-gray-600 w-12">{mealTypeNames[mealType]}:</span>
                              <span className="font-medium">{meal.name}</span>
                              <span className="text-gray-500 text-xs">({meal.brand})</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex gap-2">
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowAIRecommendationModal(false)}
                >
                  取消
                </Button>
                <Button 
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                  onClick={applyAIRecommendations}
                >
                  应用推荐
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t max-w-md mx-auto">
        <div className="grid grid-cols-3 py-2">
          <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 text-orange-500">
            <img src="/dinner@2x.png" alt="订餐" className="w-5 h-5" />
            <span className="text-xs">订餐</span>
          </Button>
          <Link href="/transfer">
            <Button variant="ghost" className="flex flex-col gap-1 h-auto py-2 w-full">
              <img src="/return-unselect@2x.png" alt="转让池" className="w-5 h-5" />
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