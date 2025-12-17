import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "../CSS/Mainscreen.css";
import SandalsImg from "../../images/Sandals.jpg";
import SlippersImg from "../../images/Slippers.jpg";
import LaceUpImg from "../../images/LaceUp.jpg";
import JutisImg from "../../images/Jutis.jpg";
import KolhapurisImg from "../../images/Kolhapuris.jpg";
import LoafersImg from "../../images/Loafers.jpg";
import MoccasinsImg from "../../images/Moccasins.jpg";
import MonkImg from "../../images/Monk.jpg";
import Card from 'react-bootstrap/Card';
import { BsCartPlus } from 'react-icons/bs';
import { FaHeart } from 'react-icons/fa';
import ProductDetail from "./productDetail.jsx";

import { useAuth } from '../../../contexts/AuthContext';
import { productAPI, cartAPI, wishlistAPI } from '../../../api/apiClient';

function MainScreen() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState("ALL");
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [filterOpen, setFilterOpen] = useState(false); // Mobile filter state
    const listRef = useRef(null);
    const { currentUser, fetchCartCount } = useAuth();

    // Fetch products from API on component mount
    React.useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await productAPI.getAll();
                // Map API data to component format if needed, or use directly if schema matches
                // Assuming API returns array of objects similar to schema
                const mapData = data.map(p => ({
                    id: p._id, // MongoDB ID
                    name: p.name,
                    img: p.image,
                    price: p.price,
                    oldPrice: p.oldPrice || Math.round(p.price * 1.2), // Fallback if no oldPrice
                    discount: p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 10,
                    rating: p.rating || 4.5,
                    tags: p.tags || [], // Ensure tags exist
                    color: p.color || 'Black',
                    sizes: p.sizes || [7, 8, 9],
                    type: p.type || 'Casual'
                }));
                setProducts(mapData);

                // Load wishlist if logged in
                if (currentUser) {
                    const wishlistFn = async () => {
                        try {
                            const wList = await wishlistAPI.getWishlist();
                            const wIds = (wList.products || []).map(p => p._id);
                            setLikes(wIds);
                        } catch (err) {
                            console.error("Failed loading wishlist", err);
                        }
                    };
                    wishlistFn();
                }

            } catch (error) {
                console.error("Failed to load products", error);
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, [currentUser]);

    const categories = [
        { name: "Sandals", img: SandalsImg, tags: ["MENS", "WOMENS"] },
        { name: "Slippers", img: SlippersImg, tags: ["WOMENS", "KIDS"] },
        { name: "Lace Up", img: LaceUpImg, tags: ["MENS", "KIDS"] },
        { name: "Jutis", img: JutisImg, tags: ["WOMENS"] },
        { name: "Kolhapuris", img: KolhapurisImg, tags: ["MENS", "WOMENS"] },
        { name: "Loafers", img: LoafersImg, tags: ["MENS", "WOMENS", "KIDS"] },
        { name: "Moccasins", img: MoccasinsImg, tags: ["MENS", "KIDS"] },
        { name: "Monk", img: MonkImg, tags: ["MENS"] },
        { name: "Sneakers", img: SandalsImg, tags: ["MENS", "WOMENS", "KIDS"] },
        { name: "Boots", img: SlippersImg, tags: ["MENS", "WOMENS"] },
        { name: "Flip Flops", img: LaceUpImg, tags: ["WOMENS", "KIDS"] },
        { name: "Ballerinas", img: JutisImg, tags: ["WOMENS", "KIDS"] },
        { name: "School Shoes", img: KolhapurisImg, tags: ["KIDS"] },
        { name: "Sports Shoes", img: LoafersImg, tags: ["MENS", "WOMENS", "KIDS"] },
        { name: "Heels", img: MoccasinsImg, tags: ["WOMENS"] },
        { name: "Slip-ons", img: MonkImg, tags: ["MENS", "WOMENS"] },
        { name: "Clogs", img: SandalsImg, tags: ["KIDS"] },
        { name: "Derby", img: SlippersImg, tags: ["MENS"] },
        { name: "Mary Janes", img: MoccasinsImg, tags: ["WOMENS", "KIDS"] },
    ];

    const [priceFilter, setPriceFilter] = useState('ALL');
    const [discountFilter, setDiscountFilter] = useState('ALL');
    const [sizeFilter, setSizeFilter] = useState(null);
    const [colorFilter, setColorFilter] = useState('ALL');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [cart, setCart] = useState([]);
    const [likes, setLikes] = useState([]);
    const navigate = useNavigate(); // Need to import useNavigate

    async function addToCart(product, e) {
        e.stopPropagation();

        if (!currentUser) {
            toast.info("Please log in to add items to cart");
            // navigate('/login'); // Optional: redirect to login
            return;
        }

        try {
            await cartAPI.addToCart(product.id, 1);
            toast.success(`${product.name} added to cart`);
            // Update global cart count
            fetchCartCount();
        } catch (error) {
            console.error("Add to cart failed", error);
            toast.error("Failed to add to cart");
        }
    }

    async function toggleLike(product, e) {
        e.stopPropagation();
        if (!currentUser) return toast.info("Please log in to wishlist items");

        try {
            if (likes.includes(product.id)) {
                await wishlistAPI.removeFromWishlist(product.id);
                setLikes(prev => prev.filter(id => id !== product.id));
            } else {
                await wishlistAPI.addToWishlist(product.id);
                setLikes(prev => [...prev, product.id]);
            }
        } catch (error) {
            console.error("Wishlist action failed", error);
        }
    }

    function applyFilters(list) {
        return list.filter(p => {
            // price
            if (priceFilter === '<1000' && p.price >= 1000) return false;
            if (priceFilter === '1000-2000' && (p.price < 1000 || p.price > 2000)) return false;
            if (priceFilter === '>2000' && p.price <= 2000) return false;

            // discount
            if (discountFilter === '>50' && p.discount <= 50) return false;
            if (discountFilter === '>20' && p.discount <= 20) return false;

            // size
            if (sizeFilter && !p.sizes.includes(Number(sizeFilter))) return false;

            // color
            if (colorFilter !== 'ALL' && p.color !== colorFilter) return false;

            // type
            if (typeFilter !== 'ALL' && p.type !== typeFilter) return false;

            return true;
        });
    }

    // click handler for product cards
    function handleProductClick(product) {
        // show the product detail page
        console.log('Product clicked:', product);
        setSelectedProduct(product);
    }

    return (
        <>
            {loading && <div style={{ textAlign: 'center', padding: '2rem' }}>Loading products...</div>}
            {!loading && console.log('selectedProduct:', selectedProduct)}
            {selectedProduct ? (
                <div>
                    <button onClick={() => setSelectedProduct(null)} style={{ padding: '10px 20px', margin: '10px 20px', cursor: 'pointer', background: '#333', color: '#fff', border: 'none', borderRadius: '4px' }}>← Back to Products</button>
                    <ProductDetail product={selectedProduct} allProducts={products} onProductSelect={setSelectedProduct} onClose={() => setSelectedProduct(null)} />
                </div>
            ) : (
                <>
                    <h3 className="main-title">SHOP BY CATEGORIES</h3>

                    <div className="category-container">
                        {["ALL", "MENS", "WOMENS", "KIDS"].map((cat, idx) => (
                            <motion.button
                                key={idx}
                                className={`category-btn ${selected === cat ? "active" : ""}`}
                                onClick={() => setSelected(cat)}
                                whileHover={{ scale: 1.1, backgroundColor: "#333", color: "#fff" }}
                                whileTap={{ scale: 0.95 }}
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                {cat}
                            </motion.button>
                        ))}
                    </div>

                    <div className="round-list-wrapper">
                        <button
                            className="round-prev-btn round-list"
                            aria-label="Scroll previous"
                            onClick={() => {
                                listRef.current?.scrollBy({ left: -220, behavior: "smooth" });
                            }}
                        >
                            ‹
                        </button>

                        <div className="round-list-carousel" ref={listRef}>
                            {(() => {
                                const visible =
                                    selected === "ALL"
                                        ? categories
                                        : categories.filter((c) => c.tags?.includes(selected));

                                if (!visible.length) return <p style={{ padding: 20 }}>No items for this category.</p>;

                                return visible.map((item, idx) => (
                                    <div className="round-item" key={idx}>
                                        <div className="round-img-wrapper">
                                            <img src={item.img} alt={item.name} />
                                        </div>
                                        <p className="round-title">{item.name}</p>
                                    </div>
                                ));
                            })()}
                        </div>

                        <button
                            className="round-next-btn round-list"
                            aria-label="Scroll next"
                            onClick={() => {
                                listRef.current?.scrollBy({ left: 220, behavior: "smooth" });
                            }}
                        >
                            ›
                        </button>
                    </div>

                    {/* Products layout with left filters and product cards */}
                    <div className="products-layout">
                        {/* Mobile Filter Toggle Button */}
                        <div className="d-lg-none mb-3" style={{ width: '100%' }}>
                            <button
                                onClick={() => setFilterOpen(!filterOpen)}
                                className="btn btn-outline-dark d-flex align-items-center gap-2"
                                style={{ borderRadius: '20px', padding: '8px 20px' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-funnel-fill" viewBox="0 0 16 16">
                                    <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z" />
                                </svg>
                                Filters {filterOpen ? '(Close)' : ''}
                            </button>
                        </div>

                        {/* Filter Sidebar - Responsive */}
                        <aside className={`sidebar ${filterOpen ? 'show-mobile' : ''}`}>
                            <div className="d-lg-none text-end mb-2">
                                <button onClick={() => setFilterOpen(false)} className="btn btn-sm btn-close" aria-label="Close"></button>
                            </div>
                            <div className="filter-group">
                                <h4>Price</h4>
                                <label><input type="radio" name="price" onChange={() => setPriceFilter('ALL')} checked={priceFilter === 'ALL'} /> All</label>
                                <label><input type="radio" name="price" onChange={() => setPriceFilter('<1000')} checked={priceFilter === '<1000'} /> &lt; ₹1000</label>
                                <label><input type="radio" name="price" onChange={() => setPriceFilter('1000-2000')} checked={priceFilter === '1000-2000'} /> ₹1000 - ₹2000</label>
                                <label><input type="radio" name="price" onChange={() => setPriceFilter('>2000')} checked={priceFilter === '>2000'} /> &gt; ₹2000</label>
                            </div>

                            <div className="filter-group">
                                <h4>Discount</h4>
                                <label><input type="radio" name="discount" onChange={() => setDiscountFilter('ALL')} checked={discountFilter === 'ALL'} /> All</label>
                                <label><input type="radio" name="discount" onChange={() => setDiscountFilter('>20')} checked={discountFilter === '>20'} /> &gt; 20%</label>
                                <label><input type="radio" name="discount" onChange={() => setDiscountFilter('>50')} checked={discountFilter === '>50'} /> &gt; 50%</label>
                            </div>

                            <div className="filter-group">
                                <h4>Size</h4>
                                {[6, 7, 8, 9, 10].map(s => (
                                    <label key={s}><input type="radio" name="size" onChange={() => setSizeFilter(String(s))} checked={sizeFilter === String(s)} /> {s}</label>
                                ))}
                                <label><input type="radio" name="size" onChange={() => setSizeFilter(null)} checked={!sizeFilter} /> Any</label>
                            </div>

                            <div className="filter-group">
                                <h4>Color</h4>
                                {Array.from(new Set(products.map(p => p.color))).map(c => (
                                    <label key={c}><input type="radio" name="color" onChange={() => setColorFilter(c)} checked={colorFilter === c} /> {c}</label>
                                ))}
                                <label><input type="radio" name="color" onChange={() => setColorFilter('ALL')} checked={colorFilter === 'ALL'} /> All</label>
                            </div>

                            <div className="filter-group">
                                <h4>Product Type</h4>
                                {Array.from(new Set(products.map(p => p.type))).map(t => (
                                    <label key={t}><input type="radio" name="type" onChange={() => setTypeFilter(t)} checked={typeFilter === t} /> {t}</label>
                                ))}
                                <label><input type="radio" name="type" onChange={() => setTypeFilter('ALL')} checked={typeFilter === 'ALL'} /> All</label>
                            </div>
                        </aside>

                        <section className="product-grid">
                            <AnimatePresence>
                                {applyFilters(products).map((p, index) => {
                                    const desc = `${p.name} — A comfortable, well-crafted shoe combining modern style with everyday comfort. Ideal for casual wear, this ${p.type.toLowerCase()} shoe features durable materials and a supportive fit.`;
                                    return (
                                        <motion.div
                                            layout
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            whileInView={{ opacity: 1, scale: 1 }}
                                            viewport={{ once: true }}
                                            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                                            whileHover={{ y: -10, boxShadow: "0px 10px 20px rgba(0,0,0,0.2)" }}
                                            transition={{ duration: 0.3, delay: index * 0.05 }}
                                            key={p.id}
                                        >
                                            <Card className="product-card" onClick={() => handleProductClick(p)} role="button">
                                                <div className="card-actions">
                                                    <button className={`action-btn like-btn ${likes.includes(p.id) ? 'liked' : ''}`} onClick={(e) => toggleLike(p, e)} aria-label="Like">
                                                        <FaHeart />
                                                    </button>
                                                    <button className="action-btn cart-btn" onClick={(e) => addToCart(p, e)} aria-label="Add to cart">
                                                        <BsCartPlus />
                                                    </button>
                                                </div>
                                                <Card.Img variant="top" src={p.img} className="product-image" />
                                                <Card.Body>
                                                    <Card.Title className="product-name">{p.name}</Card.Title>
                                                    <Card.Text className="product-desc">{desc}</Card.Text>
                                                </Card.Body>
                                                <Card.Footer>
                                                    <div>
                                                        <span className="price">₹{p.price}</span>
                                                        <span className="old-price">₹{p.oldPrice}</span>
                                                        <span className="discount-badge">{p.discount}% off</span>
                                                    </div>
                                                </Card.Footer>
                                            </Card>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </section>
                    </div>
                </>
            )}
        </>
    );
}

export default MainScreen;
