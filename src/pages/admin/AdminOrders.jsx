import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Modal, Form } from 'react-bootstrap';
import { orderAPI } from '../../api/apiClient';
import { toast } from 'react-toastify';

export default function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await orderAPI.getAll();
            setOrders(data);
        } catch (error) {
            console.error("Failed to load orders", error);
            toast.error("Failed to load orders");
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await orderAPI.updateStatus(orderId, newStatus);
            toast.success(`Order status updated to ${newStatus}`);
            loadOrders(); // Refresh list
        } catch (error) {
            console.error("Failed to update status", error);
            toast.error("Failed to update status");
        }
    };

    if (loading) return <div className="p-4">Loading Orders...</div>;

    return (
        <div className="p-4">
            <h2 className="mb-4">Manage Orders</h2>

            <div className="bg-white rounded shadow-sm p-4">
                <Table responsive hover className="admin-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr><td colSpan="7" className="text-center p-4">No orders found.</td></tr>
                        ) : orders.map(order => (
                            <tr key={order._id}>
                                <td data-label="Order ID"><small>{order._id}</small></td>
                                <td data-label="Customer">
                                    <div>{order.shippingAddress?.fullName || order.user?.name}</div>
                                    <small className="text-muted">{order.shippingAddress?.phone}</small>
                                </td>
                                <td data-label="Date"><small>{formatDate(order.createdAt)}</small></td>
                                <td data-label="Total"><strong>₹{order.totalAmount}</strong></td>
                                <td data-label="Status">
                                    <Form.Select
                                        size="sm"
                                        value={order.status}
                                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                        className={`fw-bold ${order.status === 'Completed' || order.status === 'Delivered' ? 'text-success border-success' :
                                                order.status === 'Cancelled' ? 'text-danger border-danger' :
                                                    'text-warning border-warning'
                                            }`}
                                        style={{ width: 'auto', minWidth: '120px' }}
                                    >
                                        <option value="Pending" className="text-dark">Pending</option>
                                        <option value="Processing" className="text-dark">Processing</option>
                                        <option value="Shipped" className="text-dark">Shipped</option>
                                        <option value="Delivered" className="text-dark">Delivered</option>
                                        <option value="Completed" className="text-dark">Completed</option>
                                        <option value="Cancelled" className="text-dark">Cancelled</option>
                                    </Form.Select>
                                </td>
                                <td data-label="Payment">{order.paymentMethod?.toUpperCase()}</td>
                                <td data-label="Actions">
                                    <Button variant="outline-primary" size="sm" onClick={() => handleViewDetails(order)}>View</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>

            {/* Order Details Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Order Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedOrder && (
                        <div>
                            <div className="d-flex justify-content-between mb-4">
                                <div>
                                    <h5>Order #{selectedOrder._id}</h5>
                                    <p className="text-muted mb-0">Placed on {formatDate(selectedOrder.createdAt)}</p>
                                </div>
                                <div className="text-end">
                                    <Badge bg={selectedOrder.status === 'Delivered' || selectedOrder.status === 'Completed' ? 'success' : selectedOrder.status === 'Cancelled' ? 'danger' : 'warning'} className="fs-6">
                                        {selectedOrder.status}
                                    </Badge>
                                </div>
                            </div>

                            <div className="row mb-4">
                                <div className="col-md-6">
                                    <h6>Shipping Details</h6>
                                    <p className="mb-1"><strong>{selectedOrder.shippingAddress?.fullName}</strong></p>
                                    <p className="mb-1">{selectedOrder.shippingAddress?.address}</p>
                                    <p className="mb-1">{selectedOrder.shippingAddress?.city} - {selectedOrder.shippingAddress?.postalCode}</p>
                                    <p className="mb-1">Phone: {selectedOrder.shippingAddress?.phone}</p>
                                </div>
                                <div className="col-md-6">
                                    <h6>Payment Info</h6>
                                    <p className="mb-1">Method: {selectedOrder.paymentMethod?.toUpperCase()}</p>
                                    <p className="mb-1">Total Amount: <strong>₹{selectedOrder.totalAmount}</strong></p>
                                </div>
                            </div>

                            <h6>Items Ordered</h6>
                            <Table bordered size="sm">
                                <thead>
                                    <tr>
                                        <th>Image</th>
                                        <th>Product</th>
                                        <th>Price</th>
                                        <th>Qty</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedOrder.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                                                />
                                            </td>
                                            <td>{item.name}</td>
                                            <td>₹{item.price}</td>
                                            <td>{item.quantity}</td>
                                            <td>₹{item.price * item.quantity}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="success"
                        onClick={() => {
                            const message = `Hello ${selectedOrder.shippingAddress?.fullName},%0aYour order #${selectedOrder._id} is currently *${selectedOrder.status}*.%0aThank you for shopping with us!`;
                            window.open(`https://wa.me/${selectedOrder.shippingAddress?.phone}?text=${message}`, '_blank');
                        }}
                    >
                        <i className="fa fa-whatsapp"></i> Send Status Update
                    </Button>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}
