require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('Connected to MongoDB');
    
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});
    await Order.deleteMany({});
    
    console.log('Cleared existing data');
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const customer1 = await User.create({
      name: 'John Doe',
      account: 'john',
      password: hashedPassword,
      email: 'john@example.com',
      phoneNumber: '+852 9123 4567',
      role: 'customer'
    });
    
    const customer2 = await User.create({
      name: 'Jane Smith',
      account: 'jane',
      password: hashedPassword,
      email: 'jane@example.com',
      phoneNumber: '+852 9234 5678',
      role: 'customer'
    });
    
    console.log('Created customers');
    
    const restaurantOwner1 = await User.create({
      name: 'The Market Owner',
      account: 'market',
      password: hashedPassword,
      email: 'market@example.com',
      phoneNumber: '+852 2345 6789',
      role: 'restaurant'
    });
    
    const restaurantOwner2 = await User.create({
      name: 'Hay Wong Owner',
      account: 'haywong',
      password: hashedPassword,
      email: 'haywong@example.com',
      phoneNumber: '+852 3456 7890',
      role: 'restaurant'
    });
    
    const restaurantOwner3 = await User.create({
      name: 'Restaurant Owner 3',
      account: 'resto3',
      password: hashedPassword,
      email: 'resto3@example.com',
      phoneNumber: '+852 4567 8901',
      role: 'restaurant'
    });
    
    console.log('Created restaurant owners');
    
    const deliveryman1 = await User.create({
      name: 'Mike Wilson',
      account: 'mike',
      password: hashedPassword,
      email: 'mike@example.com',
      phoneNumber: '+852 5678 9012',
      role: 'deliveryman'
    });
    
    const deliveryman2 = await User.create({
      name: 'Sarah Brown',
      account: 'sarah',
      password: hashedPassword,
      email: 'sarah@example.com',
      phoneNumber: '+852 6789 0123',
      role: 'deliveryman'
    });
    
    console.log('Created deliverymen');
    
    const restaurant1 = await Restaurant.create({
      name: 'The Market',
      address: '2/F, Hotel ICON, 17 Science Museum Road, Tsim Sha Tsui',
      distance: '180m',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
      userId: restaurantOwner1._id
    });
    
    const restaurant2 = await Restaurant.create({
      name: '尚好記清湯牛腩',
      address: 'Shop WEK B1-4, B1/F, Ticketing Concourse, Hong Kong West Kowloon Station, 3 Austin Road West, Tsim Sha Tsui',
      distance: '147m',
      image: 'https://images.unsplash.com/photo-1555992336-fb0d29498b13?w=400',
      userId: restaurantOwner2._id
    });
    
    const restaurant3 = await Restaurant.create({
      name: 'Hay Wong',
      address: 'G/F, 17 Tung Choi Street, Mong Kok',
      distance: '114.5m',
      image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400',
      userId: restaurantOwner3._id
    });
    
    console.log('Created restaurants');
    
    const menuItem1 = await MenuItem.create({
      name: 'Angus Original Burger',
      description: 'Classic Angus beef burger with cheese and special sauce',
      price: 33,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
      restaurantId: restaurant1._id,
      available: true
    });
    
    const menuItem2 = await MenuItem.create({
      name: 'Angus Original Burger set meal',
      description: 'Angus burger with fries and drink',
      price: 46,
      image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=400',
      restaurantId: restaurant1._id,
      available: true
    });
    
    const menuItem3 = await MenuItem.create({
      name: 'Double Cheeseburger Burger',
      description: 'Two beef patties with double cheese',
      price: 23.5,
      image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400',
      restaurantId: restaurant1._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'Beef Brisket Noodle Soup',
      description: 'Traditional clear soup with tender beef brisket',
      price: 52,
      image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
      restaurantId: restaurant2._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'Beef Tendon Noodles',
      description: 'Soft beef tendon with noodles in clear broth',
      price: 48,
      image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400',
      restaurantId: restaurant2._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'Mixed Beef Combo',
      description: 'Combination of beef brisket and tendon',
      price: 58,
      image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400',
      restaurantId: restaurant2._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'Roast Duck Rice',
      description: 'Crispy roast duck served with rice',
      price: 65,
      image: 'https://images.unsplash.com/photo-1582961345878-5450e4c6e0ab?w=400',
      restaurantId: restaurant3._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'BBQ Pork Rice',
      description: 'Char siu BBQ pork with steamed rice',
      price: 55,
      image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400',
      restaurantId: restaurant3._id,
      available: true
    });
    
    await MenuItem.create({
      name: 'Soy Sauce Chicken Rice',
      description: 'Tender chicken in soy sauce with rice',
      price: 50,
      image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400',
      restaurantId: restaurant3._id,
      available: true
    });
    
    console.log('Created menu items');
    
    const order1 = await Order.create({
      customerId: customer1._id,
      restaurantId: restaurant1._id,
      items: [
        {
          menuItem: menuItem1._id,
          name: menuItem1.name,
          price: menuItem1.price,
          quantity: 2
        },
        {
          menuItem: menuItem2._id,
          name: menuItem2.name,
          price: menuItem2.price,
          quantity: 1
        }
      ],
      totalAmount: 112,
      status: 'ready',
      deliveryAddress: '123 Nathan Road, Tsim Sha Tsui, Hong Kong',
      createdAt: new Date(Date.now() - 1000 * 60 * 30)
    });
    
    const order2 = await Order.create({
      customerId: customer2._id,
      restaurantId: restaurant2._id,
      items: [
        {
          menuItem: mongoose.Types.ObjectId(),
          name: 'Beef Brisket Noodle Soup',
          price: 52,
          quantity: 1
        }
      ],
      totalAmount: 52,
      status: 'delivered',
      deliverymanId: deliveryman1._id,
      deliveryAddress: '456 Mong Kok Road, Mong Kok, Hong Kong',
      rating: {
        food: 5,
        deliveryman: 5,
        comment: 'Excellent service and delicious food!'
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60)
    });
    
    const order3 = await Order.create({
      customerId: customer1._id,
      restaurantId: restaurant3._id,
      items: [
        {
          menuItem: mongoose.Types.ObjectId(),
          name: 'Roast Duck Rice',
          price: 65,
          quantity: 2
        }
      ],
      totalAmount: 130,
      status: 'preparing',
      deliveryAddress: '123 Nathan Road, Tsim Sha Tsui, Hong Kong',
      createdAt: new Date(Date.now() - 1000 * 60 * 15)
    });
    
    console.log('Created sample orders');
    
    console.log('\n=== Database seeded successfully! ===\n');
    console.log('Sample login credentials:');
    console.log('\nCustomers:');
    console.log('  Account: john, Password: password123');
    console.log('  Account: jane, Password: password123');
    console.log('\nRestaurant Owners:');
    console.log('  Account: market, Password: password123');
    console.log('  Account: haywong, Password: password123');
    console.log('  Account: resto3, Password: password123');
    console.log('\nDeliverymen:');
    console.log('  Account: mike, Password: password123');
    console.log('  Account: sarah, Password: password123');
    console.log('\n');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
