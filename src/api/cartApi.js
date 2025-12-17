// Mock Cart API Implementation

export const getCart = async () => {
    console.log('Fetching mock cart');
    // Return structure expected by CartPage: { items: [] }
    return {
        items: [
            {
                productId: 101,
                productName: 'Mock Product',
                price: 99.99,
                quantity: 1,
                image: 'https://via.placeholder.com/150',
                size: 'M',
                color: 'Blue'
            }
        ]
    };
};

export const addToCart = async (product) => {
    console.log('Mock adding to cart', product);
    return { success: true };
};

export const removeFromCart = async (index) => {
    console.log('Mock removing from cart index', index);
    return { success: true };
};

export const updateCartItem = async (index, update) => {
    console.log('Mock updating cart item', index, update);
    return { success: true };
};
