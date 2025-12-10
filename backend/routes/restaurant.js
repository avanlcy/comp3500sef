const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const isRestaurant = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'restaurant') {
    return res.redirect('/auth/login');
  }
  next();
};

router.get('/dashboard', isRestaurant, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ userId: req.session.user.id });
    
    if (!restaurant) {
      return res.render('restaurant/setup', { error: null });
    }
    
    const orders = await Order.find({ restaurantId: restaurant._id })
      .populate('customerId')
      .populate('deliverymanId')
      .sort({ createdAt: -1 });
    
    res.render('restaurant/dashboard', { restaurant, orders });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading dashboard');
  }
});

router.post('/setup', isRestaurant, async (req, res) => {
  try {
    const { name, address, distance, image } = req.body;
    
    const restaurant = new Restaurant({
      name,
      address,
      distance,
      image: image || '/images/restaurant-default.jpg',
      userId: req.session.user.id
    });
    
    await restaurant.save();
    res.redirect('/restaurant/dashboard');
  } catch (error) {
    console.error(error);
    res.render('restaurant/setup', { error: 'Error creating restaurant' });
  }
});

router.get('/menu', isRestaurant, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ userId: req.session.user.id });
    const menuItems = await MenuItem.find({ restaurantId: restaurant._id });
    res.render('restaurant/menu', { restaurant, menuItems });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading menu');
  }
});

router.post('/menu/create', isRestaurant, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ userId: req.session.user.id });
    const { name, description, price, image } = req.body;
    
    const menuItem = new MenuItem({
      name,
      description,
      price: parseFloat(price),
      image: image || '/images/food-default.jpg',
      restaurantId: restaurant._id
    });
    
    await menuItem.save();
    res.redirect('/restaurant/menu');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error creating menu item');
  }
});

router.post('/menu/:id/edit', isRestaurant, async (req, res) => {
  try {
    const { name, description, price, available } = req.body;
    
    await MenuItem.findByIdAndUpdate(req.params.id, {
      name,
      description,
      price: parseFloat(price),
      available: available === 'true'
    });
    
    res.redirect('/restaurant/menu');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error updating menu item');
  }
});

router.delete('/menu/:id', isRestaurant, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.redirect('/restaurant/menu');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error deleting menu item');
  }
});

router.post('/order/:id/status', isRestaurant, async (req, res) => {
  try {
    const { status } = req.body;
    
    await Order.findByIdAndUpdate(req.params.id, {
      status,
      updatedAt: Date.now()
    });
    
    res.redirect('/restaurant/dashboard');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error updating order status');
  }
});

module.exports = router;
