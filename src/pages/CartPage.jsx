import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import AuthContext from '../contexts/AuthContext.js';
import { cartAPI } from '../api/apiClient';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import { FaTrash, FaShoppingCart, FaCreditCard, FaGooglePay, FaUniversity } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AOS from 'aos';

import '../assets/components/CSS/CartPayment.css';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    AOS.refresh();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    loadCart();
  }, [currentUser]);

  const loadCart = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getCart();

      const items = (data.items || []).map(item => ({
        productId: item.product._id,
        productName: item.product.name,
        price: item.product.price,
        image: item.product.image,
        quantity: item.quantity
      }));

      setCartItems(items);

      if (authContext && authContext.updateCartCount) {
        const count = items.reduce((sum, i) => sum + i.quantity, 0);
        authContext.updateCartCount(count);
      }
    } catch (err) {
      console.error("Load cart failed", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, currentQty, newQty) => {
    if (newQty < 1) return;
    const delta = newQty - currentQty;
    if (delta === 0) return;

    try {
      await cartAPI.addToCart(productId, delta);
      // await cartAPI.addToCart(productId, delta); // Removed duplicate call
      loadCart();
    } catch (err) {
      console.error("Update quantity error", err);
      toast.error("Failed to update quantity");
    }
  };

  const removeItem = async (productId) => {
    if (!window.confirm("Are you sure you want to remove this item?")) return;
    try {
      await cartAPI.removeFromCart(productId);
      loadCart();
      toast.success("Item removed from cart");
    } catch (err) {
      console.error("Remove failed", err);
      toast.error("Failed to remove item");
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
  };

  if (loading) return (
    <Container className="py-5 text-center" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </Container>
  );

  return (
    <Container className="py-5 cart-container">
      <h2 className="mb-5 fw-bold" style={{ fontSize: '2rem' }}>Shopping Cart <span className="text-muted fw-light fs-4">({cartItems.length} Items)</span></h2>

      {cartItems.length === 0 ? (
        <div className="text-center py-5 glass-panel">
          <FaShoppingCart size={64} className="text-muted mb-4" style={{ opacity: 0.5 }} />
          <h3 className="fw-bold mb-3">Your cart is empty</h3>
          <p className="text-muted mb-4">Looks like you haven't added any items yet.</p>
          <Link to="/" className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-lg">Start Shopping</Link>
        </div>
      ) : (
        <Row className="g-5">
          <Col lg={8}>
            <div className="cart-items-list">
              {cartItems.map((item, index) => (
                <div key={item.productId} className="cart-item-card" data-aos="fade-up" data-aos-delay={index * 100}>
                  <div className="cart-img-wrapper">
                    <img
                      src={item.image}
                      alt={item.productName}
                    />
                  </div>

                  <div className="cart-item-info">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="cart-item-title">{item.productName}</h5>
                      <Button
                        variant="link"
                        className="remove-btn p-2"
                        onClick={() => removeItem(item.productId)}
                        title="Remove Item"
                      >
                        <FaTrash size={16} />
                      </Button>
                    </div>

                    <div className="d-flex align-items-end justify-content-between mt-3">
                      <div className="quantity-control shadow-sm">
                        <button className="qty-btn" onClick={() => updateQuantity(item.productId, item.quantity, item.quantity - 1)}>-</button>
                        <span className="fw-bold px-2">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.productId, item.quantity, item.quantity + 1)}>+</button>
                      </div>
                      <div className="text-end">
                        <small className="text-muted d-block mb-1">Total</small>
                        <span className="cart-item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Col>

          <Col lg={4}>
            <div className="position-sticky" style={{ top: 100 }}>
              <div className="summary-glass">
                <h4 className="fw-bold mb-4">Order Summary</h4>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Subtotal</span>
                  <span className="fw-bold">₹{calculateTotal()}</span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Shipping</span>
                  <span className="text-success fw-bold">Free</span>
                </div>
                <div className="d-flex justify-content-between mb-4">
                  <span className="text-muted">Tax Estimate</span>
                  <span className="fw-bold">₹0.00</span>
                </div>

                <hr style={{ borderColor: 'rgba(0,0,0,0.1)' }} />

                <div className="d-flex justify-content-between align-items-center mb-4 mt-4">
                  <span className="fw-bold fs-5">Total Amount</span>
                  <span className="fw-bold fs-4 text-primary">₹{calculateTotal()}</span>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  className="w-100 py-3 rounded-pill fw-bold shadow-hover"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: 'none' }}
                  onClick={() => navigate('/payment')}
                >
                  Proceed to Checkout
                </Button>

                <div className="mt-4 text-center">
                  <span className="text-muted small">We accept</span>
                  <div className="d-flex justify-content-center gap-2 mt-2 opacity-50">
                    <FaCreditCard size={24} />
                    <FaGooglePay size={24} />
                    <FaUniversity size={24} />
                  </div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      )}
    </Container>
  );
}
