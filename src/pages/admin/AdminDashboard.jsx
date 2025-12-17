import React, { useState, useEffect } from 'react';
import { productAPI, userAPI, orderAPI } from '../../api/apiClient';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        products: 0,
        users: 0,
        orders: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const products = await productAPI.getAll();
                const users = await userAPI.getAll();
                const orders = await orderAPI.getAll();
                setStats({
                    products: products.length,
                    users: users.length,
                    orders: orders.length
                });
            } catch (error) {
                console.error("Error fetching stats:", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div>
            <h2 style={{ marginBottom: '2rem' }}>Dashboard Overview</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div className="admin-card" style={{ borderLeft: '4px solid #23a6d5' }}>
                    <h3 style={{ color: '#6a6a8a', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Products</h3>
                    <p style={{ fontSize: '2rem', fontWeight: '700', margin: 0 }}>{stats.products}</p>
                </div>
                <div className="admin-card" style={{ borderLeft: '4px solid #e73c7e' }}>
                    <h3 style={{ color: '#6a6a8a', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Users</h3>
                    <p style={{ fontSize: '2rem', fontWeight: '700', margin: 0 }}>{stats.users}</p>
                </div>
                <div className="admin-card" style={{ borderLeft: '4px solid #23d5ab' }}>
                    <h3 style={{ color: '#6a6a8a', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Orders</h3>
                    <p style={{ fontSize: '2rem', fontWeight: '700', margin: 0 }}>{stats.orders}</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
