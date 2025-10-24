'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  // 用户偏好数据状态
  const [selectedFloor, setSelectedFloor] = useState('10楼');
  const [healthGoal, setHealthGoal] = useState('减肥');
  const [favorites, setFavorites] = useState(['牛肉', '猪肉', '鸡肉', '辣']);
  const [allergens, setAllergens] = useState(['花生', '牛奶', '海鲜']);

  // 楼层选项
  const floorOptions = ['7楼', '8楼', '9楼', '10楼', '11楼'];

  // 健康目标选项
  const healthGoals = ['增肌', '减肥', '贴秋膘', '养生', '随便'];

  // 口味偏好选项
  const favoriteOptions = ['牛肉', '猪肉', '鸡肉', '辣', '清淡', '酸甜', '咸鲜'];

  // 过敏原选项
  const allergenOptions = ['花生', '牛奶', '海鲜', '鸡蛋', '大豆', '坚果', '麸质'];

  // 处理楼层选择（单选）
  const handleFloorSelect = (floor: string) => {
    setSelectedFloor(floor);
  };

  // 处理健康目标选择
  const handleHealthGoalSelect = (goal: string) => {
    setHealthGoal(goal);
  };

  // 处理口味偏好多选
  const handleFavoriteToggle = (favorite: string) => {
    if (favorites.includes(favorite)) {
      setFavorites(favorites.filter(f => f !== favorite));
    } else {
      setFavorites([...favorites, favorite]);
    }
  };

  // 处理过敏原多选
  const handleAllergenToggle = (allergen: string) => {
    if (allergens.includes(allergen)) {
      setAllergens(allergens.filter(a => a !== allergen));
    } else {
      setAllergens([...allergens, allergen]);
    }
  };

  // 添加自定义口味偏好
  const handleAddCustomFavorite = () => {
    const customInput = prompt('请输入您爱吃的食材：');
    if (customInput && customInput.trim()) {
      const newFavorite = customInput.trim();
      if (!favorites.includes(newFavorite)) {
        setFavorites([...favorites, newFavorite]);
      }
    }
  };

  // 添加自定义过敏原
  const handleAddCustomAllergen = () => {
    const customInput = prompt('请输入您的忌口或过敏原：');
    if (customInput && customInput.trim()) {
      const newAllergen = customInput.trim();
      if (!allergens.includes(newAllergen)) {
        setAllergens([...allergens, newAllergen]);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center border-b">
        <Link href="/">
          <Button variant="ghost" size="sm" className="p-1 mr-3">
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Button>
        </Link>
        <h1 className="text-lg font-bold text-gray-800">我的偏好</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* 区块一：我所在楼层 */}
        <Card className="bg-white">
          <CardContent className="p-4">
            <h2 className="text-sm font-bold text-gray-800 mb-3">我所在楼层</h2>
            <div className="flex flex-wrap gap-2">
              {floorOptions.map((floor) => (
                <Button
                  key={floor}
                  variant={selectedFloor === floor ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    selectedFloor === floor 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  onClick={() => handleFloorSelect(floor)}
                >
                  {floor}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 区块二：我的状态 */}
        <Card className="bg-white">
          <CardContent className="p-4">
            <h2 className="text-sm font-bold text-gray-800 mb-3">我的状态</h2>
            <div className="flex flex-wrap gap-2">
              {healthGoals.map((goal) => (
                <Button
                  key={goal}
                  variant={healthGoal === goal ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    healthGoal === goal 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  onClick={() => handleHealthGoalSelect(goal)}
                >
                  {goal}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 区块三：我爱吃的 */}
        <Card className="bg-white">
          <CardContent className="p-4">
            <h2 className="text-sm font-bold text-gray-800 mb-3">我爱吃的</h2>
            <div className="flex flex-wrap gap-2 mb-2">
              {favoriteOptions.map((option) => (
                <Button
                  key={option}
                  variant={favorites.includes(option) ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    favorites.includes(option) 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  onClick={() => handleFavoriteToggle(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            {/* 显示自定义添加的项目 */}
            <div className="flex flex-wrap gap-2">
              {favorites.filter(f => !favoriteOptions.includes(f)).map((customFavorite) => (
                <Button
                  key={customFavorite}
                  variant="default"
                  size="sm"
                  className="text-xs bg-orange-500 text-white border-orange-500"
                  onClick={() => handleFavoriteToggle(customFavorite)}
                >
                  {customFavorite}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="text-xs bg-white text-gray-700 border-gray-300"
                onClick={handleAddCustomFavorite}
              >
                <Plus className="w-3 h-3 mr-1" />
                自定义
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 区块四：我的忌口或过敏原 */}
        <Card className="bg-white">
          <CardContent className="p-4">
            <h2 className="text-sm font-bold text-gray-800 mb-3">我的忌口或过敏原</h2>
            <div className="flex flex-wrap gap-2 mb-2">
              {allergenOptions.map((option) => (
                <Button
                  key={option}
                  variant={allergens.includes(option) ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    allergens.includes(option) 
                      ? 'bg-orange-500 text-white border-orange-500' 
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  onClick={() => handleAllergenToggle(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            {/* 显示自定义添加的项目 */}
            <div className="flex flex-wrap gap-2">
              {allergens.filter(a => !allergenOptions.includes(a)).map((customAllergen) => (
                <Button
                  key={customAllergen}
                  variant="default"
                  size="sm"
                  className="text-xs bg-orange-500 text-white border-orange-500"
                  onClick={() => handleAllergenToggle(customAllergen)}
                >
                  {customAllergen}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="text-xs bg-white text-gray-700 border-gray-300"
                onClick={handleAddCustomAllergen}
              >
                <Plus className="w-3 h-3 mr-1" />
                自定义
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