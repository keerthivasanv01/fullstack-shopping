import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FaStar, FaHeart } from 'react-icons/fa';
import Card from 'react-bootstrap/Card';
import { BsCartPlus } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { cartAPI } from '../../../api/apiClient';
import '../CSS/ProductDetail.css';

export default function ProductDetail({ product, allProducts = [], onProductSelect }) {
  // Use passed products to find related items (same category or random)
  // Filter out current product
  const otherProducts = allProducts.filter(p => p.id !== product.id);

  // Shuffle or pick first 5-10
  const relatedProducts = otherProducts.slice(0, 10).map(p => ({
    id: p.id,
    name: p.name,
    img: p.img || p.image || 'https://via.placeholder.com/200x200?text=NoImage',
    price: p.price,
    oldPrice: p.oldPrice || Math.round(p.price * 1.2),
    rating: p.rating || 4.5,
    reviews: Math.floor(Math.random() * 50) + 1 // Mock reviews if not in DB
  })); // fallback to previous mock if list is empty, but filtering empty list results in empty.

  // If no other products match, might want to keep some mocks BUT with distinct images? 
  // For now let's rely on the DB data since user asked for "data". 
  // If list is empty, we display nothing or a message.

  if (relatedProducts.length === 0 && allProducts.length === 0) {
    // Fallback for when allProducts is not provided or empty (e.g. initial load or error)
    // We'll leave the array empty or add one placeholder
  }

  const productData = {
    id: product?.id || 'p1',
    title: product?.title || product?.name || 'Product',
    price: product?.price || 1199,
    oldPrice: product?.oldPrice || 1999,
    rating: product?.rating || 4.5,
    reviews: product?.reviews || 0,
    images: (product?.images && product.images.length > 0) ? product.images : [product?.img || 'https://via.placeholder.com/400x400?text=Product'],
    colors: product?.colors || ['White', 'Black'],
    sizes: product?.sizes || [6, 7, 8, 9, 10]
  };

  const [mainImage, setMainImage] = useState(productData.images[0]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);

  const { currentUser, fetchCartCount } = useAuth();
  // const navigate = useNavigate(); // Unused

  async function addToCart() {
    if (!currentUser) {
      toast.info("Please log in to add items to cart");
      return;
    }

    try {
      // If product doesn't have an ID (mock data issues), fallback or error
      const pid = productData.id;
      await cartAPI.addToCart(pid, qty);

      await cartAPI.addToCart(pid, qty);
      toast.success(`${productData.title} added to Cart`);
      fetchCartCount();
    } catch (error) {
      console.error("Failed to add to cart", error);
      console.error("Failed to add to cart", error);
      toast.error("Failed to add to cart");
    }
  }

  const containerStyle = {
    display: 'flex',
    gap: 28,
    padding: '28px 40px',
    fontFamily: 'Arial, Helvetica, sans-serif',
    width: '100%',
    boxSizing: 'border-box'
  };

  const leftStyle = { width: '44%', display: 'flex', gap: 12 };
  const thumbsStyle = { display: 'flex', flexDirection: 'column', gap: 12 };
  const thumbImg = { width: 80, height: 80, objectFit: 'cover', cursor: 'pointer', border: '1px solid #e6e6e6', padding: 6, background: '#fff' };
  const mainImgStyle = { width: '100%', height: 420, objectFit: 'contain', borderRadius: 6, border: '1px solid #eee', background: '#fff' };

  const rightStyle = { flex: 1 };
  const priceStyle = { color: '#d32f2f', fontWeight: 700, fontSize: 20 };
  const oldStyle = { textDecoration: 'line-through', color: '#999', marginLeft: 12 };
  const sizeBtn = (active) => ({
    padding: '10px 14px',
    marginRight: 8,
    border: active ? '2px solid #111' : '1px solid #ddd',
    borderRadius: 8,
    cursor: 'pointer',
    background: active ? 'linear-gradient(90deg,#111,#444)' : '#fff',
    color: active ? '#fff' : '#111',
    boxShadow: active ? '0 6px 20px rgba(0,0,0,0.18)' : '0 4px 10px rgba(0,0,0,0.06)',
    transition: 'all 180ms ease'
  });

  const primaryBtn = {
    padding: '12px 22px',
    background: 'linear-gradient(90deg,#0f172a,#0b74ff)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    boxShadow: '0 10px 30px rgba(11,116,255,0.18)',
    fontWeight: 700,
    letterSpacing: '0.2px',
    transition: 'transform 160ms ease, box-shadow 160ms ease'
  };

  const qtyBtn = {
    padding: '8px 12px',
    background: '#fff',
    border: '1px solid #ddd',
    borderRadius: 8,
    cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(0,0,0,0.06)'
  };

  const likeBtn = {
    background: liked ? 'linear-gradient(90deg,#ff6b6b,#ff3b3b)' : '#fff',
    border: 'none',
    cursor: 'pointer',
    padding: 10,
    borderRadius: 10,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: liked ? '0 10px 30px rgba(255,59,59,0.16)' : '0 6px 18px rgba(0,0,0,0.06)',
    transition: 'all 180ms ease'
  };

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <motion.div
          className="product-detail-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="product-gallery">
            <div className="main-img-container">
              <AnimatePresence mode="wait">
                <motion.img
                  key={mainImage}
                  src={mainImage}
                  alt="main"
                  className="main-img"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>
            </div>

            <div className="product-thumbnails">
              {productData.images.map((src, i) => (
                <motion.img
                  key={i}
                  src={src}
                  alt={`thumb-${i}`}
                  className={`thumb-img ${mainImage === src ? 'active' : ''}`}
                  onClick={() => setMainImage(src)}
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                />
              ))}
            </div>
          </div>

          <div className="product-info">
            <motion.div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="product-title">{productData.title}</h1>
              <button
                onClick={() => setLiked(v => !v)}
                style={likeBtn}
                aria-label="like"
              >
                <FaHeart color={liked ? '#ef4444' : '#94a3b8'} size={24} />
              </button>
            </motion.div>

            <div className="product-meta-row">
              <div className="product-price">
                <span>₹{productData.price}</span>
                {productData.oldPrice && <span className="old-price">₹{productData.oldPrice}</span>}
              </div>
              <div className="rating-badge">
                <FaStar /> {productData.rating} ({productData.reviews})
              </div>
            </div>

            <div className="option-section">
              <div className="option-title">Select Color</div>
              <div className="colors-grid">
                {productData.colors.map((c, i) => (
                  <div
                    key={i}
                    className="color-swatch"
                    style={{ background: c.toLowerCase() === 'white' ? '#f8f9fa' : c.toLowerCase() }}
                    title={c}
                  />
                ))}
              </div>
            </div>

            <div className="option-section">
              <div className="option-title">Select Size</div>
              <div className="sizes-grid">
                {productData.sizes.map(s => (
                  <div
                    key={s}
                    className={`size-btn ${selectedSize === s ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>

            <div className="actions-row">
              <div className="qty-selector">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="qty-btn">−</button>
                <div className="qty-value">{qty}</div>
                <button onClick={() => setQty(q => q + 1)} className="qty-btn">+</button>
              </div>

              <motion.button
                onClick={addToCart}
                className="add-to-cart-btn"
                whileTap={{ scale: 0.95 }}
              >
                <BsCartPlus size={22} className="visible-on-mobile-only" />
                <span className="hidden-on-mobile">ADD TO CART</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        <div style={{ width: '100%', padding: '60px 40px', background: 'linear-gradient(135deg, #f9f9f9 0%, #f0f0f0 100%)', marginTop: 0 }}>
          <motion.h3
            style={{ marginBottom: 32, fontSize: 28, fontWeight: 700, color: '#111', textAlign: 'center', background: 'linear-gradient(90deg, #0f172a, #0b74ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            More Related Products
          </motion.h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
            {relatedProducts.map((p, i) => (
              <motion.div
                key={i}
                style={{ position: 'relative' }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <Card
                  style={{ border: 'none', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', background: '#fff', cursor: 'pointer' }}
                  onClick={() => {
                    const fullProd = allProducts.find(item => item.id === p.id);
                    if (fullProd && onProductSelect) {
                      onProductSelect(fullProd);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                >
                  <div style={{ position: 'relative', overflow: 'hidden', height: 240, background: 'linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)' }}>
                    <Card.Img variant="top" src={p.img} style={{ height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 12, right: 12, background: 'linear-gradient(90deg, #d32f2f, #ff6b6b)', color: '#fff', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, boxShadow: '0 6px 16px rgba(211, 47, 47, 0.24)' }}>-20%</div>
                  </div>
                  <Card.Body style={{ padding: 16 }}>
                    <Card.Title style={{ fontSize: 15, fontWeight: 700, color: '#111', minHeight: 36, marginBottom: 12, lineHeight: 1.4 }}>{p.name}</Card.Title>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <span style={{ color: '#d32f2f', fontWeight: 700, fontSize: 16 }}>Rs. {p.price}</span>
                      <span style={{ textDecoration: 'line-through', color: '#bbb', fontSize: 13 }}>Rs. {p.oldPrice}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[...Array(5)].map((_, j) => (
                          <FaStar key={j} color={j < Math.floor(p.rating) ? '#f5a623' : '#ddd'} size={13} />
                        ))}
                      </div>
                      <span style={{ fontSize: 12, color: '#666', fontWeight: 600 }}>{p.rating}</span>
                      <span style={{ fontSize: 11, color: '#999' }}>({p.reviews})</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
                      <motion.button
                        style={{ flex: 1, padding: '10px 14px', background: 'linear-gradient(90deg, #0f172a, #0b74ff)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 6px 16px rgba(11, 116, 255, 0.16)' }}
                        onClick={(e) => { e.stopPropagation(); }}
                        whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(11, 116, 255, 0.25)' }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <BsCartPlus size={14} /> Add
                      </motion.button>
                      <motion.button
                        style={{ padding: '10px 12px', background: '#fff', border: '2px solid #f0f0f0', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={(e) => { e.stopPropagation(); }}
                        whileHover={{ borderColor: '#d32f2f', background: '#fff5f5', scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <FaHeart size={16} color="#d32f2f" />
                      </motion.button>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            ))}
          </div>
        </div >
      </div >
    </>
  );
}
