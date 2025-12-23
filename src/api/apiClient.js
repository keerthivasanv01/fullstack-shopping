
const BASE_URL = 'https://shoppingbackend-16gw.onrender.com';
// const BASE_URL = 'http://localhost:5000';

const API_URL = `${BASE_URL}/api/auth`;

// Auth API
export const authAPI = {
    login: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Save user to local storage for persistence on refresh
            localStorage.setItem('user', JSON.stringify(data));
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },
    signup: async (name, email, password, confirmPassword) => {
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Automatically login after signup
            localStorage.setItem('user', JSON.stringify(data));
            return data;
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    },
    logout: async () => {
        localStorage.removeItem('user');
        return Promise.resolve();
    },
    getCurrentUser: async () => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            return JSON.parse(userStr);
        }
        throw new Error('No user found');
    }
};

// Product API
export const productAPI = {
    create: async (productData) => {
        try {
            const response = await fetch(`${BASE_URL}/api/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (!response.ok) throw new Error('Failed to create product');
            return await response.json();
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    },
    update: async (id, productData) => {
        try {
            const response = await fetch(`${BASE_URL}/api/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (!response.ok) throw new Error('Failed to update product');
            return await response.json();
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    },
    delete: async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/api/products/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete product');
            return await response.json();
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    },
    getAll: async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/products`);
            if (!response.ok) throw new Error('Failed to fetch products');
            return await response.json();
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    },
    getById: async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/api/products/${id}`);
            if (!response.ok) throw new Error('Failed to fetch product');
            return await response.json();
        } catch (error) {
            console.error('Error fetching product:', error);
            return null;
        }
    }
};

// Cart API
export const cartAPI = {
    getCart: async () => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) return { items: [] };
            const user = JSON.parse(userStr);

            // Passing userId via header for now as per backend implementation
            const response = await fetch(`${BASE_URL}/api/cart`, {
                headers: { 'x-user-id': user.id }
            });
            if (!response.ok) throw new Error('Failed to fetch cart');
            return await response.json();
        } catch (error) {
            console.error('Error fetching cart:', error);
            return { items: [] };
        }
    },
    addToCart: async (productId, quantity = 1) => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);

            const response = await fetch(`${BASE_URL}/api/cart/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    productId,
                    quantity
                })
            });
            if (!response.ok) throw new Error('Failed to add to cart');
            return await response.json();
        } catch (error) {
            console.error('Error adding to cart:', error);
            throw error;
        }
    },
    removeFromCart: async (productId) => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);

            const response = await fetch(`${BASE_URL}/api/cart/remove`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    productId
                })
            });
            if (!response.ok) throw new Error('Failed to remove from cart');
            return await response.json();
        } catch (error) {
            console.error('Error removing from cart:', error);
            throw error;
        }
    }
};

// User API
export const userAPI = {
    getAll: async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/users`);
            if (!response.ok) throw new Error('Failed to fetch users');
            return await response.json();
        } catch (error) {
            console.error('Error fetching users:', error);
            return [];
        }
    },
    delete: async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete user');
            return await response.json();
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
};

// Wishlist API
export const wishlistAPI = {
    getWishlist: async () => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) return { products: [] };
            const user = JSON.parse(userStr);

            const response = await fetch(`${BASE_URL}/api/wishlist`, {
                headers: { 'x-user-id': user.id }
            });
            if (!response.ok) throw new Error('Failed to fetch wishlist');
            return await response.json();
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            return { products: [] };
        }
    },
    addToWishlist: async (productId) => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);

            const response = await fetch(`${BASE_URL}/api/wishlist/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, productId })
            });
            if (!response.ok) throw new Error('Failed to add to wishlist');
            return await response.json();
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            throw error;
        }
    },
    removeFromWishlist: async (productId) => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) throw new Error('User not logged in');
            const user = JSON.parse(userStr);

            const response = await fetch(`${BASE_URL}/api/wishlist/remove`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, productId })
            });
            if (!response.ok) throw new Error('Failed to remove from wishlist');
            return await response.json();
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            throw error;
        }
    }
};

// Order API
export const orderAPI = {
    getAll: async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/orders`);
            if (!response.ok) throw new Error('Failed to fetch orders');
            return await response.json();
        } catch (error) {
            console.error('Error fetching orders:', error);
            return [];
        }
    },
    create: async (orderData) => {
        try {
            const response = await fetch(`${BASE_URL}/api/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            if (!response.ok) throw new Error('Failed to create order');
            return await response.json();
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    },
    updateStatus: async (orderId, status) => {
        try {
            const response = await fetch(`${BASE_URL}/api/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (!response.ok) throw new Error('Failed to update order status');
            return await response.json();
        } catch (error) {
            console.error('Error updating order status:', error);
            throw error;
        }
    }
};

// Payment API
export const paymentAPI = {
    createRazorpayOrder: async (amount) => {
        try {
            const response = await fetch(`${BASE_URL}/api/payment/create-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: amount, currency: 'INR' })
            });
            if (!response.ok) throw new Error('Failed to create Razorpay order');
            return await response.json();
        } catch (error) {
            console.error('Error creating payment order:', error);
            throw error;
        }
    },
    verifyPayment: async (paymentData) => {
        try {
            const response = await fetch(`${BASE_URL}/api/payment/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error verifying payment:', error);
            return { status: 'failure' };
        }
    }
};
