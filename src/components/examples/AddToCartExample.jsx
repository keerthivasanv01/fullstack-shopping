// Example: Add to Cart Implementation
import React, { useState } from 'react';
import { cartAPI } from '../api/apiClient.js';

export default function AddToCartButton({ product }) {
  const [loading, setLoading] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const handleAddToCart = async () => {
    if (!selectedSize) {
      setMessage('Please select a size');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await cartAPI.addToCart(
        product.id,
        product.name,
        product.price,
        quantity,
        selectedSize,
        selectedColor,
        product.img
      );

      if (response.success) {
        setMessage('Added to cart successfully!');
        // Clear after 2 seconds
        setTimeout(() => setMessage(''), 2000);
        setQuantity(1);
        setSelectedSize('');
        setSelectedColor('');
      }
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h3>{product.name}</h3>
      <p style={{ fontSize: '18px', color: '#d32f2f', fontWeight: 'bold' }}>₹{product.price}</p>

      <div style={{ marginBottom: '10px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>Select Size:</label>
        <select
          value={selectedSize}
          onChange={(e) => setSelectedSize(e.target.value)}
          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
        >
          <option value="">Choose Size</option>
          {product.sizes?.map(size => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
      </div>

      {product.colors && (
        <div style={{ marginBottom: '10px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Select Color:</label>
          <select
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="">Choose Color</option>
            {product.colors.map(color => (
              <option key={color} value={color}>{color}</option>
            ))}
          </select>
        </div>
      )}

      <div style={{ marginBottom: '10px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>Quantity:</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
        />
      </div>

      {message && (
        <div style={{ marginBottom: '10px', padding: '10px', background: message.includes('Error') ? '#ffebee' : '#e8f5e9', borderRadius: '4px', color: message.includes('Error') ? '#c62828' : '#2e7d32' }}>
          {message}
        </div>
      )}

      <button
        onClick={handleAddToCart}
        disabled={loading}
        style={{
          width: '100%',
          padding: '12px',
          background: '#0b74ff',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '16px',
          fontWeight: 'bold',
          opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? 'Adding to Cart...' : 'Add to Cart'}
      </button>
    </div>
  );
}
