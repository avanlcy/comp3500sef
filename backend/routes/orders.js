const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

router.get('/:id/status', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurantId')
      .populate('deliverymanId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({
      status: order.status,
      updatedAt: order.updatedAt
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching order status' });
  }
});

module.exports = router;
