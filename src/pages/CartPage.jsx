import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.js';
import AuthContext from '../contexts/AuthContext.js'; // Import context identifier
import { cartAPI } from '../api/apiClient';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import { FaTrash, FaShoppingCart } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState('');
  const { currentUser } = useAuth();
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    loadCart();
  }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCart = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getCart();

      // Backend returns { items: [ { product: {...}, quantity: 1, ... } ] }
      // We map this to flat objects for the UI
      const items = (data.items || []).map(item => ({
        productId: item.product._id,
        productName: item.product.name,
        price: item.product.price,
        image: item.product.image,
        quantity: item.quantity
      }));

      setCartItems(items);

      // Update global cart badge
      if (authContext && authContext.updateCartCount) {
        const count = items.reduce((sum, i) => sum + i.quantity, 0);
        authContext.updateCartCount(count);
      }
    } catch (err) {
      console.error("Load cart failed", err);
      // If error is 400/404, maybe cart is empty or user not found, just show empty
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, currentQty, newQty) => {
    if (newQty < 1) return; // Prevent 0 quantity here, user should use remove button
    const delta = newQty - currentQty;
    if (delta === 0) return;

    try {
      // Backend 'add' adds to existing quantity.
      // e.g. if qty is 2, and we want 3, delta is +1.
      // if qty is 3, and we want 2, delta is -1.
      await cartAPI.addToCart(productId, delta);
      // Reload to ensure consistency with backend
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
    <Container className="py-5 text-center">
      <h2>Loading Cart...</h2>
    </Container>
  );

  return (
    <Container className="py-5">
      <h2 className="mb-4">Your Shopping Cart</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <FaShoppingCart size={48} className="text-muted mb-3" />
          <h4>Your cart is empty</h4>
          <p className="text-muted">Looks like you haven't added any items yet.</p>
          <Link to="/" className="btn btn-primary px-4 mt-3">Continue Shopping</Link>
        </div>
      ) : (
        <Row>
          <Col md={8}>
            <Table responsive hover className="align-middle">
              <thead className="bg-light">
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => (
                  <tr key={item.productId}>
                    <td>
                      <div className="d-flex align-items-center">
                        <img
                          src={item.image}
                          alt={item.productName}
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px', marginRight: '15px' }}
                        />
                        <div>
                          <h6 className="mb-0">{item.productName}</h6>
                        </div>
                      </div>
                    </td>
                    <td>₹{item.price}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <Button variant="outline-secondary" size="sm" onClick={() => updateQuantity(item.productId, item.quantity, item.quantity - 1)}>-</Button>
                        <span className="mx-3 fw-bold">{item.quantity}</span>
                        <Button variant="outline-secondary" size="sm" onClick={() => updateQuantity(item.productId, item.quantity, item.quantity + 1)}>+</Button>
                      </div>
                    </td>
                    <td className="fw-bold">₹{(item.price * item.quantity).toFixed(2)}</td>
                    <td>
                      <Button variant="link" className="text-danger p-0" onClick={() => removeItem(item.productId)} title="Remove Item">
                        <FaTrash size={18} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>
          <Col md={4}>
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5 className="card-title mb-4">Order Summary</h5>
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>
                  <span>₹{calculateTotal()}</span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping</span>
                  <span className="text-success">Free</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-4">
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold fs-5">₹{calculateTotal()}</span>
                </div>
                <Button variant="primary" size="lg" className="w-100" onClick={() => navigate('/payment')}>
                  Proceed to Checkout
                </Button>
                <Link to="/" className="btn btn-outline-secondary w-100 mt-2">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </Col>
        </Row>
      )}
    </Container>
  );
}
