import { db } from '@/lib/db';

async function main() {
  console.log('Start seeding...');

  // 创建示例用户
  const user = await db.user.upsert({
    where: { email: 'eddy@example.com' },
    update: {},
    create: {
      email: 'eddy@example.com',
      name: 'Eddy',
      phone: '13800138000',
      floor: '7-11楼',
    },
  });

  console.log('Created user:', user);

  // 创建用户偏好
  const preferences = await db.userPreference.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      status: '减肥',
      loveFoods: JSON.stringify(['牛肉', '鸡肉']),
      avoidFoods: JSON.stringify(['花生']),
      taste: '辣',
    },
  });

  console.log('Created preferences:', preferences);

  // 创建示例餐食
  const meals = await Promise.all([
    db.meal.create({
      data: {
        name: '麻辣香锅',
        restaurant: '贵凤凰',
        ingredients: JSON.stringify(['土豆', '鸡肉', '豆皮', '青菜']),
        calories: 500,
        price: 12,
        tags: JSON.stringify(['辣', '清真']),
        isAvailable: true,
      },
    }),
    db.meal.create({
      data: {
        name: '红烧肉',
        restaurant: '家常菜',
        ingredients: JSON.stringify(['五花肉', '土豆', '胡萝卜']),
        calories: 680,
        price: 15,
        tags: JSON.stringify(['家常', '下饭']),
        isAvailable: true,
      },
    }),
    db.meal.create({
      data: {
        name: '宫保鸡丁',
        restaurant: '川味轩',
        ingredients: JSON.stringify(['鸡肉', '花生', '辣椒', '黄瓜']),
        calories: 450,
        price: 14,
        tags: JSON.stringify(['辣', '川菜']),
        isAvailable: true,
      },
    }),
    db.meal.create({
      data: {
        name: '蒸蛋羹',
        restaurant: '养生坊',
        ingredients: JSON.stringify(['鸡蛋', '葱花', '香油']),
        calories: 280,
        price: 8,
        tags: JSON.stringify(['清淡', '养生']),
        isAvailable: true,
      },
    }),
  ]);

  console.log('Created meals:', meals);

  // 创建今日订单
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const order = await db.order.create({
    data: {
      userId: user.id,
      date: today,
      totalAmount: 36,
      status: 'confirmed',
      orderItems: {
        create: [
          {
            mealId: meals[0].id,
            mealType: 'breakfast',
            price: 12,
          },
          {
            mealId: meals[0].id,
            mealType: 'lunch',
            price: 12,
          },
          {
            mealId: meals[0].id,
            mealType: 'dinner',
            price: 12,
          },
        ],
      },
    },
    include: {
      orderItems: true,
    },
  });

  console.log('Created order:', order);

  // 创建评价
  const reviews = await Promise.all([
    db.review.create({
      data: {
        userId: user.id,
        mealId: meals[0].id,
        rating: 2,
        comment: '太辣了，而且不够新鲜',
        type: 'black',
      },
    }),
    db.review.create({
      data: {
        userId: user.id,
        mealId: meals[1].id,
        rating: 5,
        comment: '味道很好，分量足',
        type: 'red',
      },
    }),
    db.review.create({
      data: {
        userId: user.id,
        mealId: meals[2].id,
        rating: 4,
        comment: '正宗川菜味道，就是花生太多',
        type: 'red',
      },
    }),
  ]);

  console.log('Created reviews:', reviews);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });