import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { FaStar, FaHeart } from 'react-icons/fa';
import Card from 'react-bootstrap/Card';
import { BsCartPlus } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { cartAPI } from '../../../api/apiClient';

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
  const navigate = useNavigate();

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

  // Button styles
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

  const secondaryBtn = {
    padding: '10px 18px',
    background: '#fff',
    color: '#111',
    border: '1px solid #111',
    borderRadius: 10,
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
    transition: 'transform 140ms ease, box-shadow 140ms ease'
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
          style={containerStyle}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={leftStyle}>
            <div style={thumbsStyle}>
              {productData.images.map((src, i) => (
                <motion.img
                  key={i}
                  src={src}
                  alt={`thumb-${i}`}
                  style={thumbImg}
                  onClick={() => setMainImage(src)}
                  whileHover={{ scale: 1.05, borderColor: "#333" }}
                  transition={{ duration: 0.2 }}
                />
              ))}
            </div>
            <div style={{ flex: 1 }}>
              <AnimatePresence mode="wait">
                <motion.img
                  key={mainImage}
                  src={mainImage}
                  alt="main"
                  style={mainImgStyle}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>
            </div>
          </div>

          <div style={rightStyle}>
            <motion.div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 style={{ margin: 0 }}>{productData.title}</h2>
              <button
                onClick={() => setLiked(v => !v)}
                style={likeBtn}
                aria-label="like"
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <FaHeart color={liked ? '#fff' : '#444'} />
              </button>
            </motion.div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
              <FaStar color="#f5a623" /> <strong>{productData.rating}</strong>
              <span style={{ color: '#666' }}>({productData.reviews} Reviews)</span>
            </div>

            <div style={{ marginTop: 18 }}>
              <div style={priceStyle}>Rs. {productData.price}</div>
              <div style={oldStyle}>Rs. {productData.oldPrice}</div>
            </div>

            <div style={{ marginTop: 20 }}>
              <h4>Colors</h4>
              <div style={{ display: 'flex', gap: 8 }}>
                {productData.colors.map((c, i) => (
                  <div key={i} style={{ width: 36, height: 36, borderRadius: 6, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #ddd', fontSize: 12 }}>{c[0]}</div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <h4>Sizes</h4>
              <div style={{ display: 'flex', gap: 8 }}>
                {productData.sizes.map(s => (
                  <button
                    key={s}
                    style={sizeBtn(selectedSize === s)}
                    onClick={() => setSelectedSize(s)}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >{s}</button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <motion.button onClick={() => setQty(q => Math.max(1, q - 1))} style={qtyBtn} whileTap={{ scale: 0.9 }}>−</motion.button>
                <span style={{ minWidth: 36, textAlign: 'center' }}>{qty}</span>
                <motion.button onClick={() => setQty(q => q + 1)} style={qtyBtn} whileTap={{ scale: 0.9 }}>+</motion.button>
              </div>
              <motion.button
                onClick={addToCart}
                style={primaryBtn}
                whileHover={{ scale: 1.02, boxShadow: '0 14px 40px rgba(11,116,255,0.22)' }}
                whileTap={{ scale: 0.95 }}
              >
                ADD TO CART
              </motion.button>
            </div>
          </div>


        </motion.div >

        {/* More Related Products Section */}
        <div style={{ width: '100%', padding: '60px 40px', background: 'linear-gradient(135deg, #f9f9f9 0%, #f0f0f0 100%)', marginTop: 0 }}>
          <motion.h3
            style={{ marginBottom: 32, fontSize: 28, fontWeight: 700, color: '#111', textAlign: 'center', background: 'linear-gradient(90deg, #0f172a, #0b74ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            More Related Products
          </motion.h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20 }}>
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
