'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, User, Heart, X, Check } from 'lucide-react';
import Link from 'next/link';

const floorOptions = ['1-3楼', '4-6楼', '7-11楼', '12-15楼', '16楼以上'];
const statusOptions = ['增肌', '减肥', '贴秋膘', '养生', '随便'];
const loveFoodOptions = ['牛肉', '猪肉', '鸡肉', '鱼肉', '蔬菜', '豆腐'];
const avoidFoodOptions = ['花生', '牛奶', '海鲜', '鸡蛋', '坚果', '芝麻'];
const tasteOptions = ['辣', '清淡', '酸甜', '咸鲜', '清真'];

export default function PreferencesPage() {
  const [selectedFloor, setSelectedFloor] = useState('7-11楼');
  const [selectedStatus, setSelectedStatus] = useState('减肥');
  const [selectedLoveFoods, setSelectedLoveFoods] = useState(['牛肉']);
  const [selectedAvoidFoods, setSelectedAvoidFoods] = useState(['花生']);
  const [selectedTaste, setSelectedTaste] = useState('辣');

  const toggleSelection = (
    current: string[],
    setter: (items: string[]) => void,
    item: string
  ) => {
    if (current.includes(item)) {
      setter(current.filter(i => i !== item));
    } else {
      setter([...current, item]);
    }
  };

  const handleSave = () => {
    // TODO: 保存偏好设置
    console.log('保存偏好设置', {
      floor: selectedFloor,
      status: selectedStatus,
      loveFoods: selectedLoveFoods,
      avoidFoods: selectedAvoidFoods,
      taste: selectedTaste
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 border-b">
        <Link href="/">
          <Button variant="ghost" size="sm" className="p-1">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-bold">我的偏好</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* 配送/取餐范围 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-orange-500" />
              配送/取餐范围
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {floorOptions.map((floor) => (
                <Badge
                  key={floor}
                  variant={selectedFloor === floor ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedFloor === floor 
                      ? 'bg-orange-500 text-white' 
                      : 'hover:bg-orange-100'
                  }`}
                  onClick={() => setSelectedFloor(floor)}
                >
                  {floor}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 我的状态 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">我的状态</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => (
                <Badge
                  key={status}
                  variant={selectedStatus === status ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedStatus === status 
                      ? 'bg-orange-500 text-white' 
                      : 'hover:bg-orange-100'
                  }`}
                  onClick={() => setSelectedStatus(status)}
                >
                  {status}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 我爱吃的 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500" />
              我爱吃的
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {loveFoodOptions.map((food) => (
                <Badge
                  key={food}
                  variant={selectedLoveFoods.includes(food) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedLoveFoods.includes(food) 
                      ? 'bg-red-500 text-white' 
                      : 'hover:bg-red-100'
                  }`}
                  onClick={() => toggleSelection(selectedLoveFoods, setSelectedLoveFoods, food)}
                >
                  {selectedLoveFoods.includes(food) && (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  {food}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 我的忌口或过敏原 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <X className="w-4 h-4 text-orange-500" />
              我的忌口或过敏原
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {avoidFoodOptions.map((food) => (
                <Badge
                  key={food}
                  variant={selectedAvoidFoods.includes(food) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedAvoidFoods.includes(food) 
                      ? 'bg-orange-500 text-white' 
                      : 'hover:bg-orange-100'
                  }`}
                  onClick={() => toggleSelection(selectedAvoidFoods, setSelectedAvoidFoods, food)}
                >
                  {selectedAvoidFoods.includes(food) && (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  {food}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 口味偏好 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">口味偏好</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {tasteOptions.map((taste) => (
                <Badge
                  key={taste}
                  variant={selectedTaste === taste ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedTaste === taste 
                      ? 'bg-orange-500 text-white' 
                      : 'hover:bg-orange-100'
                  }`}
                  onClick={() => setSelectedTaste(taste)}
                >
                  {taste}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 保存按钮 */}
        <Button 
          onClick={handleSave}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3"
        >
          保存偏好设置
        </Button>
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