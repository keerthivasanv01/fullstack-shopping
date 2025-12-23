import React, { useState, useEffect } from 'react';
import { Container, Card } from 'react-bootstrap';
import { FaHeart } from 'react-icons/fa';
import { BsCartPlus } from 'react-icons/bs';
import { wishlistAPI, cartAPI } from '../api/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import '../assets/components/CSS/Mainscreen.css'; // Reuse main screen styles

import { toast } from 'react-toastify';

export default function WishlistPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser, fetchCartCount } = useAuth();

    useEffect(() => {
        loadWishlist();
    }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

    const loadWishlist = async () => {
        if (!currentUser) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const data = await wishlistAPI.getWishlist();
            // Filter out any items that might be null (e.g. if a product was deleted from DB but still in wishlist)
            const validProducts = (data.products || []).filter(p => p && p._id);
            setProducts(validProducts);
        } catch (error) {
            console.error("Failed to load wishlist", error);
            toast.error("Failed to load wishlist");
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = async (productId) => {
        try {
            await wishlistAPI.removeFromWishlist(productId);
            setProducts(prev => prev.filter(p => p._id !== productId));
            toast.success("Removed from wishlist");
        } catch (error) {
            console.error("Failed to remove item", error);
            toast.error("Failed to remove from wishlist");
        }
    };

    const moveToCart = async (product) => {
        try {
            await cartAPI.addToCart(product._id, 1);
            toast.success(`${product.name} added to cart!`);
            fetchCartCount();
            // Optional: remove from wishlist after adding to cart
            // clearWishlist(product._id);
        } catch (error) {
            console.error("Failed to add to cart", error);
            toast.error("Failed to add to cart");
        }
    };

    if (loading) return <div className="text-center py-5">Loading Wishlist...</div>;

    if (!currentUser) return (
        <div className="text-center py-5">
            <h4>Please Log In</h4>
            <p>You must be logged in to view your wishlist.</p>
            <Link to="/login" state={{ from: '/wishlist' }} className="btn btn-primary">Log In</Link>
        </div>
    );

    return (
        <Container className="py-5" data-aos="fade-up">
            <h2 className="mb-4">My Wishlist <FaHeart className="text-danger" /></h2>

            {products.length === 0 ? (
                <div className="text-center py-5">
                    <h4>Your wishlist is empty</h4>
                    <Link to="/" className="btn btn-primary mt-3">Browse Products</Link>
                </div>
            ) : (
                <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                    {products.map(p => {
                        const oldPrice = p.oldPrice || Math.round(p.price * 1.2);
                        const discount = p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 10;
                        const desc = `${p.name} — A comfortable, well-crafted shoe combining modern style with everyday comfort.`;

                        return (
                            <Card className="product-card" key={p._id} role="button">
                                <div className="card-actions">
                                    <button
                                        className="action-btn like-btn liked"
                                        onClick={(e) => { e.stopPropagation(); removeFromWishlist(p._id); }}
                                        title="Remove from Wishlist"
                                    >
                                        <FaHeart />
                                    </button>
                                    <button
                                        className="action-btn cart-btn"
                                        onClick={(e) => { e.stopPropagation(); moveToCart(p); }}
                                        title="Add to Cart"
                                    >
                                        <BsCartPlus />
                                    </button>
                                </div>
                                <Card.Img variant="top" src={p.image} className="product-image" />
                                <Card.Body>
                                    <Card.Title className="product-name">{p.name}</Card.Title>
                                    <Card.Text className="product-desc">{desc}</Card.Text>
                                </Card.Body>
                                <Card.Footer>
                                    <div>
                                        <span className="price">₹{p.price}</span>
                                        <span className="old-price">₹{oldPrice}</span>
                                        <span className="discount-badge">{discount}% off</span>
                                    </div>
                                </Card.Footer>
                            </Card>
                        );
                    })}
                </div>
            )}
        </Container>
    );
}
