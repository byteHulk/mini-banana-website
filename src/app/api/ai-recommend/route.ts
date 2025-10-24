import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { preferences } = await request.json();
    
    // 初始化ZAI SDK
    const zai = await ZAI.create();
    
    // 构建AI推荐提示词
    const prompt = `请根据以下用户偏好，为用户推荐一周工作日（周一到周五）的餐单，包括每天早餐、午餐、晚餐。

用户信息：
- 楼层：${preferences.floor}
- 状态：${preferences.status}
- 爱吃的食物：${preferences.favorites.join('、')}
- 忌口或过敏原：${preferences.allergens.join('、')}

请返回JSON格式的推荐结果，格式如下：
{
  "20": {
    "breakfast": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "lunch": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "dinner": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"}
  },
  "21": {
    "breakfast": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "lunch": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "dinner": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"}
  },
  "22": {
    "breakfast": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "lunch": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "dinner": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"}
  },
  "23": {
    "breakfast": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "lunch": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "dinner": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"}
  },
  "24": {
    "breakfast": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "lunch": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"},
    "dinner": {"name": "菜品名", "brand": "品牌名", "calories": "热量值"}
  }
}

要求：
1. 避免用户忌口或过敏原的食物
2. 优先选择用户爱吃的食物
3. 符合用户的状态需求（如减肥需要低热量，增肌需要高蛋白等）
4. 菜品要多样化，避免重复
5. 品牌选择贵凤凰、川味观等常见品牌
6. 热量控制在合理范围内（早餐300-500Cal，午餐500-700Cal，晚餐400-600Cal）

请只返回JSON，不要包含其他文字说明。`;

    // 调用AI API
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: '你是一个专业的营养师和餐饮推荐专家，擅长根据用户偏好制定健康的餐单。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    // 获取AI回复
    const aiResponse = completion.choices[0]?.message?.content;
    
    if (!aiResponse) {
      throw new Error('AI回复为空');
    }

    // 尝试解析JSON
    let recommendations;
    try {
      // 提取JSON部分
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        recommendations = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('无法找到有效的JSON格式');
      }
    } catch (parseError) {
      console.error('JSON解析失败:', parseError);
      // 返回默认推荐
      recommendations = getDefaultRecommendations();
    }

    return NextResponse.json(recommendations);

  } catch (error) {
    console.error('AI推荐失败:', error);
    // 返回默认推荐
    return NextResponse.json(getDefaultRecommendations());
  }
}

// 默认推荐（当AI失败时使用）
function getDefaultRecommendations() {
  return {
    "20": {
      "breakfast": {"name": "燕麦粥", "brand": "贵凤凰", "calories": "350"},
      "lunch": {"name": "鸡胸肉沙拉", "brand": "贵凤凰", "calories": "450"},
      "dinner": {"name": "蒸蛋羹", "brand": "贵凤凰", "calories": "300"}
    },
    "21": {
      "breakfast": {"name": "全麦面包", "brand": "贵凤凰", "calories": "320"},
      "lunch": {"name": "牛肉面", "brand": "川味观", "calories": "550"},
      "dinner": {"name": "清炒时蔬", "brand": "贵凤凰", "calories": "280"}
    },
    "22": {
      "breakfast": {"name": "煮鸡蛋", "brand": "贵凤凰", "calories": "300"},
      "lunch": {"name": "鱼肉饭", "brand": "贵凤凰", "calories": "480"},
      "dinner": {"name": "豆腐汤", "brand": "贵凤凰", "calories": "320"}
    },
    "23": {
      "breakfast": {"name": "豆浆油条", "brand": "贵凤凰", "calories": "400"},
      "lunch": {"name": "素食套餐", "brand": "贵凤凰", "calories": "420"},
      "dinner": {"name": "小笼包", "brand": "贵凤凰", "calories": "350"}
    },
    "24": {
      "breakfast": {"name": "水果沙拉", "brand": "贵凤凰", "calories": "280"},
      "lunch": {"name": "麻辣香锅", "brand": "贵凤凰", "calories": "520"},
      "dinner": {"name": "粥品", "brand": "贵凤凰", "calories": "300"}
    }
  };
}