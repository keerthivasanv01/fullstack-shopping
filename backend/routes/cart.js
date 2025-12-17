const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get Cart for a User
// Note: In a real app, we would get the user ID from the authenticated session/token
// For now, we'll pass the userId in the query or header, or body.
// To keep it simple for this stage, we will accept a 'x-user-id' header or query param.

const getUserId = (req) => {
    return req.headers['x-user-id'] || req.query.userId || req.body.userId;
};

router.get('/', async (req, res) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(400).json({ message: 'User ID required' });
        }

        let cart = await Cart.findOne({ user: userId }).populate('items.product');
        if (!cart) {
            // Return empty structure if no cart yet
            return res.json({ items: [] });
        }
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching cart' });
    }
});

router.post('/add', async (req, res) => {
    try {
        const { userId, productId, quantity } = req.body;

        if (!userId || !productId) {
            return res.status(400).json({ message: 'User ID and Product ID required' });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({ user: userId, items: [] });
        }

        // Check if product exists in cart
        const itemIndex = cart.items.findIndex(p => p.product.toString() === productId);

        if (itemIndex > -1) {
            // Update quantity
            cart.items[itemIndex].quantity += quantity || 1;
        } else {
            // Add new item
            cart.items.push({ product: productId, quantity: quantity || 1 });
        }

        await cart.save();

        // Repopulate to return full details
        await cart.populate('items.product');
        res.json(cart);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error adding to cart' });
    }
});

router.post('/remove', async (req, res) => {
    try {
        const { userId, productId } = req.body;

        if (!userId || !productId) {
            return res.status(400).json({ message: 'User ID and Product ID required' });
        }

        let cart = await Cart.findOne({ user: userId });
        if (!cart) return res.status(404).json({ message: 'Cart not found' });

        cart.items = cart.items.filter(item => item.product.toString() !== productId);
        await cart.save();

        await cart.populate('items.product');
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Error removing from cart' });
    }
});

module.exports = router;
