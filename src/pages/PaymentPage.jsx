import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, InputGroup } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCreditCard, FaMobileAlt, FaUniversity, FaMoneyBillWave, FaGooglePay, FaAmazon, FaWallet } from 'react-icons/fa';
import { SiPaytm, SiPhonepe } from 'react-icons/si';
import { useAuth } from '../contexts/AuthContext';
import { cartAPI, orderAPI } from '../api/apiClient';
import '../assets/components/CSS/CartPayment.css';

export default function PaymentPage() {
    const [selectedMethod, setSelectedMethod] = useState('upi');
    const [selectedWallet, setSelectedWallet] = useState(null);
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [cartTotal, setCartTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [address, setAddress] = useState({ fullName: '', address: '', city: '', postalCode: '', phone: '' });

    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const SHOP_PHONE_NUMBER = "9360410038"; // Replace with actual shop owner number

    useEffect(() => {
        // Determine total price from cart
        const fetchCartTotal = async () => {
            try {
                const data = await cartAPI.getCart();
                const total = (data.items || []).reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
                setCartTotal(total);
            } catch (error) {
                console.error("Failed to fetch cart total", error);
                setCartTotal(0); // or handle error
            } finally {
                setLoading(false);
            }
        };
        fetchCartTotal();
    }, []);

    const handleApplyCoupon = () => {
        if (!couponCode.trim()) {
            toast.error("Please enter a coupon code");
            return;
        }
        // Mock coupon logic
        if (couponCode.toUpperCase() === 'SAVE20') {
            setDiscount(cartTotal * 0.2); // 20% off
            toast.success("Coupon 'SAVE20' applied! You saved 20%.");
        } else if (couponCode.toUpperCase() === 'WELCOME500') {
            const disc = Math.min(500, cartTotal * 0.5);
            setDiscount(disc);
            toast.success("Coupon 'WELCOME500' applied!");
        } else {
            toast.error("Invalid coupon code");
            setDiscount(0);
        }
    };



    // Move finalAmount here so it's accessible to handlers
    const finalAmount = Math.max(0, cartTotal - discount);

    // Process Order to Backend
    const processOrderPlacement = async (paymentDetails = {}) => {
        setProcessing(true);
        try {
            // 1. Get current cart items again to be sure
            const cartData = await cartAPI.getCart();
            const items = (cartData.items || []).map(i => ({
                product: i.product._id,
                name: i.product.name,
                price: i.product.price,
                image: i.product.image || i.product.img || 'https://via.placeholder.com/150',
                quantity: i.quantity
            }));

            const orderPayload = {
                userId: currentUser.id,
                items: items,
                totalAmount: finalAmount,
                shippingAddress: address,
                paymentMethod: selectedMethod,
                paymentResult: paymentDetails
            };

            // 2. Save Order to Backend
            const orderData = await orderAPI.create(orderPayload);

            // 3. Construct WhatsApp Message
            const itemDetails = items.map(i => `${i.quantity}x ${i.name}`).join('%0a');
            const message = `*New Order Placed!* 🛍️%0a%0a*Order ID:* ${orderData._id}%0a*Customer:* ${address.fullName}%0a*Phone:* ${address.phone}%0a*Address:* ${address.address}, ${address.city}%0a%0a*Items:*%0a${itemDetails}%0a%0a*Total Amount:* ₹${finalAmount.toFixed(2)}%0a*Payment Method:* ${selectedMethod.toUpperCase()}`;

            const whatsappUrl = `https://wa.me/${SHOP_PHONE_NUMBER}?text=${message}`;

            toast.success("Order Placed Successfully!");

            // 4. Open WhatsApp
            window.open(whatsappUrl, '_blank');

            // Redirect home
            setTimeout(() => navigate('/'), 1000);

        } catch (error) {
            console.error("Order failed", error);
            toast.error("Failed to place order. Please try again.");
        } finally {
            setProcessing(false);
        }
    };

    // Razorpay Handler
    // Razorpay Handler
    const handleRazorpay = async () => {
        setProcessing(true);
        try {
            // 1. Create Order on Backend (which calls Razorpay)
            const orderData = await import('../api/apiClient').then(m => m.paymentAPI.createRazorpayOrder(Math.round(finalAmount * 100)));

            const options = {
                key: "rzp_test_RutFJyoSgAncGu",
                amount: orderData.amount,
                currency: orderData.currency,
                name: "MyWebShop",
                description: "Order Payment",
                image: "https://via.placeholder.com/150",
                order_id: orderData.id, // Pass the Order ID created by backend
                handler: async function (response) {
                    // Verify Payment on Backend
                    const verifyRes = await import('../api/apiClient').then(m => m.paymentAPI.verifyPayment({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    }));

                    if (verifyRes.status === 'success') {
                        processOrderPlacement({
                            id: response.razorpay_payment_id,
                            orderId: response.razorpay_order_id,
                            signature: response.razorpay_signature,
                            status: 'verified_success',
                            update_time: new Date().toISOString()
                        });
                    } else {
                        toast.error("Payment verification failed!");
                        setProcessing(false);
                    }
                },
                prefill: {
                    name: address.fullName,
                    email: currentUser?.email,
                    contact: address.phone
                },
                theme: {
                    color: "#6366f1"
                },
                modal: {
                    ondismiss: function () {
                        setProcessing(false);
                    }
                }
            };
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                toast.error(response.error.description);
                setProcessing(false);
            });
            rzp.open();
        } catch (error) {
            console.error("Payment initiation failed", error);
            toast.error("Could not initiate payment. Try again.");
            setProcessing(false);
        }
    };

    // Function to handle UPI intent
    const handleUPI = (app) => {
        // Since we are using Razorpay for all online payments including UPI,
        // we can redirect this to the main Razorpay handler.
        // Razorpay handles UPI intents automatically on mobile devices.
        handleRazorpay();
    };

    const handlePayment = async () => {
        if (!address.fullName || !address.phone || !address.address) {
            toast.error("Please fill in shipping details");
            return;
        }

        if (selectedMethod === 'cod') {
            await processOrderPlacement({ status: 'cod' });
        } else {
            // For UPI, Card, Wallet, Netbanking -> Use Razorpay
            handleRazorpay();
        }
    };

    const paymentMethods = [
        { id: 'upi', label: 'UPI', icon: <FaMobileAlt />, description: 'Google Pay, PhonePe, BHIM UPI' },
        { id: 'card', label: 'Credit / Debit Card', icon: <FaCreditCard />, description: 'Visa, Mastercard, Rupay' },
        { id: 'wallet', label: 'Wallets', icon: <FaWallet />, description: 'Paytm, Amazon Pay, Flipkart' },
        { id: 'netbanking', label: 'Net Banking', icon: <FaUniversity />, description: 'All Indian banks accepted' },
        { id: 'cod', label: 'Cash on Delivery', icon: <FaMoneyBillWave />, description: 'Pay when you receive' },
    ];

    const wallets = [
        { id: 'paytm', name: 'Paytm', icon: <SiPaytm size={24} color="#00B9F1" /> },
        { id: 'amazon', name: 'Amazon Pay', icon: <FaAmazon size={24} color="#FF9900" /> },
        { id: 'flipkart', name: 'Flipkart Pay', icon: <FaWallet size={24} color="#2874F0" /> }, // Standard wallet icon for Flipkart
    ];

    if (loading) return <div className="text-center py-5">Loading Payment Options...</div>;

    return (
        <Container className="py-5 cart-container">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h2 className="mb-5 fw-bold" style={{ fontSize: '2rem' }}>Checkout & Payment</h2>

                <Row className="g-5">
                    <Col lg={8}>
                        {/* Shipping Address Section */}
                        <div className="glass-panel p-5 mb-5 shadow-sm">
                            <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                                <span className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: 32, height: 32, fontSize: 16 }}>1</span>
                                Shipping Details
                            </h4>
                            <Row className="g-4 address-input-group">
                                <Col md={6}>
                                    <label className="form-label text-muted small fw-bold">Full Name</label>
                                    <Form.Control
                                        placeholder="John Doe"
                                        value={address.fullName}
                                        onChange={e => setAddress({ ...address, fullName: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <label className="form-label text-muted small fw-bold">Phone Number</label>
                                    <Form.Control
                                        placeholder="+91 99999 99999"
                                        value={address.phone}
                                        onChange={e => setAddress({ ...address, phone: e.target.value })}
                                    />
                                </Col>
                                <Col md={12}>
                                    <label className="form-label text-muted small fw-bold">Full Address</label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        placeholder="Flat No, Building, Street Area"
                                        value={address.address}
                                        onChange={e => setAddress({ ...address, address: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <label className="form-label text-muted small fw-bold">City</label>
                                    <Form.Control
                                        placeholder="Mumbai"
                                        value={address.city}
                                        onChange={e => setAddress({ ...address, city: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <label className="form-label text-muted small fw-bold">Postal Code</label>
                                    <Form.Control
                                        placeholder="400001"
                                        value={address.postalCode}
                                        onChange={e => setAddress({ ...address, postalCode: e.target.value })}
                                    />
                                </Col>
                            </Row>
                        </div>

                        <div className="mb-5">
                            <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                                <span className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: 32, height: 32, fontSize: 16 }}>2</span>
                                Payment Method
                            </h4>

                            {paymentMethods.map((method) => (
                                <div
                                    key={method.id}
                                    className={`payment-method-option ${selectedMethod === method.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedMethod(method.id)}
                                >
                                    <div className="payment-method-header">
                                        <div className="method-icon">
                                            {method.icon}
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="mb-1 fw-bold">{method.label}</h5>
                                            <small className="text-muted">{method.description}</small>
                                        </div>
                                        <Form.Check
                                            type="radio"
                                            name="paymentMethod"
                                            checked={selectedMethod === method.id}
                                            onChange={() => setSelectedMethod(method.id)}
                                            style={{ transform: 'scale(1.2)' }}
                                        />
                                    </div>

                                    {/* Expanded Content for Selected Method */}
                                    <AnimatePresence>
                                        {selectedMethod === method.id && (
                                            <div className="payment-details-box">
                                                {method.id === 'upi' && (
                                                    <div>
                                                        <p className="mb-3 text-muted">Select your UPI app:</p>
                                                        <div className="d-flex gap-3 mb-4">
                                                            <Button
                                                                variant="outline-light p-3 border shadow-sm"
                                                                className="d-flex align-items-center gap-2 text-dark flex-grow-1 justify-content-center"
                                                                onClick={() => handleUPI('gpay')}
                                                            >
                                                                <FaGooglePay size={24} color="#EA4335" /> Google Pay
                                                            </Button>
                                                            <Button
                                                                variant="outline-light p-3 border shadow-sm"
                                                                className="d-flex align-items-center gap-2 text-dark flex-grow-1 justify-content-center"
                                                                onClick={() => handleUPI('phonepe')}
                                                            >
                                                                <SiPhonepe size={20} color="#5f259f" /> PhonePe
                                                            </Button>
                                                        </div>
                                                        <div className="position-relative">
                                                            <Form.Label className="small text-muted fw-bold">Or enter VPA / UPI ID</Form.Label>
                                                            <InputGroup>
                                                                <Form.Control type="text" placeholder="username@bank" />
                                                                <Button variant="dark">Verify</Button>
                                                            </InputGroup>
                                                        </div>
                                                    </div>
                                                )}
                                                {method.id === 'card' && (
                                                    <div>
                                                        <Form.Group className="mb-3">
                                                            <Form.Label className="small text-muted fw-bold">Card Number</Form.Label>
                                                            <InputGroup>
                                                                <InputGroup.Text><FaCreditCard /></InputGroup.Text>
                                                                <Form.Control type="text" placeholder="0000 0000 0000 0000" />
                                                            </InputGroup>
                                                        </Form.Group>
                                                        <Row>
                                                            <Col>
                                                                <Form.Group>
                                                                    <Form.Label className="small text-muted fw-bold">Expiry Date</Form.Label>
                                                                    <Form.Control type="text" placeholder="MM / YY" />
                                                                </Form.Group>
                                                            </Col>
                                                            <Col>
                                                                <Form.Group>
                                                                    <Form.Label className="small text-muted fw-bold">CVV</Form.Label>
                                                                    <Form.Control type="password" placeholder="123" />
                                                                </Form.Group>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                )}
                                                {method.id === 'wallet' && (
                                                    <div>
                                                        <p className="mb-3 text-muted">Select Wallet:</p>
                                                        <div className="d-flex flex-column gap-2">
                                                            {wallets.map(w => (
                                                                <div
                                                                    key={w.id}
                                                                    className={`p-3 border rounded-3 d-flex align-items-center gap-3 ${selectedWallet === w.id ? 'border-primary bg-light' : 'bg-white'}`}
                                                                    onClick={(e) => { e.stopPropagation(); setSelectedWallet(w.id); }}
                                                                    style={{ cursor: 'pointer' }}
                                                                >
                                                                    {w.icon}
                                                                    <span className="fw-bold">{w.name}</span>
                                                                    {selectedWallet === w.id && <span className="ms-auto text-primary fw-bold small">Selected</span>}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {method.id === 'netbanking' && (
                                                    <div>
                                                        <Form.Label className="small text-muted fw-bold">Select Bank</Form.Label>
                                                        <Form.Select>
                                                            <option>HDFC Bank</option>
                                                            <option>State Bank of India</option>
                                                            <option>ICICI Bank</option>
                                                            <option>Axis Bank</option>
                                                            <option>Kotak Mahindra Bank</option>
                                                        </Form.Select>
                                                    </div>
                                                )}
                                                {method.id === 'cod' && (
                                                    <div className="text-muted d-flex align-items-center gap-2">
                                                        <FaMoneyBillWave className="text-success" />
                                                        <span>You can pay via Cash or UPI when the order is delivered to your doorstep.</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </Col>

                    {/* Right Side: Summary */}
                    <Col lg={4}>
                        <div className="position-sticky" style={{ top: 20 }}>
                            <div className="summary-glass">
                                <h5 className="fw-bold mb-4">Order Summary</h5>
                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-secondary">Price ({'1 item'})</span>
                                    <span>₹{cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-secondary">Discount</span>
                                    <span className="text-success fst-italic">
                                        {discount > 0 ? `- ₹${discount.toFixed(2)}` : '₹0.00'}
                                    </span>
                                </div>
                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-secondary">Delivery Charges</span>
                                    <span className="text-success">FREE</span>
                                </div>
                                <hr className="my-3" style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                                <div className="d-flex justify-content-between mb-4">
                                    <span className="fw-bold fs-5">Total Amount</span>
                                    <span className="fw-bold fs-4 text-primary">₹{finalAmount.toFixed(2)}</span>
                                </div>

                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="w-100 fw-bold py-3 rounded-pill shadow-hover"
                                    style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: 'none' }}
                                    onClick={handlePayment}
                                    disabled={processing}
                                >
                                    {processing ? 'Processing...' : `PAY ₹${finalAmount.toFixed(2)}`}
                                </Button>

                                {/* Security Badge */}
                                <div className="mt-4 text-center text-muted small d-flex align-items-center justify-content-center gap-1">
                                    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                                    Secure SSL Encrypted Transaction
                                </div>
                            </div>

                            {/* Coupon Section */}
                            <div className="coupon-box shadow-lg">
                                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaMoneyBillWave color="#4ade80" /> Apply Coupon</h6>
                                <InputGroup className="mb-3">
                                    <Form.Control
                                        placeholder="Enter code"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        className="coupon-input"
                                        style={{ textTransform: 'uppercase' }}
                                    />
                                    <Button variant="light fw-bold" onClick={handleApplyCoupon}>APPLY</Button>
                                </InputGroup>
                                <small className="d-block mb-2 text-white-50">Available Coupons:</small>
                                <div className="d-flex flex-wrap gap-2">
                                    <div className="badge bg-white text-dark border p-2 cursor-pointer" onClick={() => setCouponCode('SAVE20')}>SAVE20</div>
                                    <div className="badge bg-white text-dark border p-2 cursor-pointer" onClick={() => setCouponCode('WELCOME500')}>WELCOME500</div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </motion.div>
        </Container>
    );
}
