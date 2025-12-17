const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');

// Helper to get User ID (similar to cart routes)
const getUserId = (req) => {
    return req.headers['x-user-id'] || req.query.userId || req.body.userId;
};

// GET Wishlist
router.get('/', async (req, res) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(400).json({ message: 'User ID required' });

        let wishlist = await Wishlist.findOne({ user: userId }).populate('products');
        if (!wishlist) {
            return res.json({ products: [] });
        }
        res.json(wishlist);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// ADD to Wishlist
router.post('/add', async (req, res) => {
    try {
        const { userId, productId } = req.body;
        if (!userId || !productId) return res.status(400).json({ message: 'Missing data' });

        let wishlist = await Wishlist.findOne({ user: userId });
        if (!wishlist) {
            wishlist = new Wishlist({ user: userId, products: [] });
        }

        // Add if not already present (checking string comparison for ObjectId)
        if (!wishlist.products.some(id => id.toString() === productId)) {
            wishlist.products.push(productId);
            await wishlist.save();
        }

        await wishlist.populate('products');
        res.json(wishlist);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// REMOVE from Wishlist
router.post('/remove', async (req, res) => {
    try {
        const { userId, productId } = req.body;
        if (!userId || !productId) return res.status(400).json({ message: 'Missing data' });

        let wishlist = await Wishlist.findOne({ user: userId });
        if (wishlist) {
            wishlist.products = wishlist.products.filter(id => id.toString() !== productId);
            await wishlist.save();
            await wishlist.populate('products');
        } else {
            // Return empty structure if no wishlist exists yet
            return res.json({ products: [] });
        }

        res.json(wishlist);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
