import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, InputGroup } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaCreditCard, FaMobileAlt, FaUniversity, FaMoneyBillWave, FaGooglePay, FaAmazon, FaWallet } from 'react-icons/fa';
import { SiPaytm, SiPhonepe } from 'react-icons/si';
import { useAuth } from '../contexts/AuthContext';
import { cartAPI } from '../api/apiClient';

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



    // Function to handle UPI intent
    const handleUPI = (app) => {
        // Basic UPI Intent format: upi://pay?pa=<vpa>&pn=<name>&am=<amount>&tn=<note>
        // For testing, using a placeholder VPA or the phone number
        const vpa = "shop@upi"; // Replace with real VPA
        const name = "MyWebShop";
        const amount = finalAmount.toFixed(2);
        const note = `Order Payment`;

        let link = `upi://pay?pa=${vpa}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;

        // If user is on desktop, this might do nothing or ask to open an app.
        window.location.href = link;

        // For training demo, we will assume this action "Completes" the check, 
        // but in reality we need to verify the payment status.
        // We will trigger the main payment flow after a short delay to simulate "return from app" success.
        setTimeout(() => {
            handlePayment();
        }, 5000);
    };

    const handlePayment = async () => {
        if (!address.fullName || !address.phone || !address.address) {
            toast.error("Please fill in shipping details");
            return;
        }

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
                paymentMethod: selectedMethod
            };

            // 2. Save Order to Backend
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload)
            });

            if (!response.ok) throw new Error("Failed to place order");

            const orderData = await response.json();

            // 3. Construct WhatsApp Message
            const itemDetails = items.map(i => `${i.quantity}x ${i.name}`).join('%0a'); // %0a is newline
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

    const finalAmount = Math.max(0, cartTotal - discount);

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
        <Container className="py-5" style={{ minHeight: '80vh' }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h2 className="mb-4 fw-bold" style={{ color: '#333' }}>Checkout & Payment</h2>

                <Row className="g-4">
                    <Col lg={8}>
                        {/* Shipping Address Section */}
                        <div className="bg-white rounded-4 shadow-sm overflow-hidden border mb-4 p-4">
                            <h5 className="fw-bold mb-3">Shipping Address</h5>
                            <Row className="g-3">
                                <Col md={6}>
                                    <Form.Control
                                        placeholder="Full Name"
                                        value={address.fullName}
                                        onChange={e => setAddress({ ...address, fullName: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <Form.Control
                                        placeholder="Phone Number"
                                        value={address.phone}
                                        onChange={e => setAddress({ ...address, phone: e.target.value })}
                                    />
                                </Col>
                                <Col md={12}>
                                    <Form.Control
                                        placeholder="Address Line (House No, Street Area)"
                                        value={address.address}
                                        onChange={e => setAddress({ ...address, address: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <Form.Control
                                        placeholder="City"
                                        value={address.city}
                                        onChange={e => setAddress({ ...address, city: e.target.value })}
                                    />
                                </Col>
                                <Col md={6}>
                                    <Form.Control
                                        placeholder="Postal Code"
                                        value={address.postalCode}
                                        onChange={e => setAddress({ ...address, postalCode: e.target.value })}
                                    />
                                </Col>
                            </Row>
                        </div>

                        <div className="bg-white rounded-4 shadow-sm overflow-hidden border">
                            <h5 className="p-4 border-bottom fw-bold m-0">Payment Method</h5>
                            {paymentMethods.map((method) => (
                                <div key={method.id} className="border-bottom">
                                    <div
                                        className={`p-4 cursor-pointer d-flex align-items-center gap-3 ${selectedMethod === method.id ? 'bg-light' : ''}`}
                                        onClick={() => setSelectedMethod(method.id)}
                                        style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                                    >
                                        <div className={`rounded-circle p-2 d-flex align-items-center justify-content-center ${selectedMethod === method.id ? 'bg-primary text-white' : 'bg-light text-secondary'}`} style={{ width: 48, height: 48, fontSize: 20 }}>
                                            {method.icon}
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="mb-1 fw-bold" style={{ fontSize: '1.1rem' }}>{method.label}</h5>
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
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="bg-white px-4 pb-4 ps-5 mx-2"
                                            >
                                                {method.id === 'upi' && (
                                                    <div className="mt-3">
                                                        <p className="mb-3 text-muted">Choose an app to pay:</p>
                                                        <div className="d-flex gap-3">
                                                            <Button
                                                                variant="outline-light p-2 border"
                                                                className="d-flex align-items-center gap-2 text-dark"
                                                                onClick={() => handleUPI('gpay')}
                                                            >
                                                                <FaGooglePay size={24} color="#EA4335" /> Google Pay
                                                            </Button>
                                                            <Button
                                                                variant="outline-light p-2 border"
                                                                className="d-flex align-items-center gap-2 text-dark"
                                                                onClick={() => handleUPI('phonepe')}
                                                            >
                                                                <SiPhonepe size={20} color="#5f259f" /> PhonePe
                                                            </Button>
                                                        </div>
                                                        <div className="mt-3">
                                                            <Form.Label>Or enter UPI ID</Form.Label>
                                                            <Form.Control type="text" placeholder="e.g. name@okhdfcbank" />
                                                        </div>
                                                    </div>
                                                )}
                                                {method.id === 'card' && (
                                                    <div className="mt-3">
                                                        <Form.Group className="mb-3">
                                                            <Form.Label>Card Number</Form.Label>
                                                            <Form.Control type="text" placeholder="0000 0000 0000 0000" />
                                                        </Form.Group>
                                                        <Row>
                                                            <Col>
                                                                <Form.Group>
                                                                    <Form.Label>Valid Thru</Form.Label>
                                                                    <Form.Control type="text" placeholder="MM/YY" />
                                                                </Form.Group>
                                                            </Col>
                                                            <Col>
                                                                <Form.Group>
                                                                    <Form.Label>CVV</Form.Label>
                                                                    <Form.Control type="password" placeholder="123" />
                                                                </Form.Group>
                                                            </Col>
                                                        </Row>
                                                    </div>
                                                )}
                                                {method.id === 'wallet' && (
                                                    <div className="mt-3">
                                                        <p className="mb-2 text-muted">Select Wallet:</p>
                                                        <div className="d-flex flex-column gap-2">
                                                            {wallets.map(w => (
                                                                <div
                                                                    key={w.id}
                                                                    className={`p-3 border rounded d-flex align-items-center gap-3 ${selectedWallet === w.id ? 'border-primary bg-light' : ''}`}
                                                                    onClick={() => setSelectedWallet(w.id)}
                                                                    style={{ cursor: 'pointer' }}
                                                                >
                                                                    {w.icon}
                                                                    <span className="fw-bold">{w.name}</span>
                                                                    {selectedWallet === w.id && <span className="ms-auto text-primary fw-bold">Selected</span>}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {method.id === 'netbanking' && (
                                                    <div className="mt-3">
                                                        <Form.Select>
                                                            <option>Select Bank</option>
                                                            <option>HDFC Bank</option>
                                                            <option>SBI</option>
                                                            <option>ICICI Bank</option>
                                                            <option>Axis Bank</option>
                                                        </Form.Select>
                                                    </div>
                                                )}
                                                {method.id === 'cod' && (
                                                    <div className="mt-3 text-muted">
                                                        <p>Pay safely with cash upon delivery.</p>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </Col>

                    {/* Right Side: Summary */}
                    <Col lg={4}>
                        <div className="position-sticky" style={{ top: 20 }}>
                            <Card className="border-0 shadow-sm rounded-4 mb-4">
                                <Card.Body className="p-4">
                                    <h5 className="fw-bold mb-4">Price Details</h5>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-secondary">Price ({'1 item'})</span>
                                        <span>₹{cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-secondary">Discount</span>
                                        <span className="text-success fst-italic">- ₹{discount.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-3">
                                        <span className="text-secondary">Delivery Charges</span>
                                        <span className="text-success">FREE</span>
                                    </div>
                                    <hr className="my-3" />
                                    <div className="d-flex justify-content-between mb-4">
                                        <span className="fw-bold fs-5">Total Amount</span>
                                        <span className="fw-bold fs-5">₹{finalAmount.toFixed(2)}</span>
                                    </div>

                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-100 fw-bold py-3"
                                        style={{ background: 'linear-gradient(90deg, #0b74ff, #0f172a)', border: 'none' }}
                                        onClick={handlePayment}
                                        disabled={processing}
                                    >
                                        {processing ? 'Processing...' : `PAY ₹${finalAmount.toFixed(2)}`}
                                    </Button>
                                </Card.Body>
                            </Card>

                            {/* Coupon Section */}
                            <Card className="border-0 shadow-sm rounded-4">
                                <Card.Body className="p-4">
                                    <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><FaMoneyBillWave color="green" /> Apply Coupon</h6>
                                    <InputGroup className="mb-3">
                                        <Form.Control
                                            placeholder="Enter code"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            style={{ textTransform: 'uppercase' }}
                                        />
                                        <Button variant="dark" onClick={handleApplyCoupon}>Apply</Button>
                                    </InputGroup>
                                    <small className="text-muted d-block">Available Coupons:</small>
                                    <div className="d-flex flex-wrap gap-2 mt-2">
                                        <div className="badge bg-light text-dark border p-2 cursor-pointer" onClick={() => setCouponCode('SAVE20')}>SAVE20</div>
                                        <div className="badge bg-light text-dark border p-2 cursor-pointer" onClick={() => setCouponCode('WELCOME500')}>WELCOME500</div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </div>
                    </Col>
                </Row>
            </motion.div>
        </Container>
    );
}
