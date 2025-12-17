import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Admin.css';

const AdminLayout = () => {
    const { logout, currentUser } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
                <div className="admin-header">
                    <h2>Admin Panel</h2>
                </div>

                <nav className="admin-nav">
                    <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'active' : '')}>
                        Products
                    </NavLink>
                    <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
                        Orders
                    </NavLink>
                    <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'active' : '')}>
                        Users
                    </NavLink>
                    <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : '')}>
                        Back to Website
                    </NavLink>
                </nav>

                <div className="admin-footer">
                    <div className="admin-user-info">
                        <p>{currentUser.name}</p>
                        <span>{currentUser.email}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">
                        Logout
                    </button>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {mobileMenuOpen && (
                <div
                    className="admin-overlay"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="admin-content">
                <header className="admin-topbar">
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        ☰
                    </button>
                    <h1>Admin Dashboard</h1>
                </header>
                <div className="content-container">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
