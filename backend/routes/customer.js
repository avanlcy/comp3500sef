const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const isCustomer = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'customer') {
    return res.redirect('/auth/login');
  }
  next();
};

router.get('/restaurants', isCustomer, async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.render('customer/restaurants', { restaurants });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading restaurants');
  }
});

router.get('/restaurant/:id/menu', isCustomer, async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    const menuItems = await MenuItem.find({ restaurantId: req.params.id, available: true });
    res.render('customer/menu', { restaurant, menuItems });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading menu');
  }
});

router.get('/checkout', isCustomer, (req, res) => {
  res.render('customer/checkout', { cart: req.session.cart || [] });
});

router.post('/cart/add', isCustomer, async (req, res) => {
  try {
    const { menuItemId, quantity } = req.body;
    const menuItem = await MenuItem.findById(menuItemId).populate('restaurantId');
    
    if (!req.session.cart) {
      req.session.cart = [];
    }
    
    const existingItem = req.session.cart.find(item => item.menuItemId === menuItemId);
    
    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      req.session.cart.push({
        menuItemId,
        name: menuItem.name,
        price: menuItem.price,
        quantity: parseInt(quantity),
        restaurantId: menuItem.restaurantId._id,
        restaurantName: menuItem.restaurantId.name
      });
    }
    
    res.json({ success: true, cartCount: req.session.cart.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Error adding to cart' });
  }
});

router.post('/order/place', isCustomer, async (req, res) => {
  try {
    const { deliveryAddress } = req.body;
    const cart = req.session.cart || [];
    
    if (cart.length === 0) {
      return res.status(400).send('Cart is empty');
    }
    
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const order = new Order({
      customerId: req.session.user.id,
      restaurantId: cart[0].restaurantId,
      items: cart.map(item => ({
        menuItem: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount,
      deliveryAddress,
      status: 'pending'
    });
    
    await order.save();
    req.session.cart = [];
    
    res.redirect(`/customer/order/${order._id}/receipt`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error placing order');
  }
});

router.get('/orders', isCustomer, async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.session.user.id })
      .populate('restaurantId')
      .populate('deliverymanId')
      .sort({ createdAt: -1 });
    res.render('customer/orders', { orders });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading orders');
  }
});

router.get('/order/:id/receipt', isCustomer, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurantId')
      .populate('deliverymanId');
    
    if (!order || order.customerId.toString() !== req.session.user.id) {
      return res.status(404).send('Order not found');
    }
    
    res.render('customer/receipt', { order });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading receipt');
  }
});

router.post('/order/:id/tip', isCustomer, async (req, res) => {
  try {
    const { tip } = req.body;
    const order = await Order.findById(req.params.id);
    
    if (!order || order.customerId.toString() !== req.session.user.id) {
      return res.status(404).send('Order not found');
    }
    
    order.tip = parseFloat(tip) || 0;
    await order.save();
    
    res.redirect('/customer/orders');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error adding tip');
  }
});

router.get('/order/:id/track', isCustomer, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurantId')
      .populate('deliverymanId');
    res.render('customer/track-order', { order });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading order');
  }
});

router.post('/order/:id/review', isCustomer, async (req, res) => {
  try {
    const { foodRating, deliverymanRating, comment } = req.body;
    
    await Order.findByIdAndUpdate(req.params.id, {
      rating: {
        food: parseInt(foodRating),
        deliveryman: parseInt(deliverymanRating),
        comment
      }
    });
    
    res.redirect('/customer/orders');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error submitting review');
  }
});

module.exports = router;
