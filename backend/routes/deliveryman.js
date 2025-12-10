const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

const isDeliveryman = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'deliveryman') {
    return res.redirect('/auth/login');
  }
  next();
};

router.get('/dashboard', isDeliveryman, async (req, res) => {
  try {
    const availableOrders = await Order.find({ 
      status: 'ready',
      deliverymanId: null
    })
      .populate('restaurantId')
      .populate('customerId')
      .sort({ createdAt: -1 });
    
    const myOrders = await Order.find({ 
      deliverymanId: req.session.user.id
    })
      .populate('restaurantId')
      .populate('customerId')
      .sort({ createdAt: -1 });
    
    res.render('deliveryman/dashboard', { availableOrders, myOrders });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading dashboard');
  }
});

router.post('/order/:id/accept', isDeliveryman, async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, {
      deliverymanId: req.session.user.id,
      status: 'delivering',
      updatedAt: Date.now()
    });
    
    res.redirect('/deliveryman/dashboard');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error accepting delivery');
  }
});

router.post('/order/:id/delivered', isDeliveryman, async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, {
      status: 'delivered',
      updatedAt: Date.now()
    });
    
    res.redirect('/deliveryman/dashboard');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error updating delivery status');
  }
});

module.exports = router;
