'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function ApiTestPage() {
  const [testResults, setTestResults] = useState<any[]>([]);

  const addResult = (test: string, success: boolean, data?: any) => {
    setTestResults(prev => [...prev, { test, success, data, timestamp: new Date() }]);
  };

  const testMealsAPI = async () => {
    try {
      const response = await fetch('/api/meals?available=true');
      const data = await response.json();
      addResult('获取可用餐食', response.ok, data);
    } catch (error) {
      addResult('获取可用餐食', false, error);
    }
  };

  const testOrdersAPI = async () => {
    try {
      const userId = 'cmh4ehbt20000qbb1acrl6b45'; // 测试用户ID
      const response = await fetch(`/api/orders?userId=${userId}`);
      const data = await response.json();
      addResult('获取用户订单', response.ok, data);
    } catch (error) {
      addResult('获取用户订单', false, error);
    }
  };

  const testPreferencesAPI = async () => {
    try {
      const userId = 'cmh4ehbt20000qbb1acrl6b45'; // 测试用户ID
      const response = await fetch(`/api/preferences?userId=${userId}`);
      const data = await response.json();
      addResult('获取用户偏好', response.ok, data);
    } catch (error) {
      addResult('获取用户偏好', false, error);
    }
  };

  const testReviewsAPI = async () => {
    try {
      const response = await fetch('/api/reviews?type=black');
      const data = await response.json();
      addResult('获取黑榜评价', response.ok, data);
    } catch (error) {
      addResult('获取黑榜评价', false, error);
    }
  };

  const testTransfersAPI = async () => {
    try {
      const response = await fetch('/api/transfers?status=available');
      const data = await response.json();
      addResult('获取可用转让', response.ok, data);
    } catch (error) {
      addResult('获取可用转让', false, error);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="outline">返回首页</Button>
          </Link>
          <h1 className="text-2xl font-bold">API 测试页面</h1>
          <Button variant="outline" onClick={clearResults}>
            清空结果
          </Button>
        </div>

        {/* API 测试按钮 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>API 端点测试</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Button onClick={testMealsAPI} variant="outline">
                测试餐食 API
              </Button>
              <Button onClick={testOrdersAPI} variant="outline">
                测试订单 API
              </Button>
              <Button onClick={testPreferencesAPI} variant="outline">
                测试偏好 API
              </Button>
              <Button onClick={testReviewsAPI} variant="outline">
                测试评价 API
              </Button>
              <Button onClick={testTransfersAPI} variant="outline">
                测试转让 API
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 测试结果 */}
        <Card>
          <CardHeader>
            <CardTitle>测试结果</CardTitle>
          </CardHeader>
          <CardContent>
            {testResults.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                点击上方按钮开始测试 API
              </p>
            ) : (
              <div className="space-y-4">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      result.success
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={result.success ? 'default' : 'destructive'}
                          className={result.success ? 'bg-green-500' : ''}
                        >
                          {result.success ? '成功' : '失败'}
                        </Badge>
                        <span className="font-medium">{result.test}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {result.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    
                    {result.data && (
                      <div className="mt-2">
                        <details className="cursor-pointer">
                          <summary className="text-sm text-gray-600 hover:text-gray-800">
                            查看响应数据
                          </summary>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-40">
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}