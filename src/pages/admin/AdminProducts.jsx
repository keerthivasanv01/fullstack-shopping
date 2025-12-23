import React, { useState, useEffect } from 'react';
import { productAPI } from '../../api/apiClient';
import { toast } from 'react-toastify';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);

    const [dragActive, setDragActive] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        oldPrice: '',
        category: '',
        description: '',
        image: '',
        sizes: '', // Store as comma-separated string for editing
        type: 'Casual',
        rating: 4.5
    });

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            setFormData(prev => ({ ...prev, image: reader.result }));
        };
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await productAPI.getAll();
            setProducts(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Convert sizes string '7, 8, 9' to array [7, 8, 9]
            const processedData = {
                ...formData,
                sizes: formData.sizes
                    ? formData.sizes.toString().split(',').map(s => Number(s.trim())).filter(n => !isNaN(n))
                    : []
            };

            if (currentProduct) {
                await productAPI.update(currentProduct._id, processedData);
                toast.success('Product updated'); // Added success toast
            } else {
                await productAPI.create(processedData);
                toast.success('Product created'); // Added success toast
            }
            setModalOpen(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            toast.error('Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await productAPI.delete(id);
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const openEditModal = (product) => {
        setCurrentProduct(product);
        setFormData({
            name: product.name,
            price: product.price,
            oldPrice: product.oldPrice || '',
            category: product.category || '',
            description: product.description || '',
            image: product.image,
            sizes: product.sizes ? product.sizes.join(', ') : '', // Convert array to string
            type: product.type || 'Casual',
            rating: product.rating || 4.5
        });
        setModalOpen(true);
    };

    const openAddModal = () => {
        resetForm();
        setModalOpen(true);
    };

    const resetForm = () => {
        setCurrentProduct(null);
        setFormData({
            name: '',
            price: '',
            oldPrice: '',
            category: '',
            description: '',
            image: '',
            sizes: '',
            type: 'Casual',
            rating: 4.5
        });
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Product Management</h2>
                <button className="add-btn" onClick={openAddModal}>+ Add Product</button>
            </div>

            <div className="admin-card">
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Price</th>
                                <th>Category</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product._id}>
                                    <td data-label="Image">
                                        <img src={product.image} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                                    </td>
                                    <td data-label="Name">{product.name}</td>
                                    <td data-label="Price">₹{product.price}</td>
                                    <td data-label="Category">{product.category}</td>
                                    <td data-label="Actions">
                                        <button className="action-btn edit-btn" onClick={() => openEditModal(product)}>Edit</button>
                                        <button className="action-btn delete-btn" onClick={() => handleDelete(product._id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ marginBottom: '1.5rem' }}>{currentProduct ? 'Edit Product' : 'Add New Product'}</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    className="auth-input"
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Price</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        required
                                        className="auth-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Old Price</label>
                                    <input
                                        type="number"
                                        name="oldPrice"
                                        value={formData.oldPrice}
                                        onChange={handleInputChange}
                                        className="auth-input"
                                    />
                                </div>
                            </div>



                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Product Image</label>

                                {formData.image ? (
                                    <div className="preview-image-container">
                                        <img src={formData.image} alt="Preview" className="preview-image" />
                                        <button
                                            type="button"
                                            className="remove-image-btn"
                                            onClick={() => setFormData({ ...formData, image: '' })}
                                            title="Remove Image"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ) : (
                                    <div
                                        className={`drop-zone ${dragActive ? 'active' : ''}`}
                                        onDragEnter={handleDrag}
                                        onDragLeave={handleDrag}
                                        onDragOver={handleDrag}
                                        onDrop={handleDrop}
                                        onClick={() => document.getElementById('file-upload').click()}
                                    >
                                        <input
                                            type="file"
                                            id="file-upload"
                                            style={{ display: 'none' }}
                                            accept="image/*"
                                            onChange={handleFileChange}
                                        />
                                        <div className="drop-icon">☁️</div>
                                        <p>Drag & Drop image here or click to upload</p>
                                    </div>
                                )}

                                <div style={{ marginTop: '0.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#666' }}>
                                    OR enter URL manually
                                </div>
                                <input
                                    type="text"
                                    name="image"
                                    value={formData.image}
                                    onChange={handleInputChange}
                                    placeholder="https://example.com/image.jpg"
                                    className="auth-input"
                                    style={{ marginTop: '0.5rem' }}
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    className="auth-input"
                                >
                                    <option value="">Select Category</option>
                                    <option value="Sandals">Sandals</option>
                                    <option value="Slippers">Slippers</option>
                                    <option value="Sneakers">Sneakers</option>
                                    <option value="Boots">Boots</option>
                                    <option value="Loafers">Loafers</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="auth-input"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Sizes (comma separated, e.g. 7, 8, 9)</label>
                                <input
                                    type="text"
                                    name="sizes"
                                    value={formData.sizes}
                                    onChange={handleInputChange}
                                    className="auth-input"
                                    placeholder="6, 7, 8, 9, 10"
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setModalOpen(false)} className="auth-button" style={{ background: '#e1e1e6', color: '#6a6a8a' }}>Cancel</button>
                                <button type="submit" className="auth-button">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProducts;
