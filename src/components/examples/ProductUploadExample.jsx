// Example: Product Upload Component
import React, { useState } from 'react';
import { productAPI } from '../api/apiClient.js';

export default function ProductUpload() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    oldPrice: '',
    category: 'Sneakers',
    sizes: '6,7,8,9,10',
    colors: 'White,Black',
    stock: '',
    type: 'Casual'
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const data = new FormData();

      // Add form fields
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('price', formData.price);
      data.append('oldPrice', formData.oldPrice);
      data.append('category', formData.category);
      data.append('sizes', formData.sizes);
      data.append('colors', formData.colors);
      data.append('stock', formData.stock);
      data.append('type', formData.type);

      // Add image
      if (image) {
        data.append('image', image);
      }

      const response = await productAPI.createProduct(data);

      if (response.success) {
        setMessage('Product created successfully!');
        setFormData({
          name: '',
          description: '',
          price: '',
          oldPrice: '',
          category: 'Sneakers',
          sizes: '6,7,8,9,10',
          colors: 'White,Black',
          stock: '',
          type: 'Casual'
        });
        setImage(null);
      }
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '30px auto', padding: '20px' }}>
      <h2>Upload Product</h2>

      {message && <div style={{ padding: '10px', marginBottom: '10px', background: message.includes('Error') ? '#ffebee' : '#e8f5e9', borderRadius: '4px' }}>{message}</div>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={formData.name}
          onChange={handleChange}
          required
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', minHeight: '100px', boxSizing: 'border-box' }}
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          value={formData.price}
          onChange={handleChange}
          required
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <input
          type="number"
          name="oldPrice"
          placeholder="Original Price"
          value={formData.oldPrice}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        >
          <option value="Sandals">Sandals</option>
          <option value="Slippers">Slippers</option>
          <option value="Sneakers">Sneakers</option>
          <option value="Boots">Boots</option>
          <option value="Heels">Heels</option>
        </select>

        <input
          type="text"
          name="sizes"
          placeholder="Sizes (comma-separated: 6,7,8,9,10)"
          value={formData.sizes}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <input
          type="text"
          name="colors"
          placeholder="Colors (comma-separated: White,Black)"
          value={formData.colors}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={formData.stock}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        />

        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' }}
        >
          <option value="Casual">Casual</option>
          <option value="Sports">Sports</option>
          <option value="Formal">Formal</option>
        </select>

        <div style={{ marginBottom: '10px' }}>
          <label>
            Product Image:
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              required
              style={{ marginLeft: '10px' }}
            />
          </label>
          {image && <p style={{ marginTop: '5px', color: '#666' }}>Selected: {image.name}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#0b74ff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
        >
          {loading ? 'Uploading...' : 'Upload Product'}
        </button>
      </form>
    </div>
  );
}
