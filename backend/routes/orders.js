const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const Cart = require('../models/Cart');

// Create a new order
router.post('/', async (req, res) => {
    try {
        const { userId, items, totalAmount, shippingAddress, paymentMethod } = req.body;

        if (!userId || !items || items.length === 0) {
            return res.status(400).json({ message: 'Invalid order data' });
        }

        const newOrder = new Order({
            user: userId,
            items,
            totalAmount,
            shippingAddress,
            paymentMethod
        });

        const savedOrder = await newOrder.save();

        // Clear user's cart after successful order
        // Assuming we have a Cart model linked to userId
        // Note: Implementation depends on how cart is structured. 
        // Here we try to find ONE cart document for the user and clear it.
        await Cart.findOneAndUpdate({ user: userId }, { items: [] });

        res.status(201).json(savedOrder);
    } catch (err) {
        console.error("Error creating order:", err);
        res.status(500).json({ message: 'Server error creating order' });
    }
});

// Get orders by user
router.get('/user/:userId', async (req, res) => {
    try {
        const orders = await Order.find({ user: req.params.userId }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all orders (Admin)
router.get('/', async (req, res) => {
    try {
        console.log("Fetching all orders...");
        const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
        console.log(`Found ${orders.length} orders`);
        res.json(orders);
    } catch (err) {
        console.error("Error fetching orders:", err);
        res.status(500).json({ message: 'Server error retrieving orders' });
    }
});

module.exports = router;
