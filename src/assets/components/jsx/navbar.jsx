import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext.js";
import logo from "../../images/logo.png";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import "bootstrap/dist/css/bootstrap.min.css";
import "../CSS/Navbar.css";
import { FaUser, FaSignOutAlt, FaUserCircle, FaTachometerAlt, FaBars, FaTimes } from "react-icons/fa";
import { BsLightningCharge } from "react-icons/bs";
import { FaSearch, FaShoppingCart } from "react-icons/fa";
import { Dropdown } from 'react-bootstrap';

import { wishlistAPI } from '../../../api/apiClient';

function NavbarComponent() {
  const { currentUser, logout } = useAuth();
  const [showSearch, setShowSearch] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (currentUser) {
      wishlistAPI.getWishlist().then(data => {
        setWishlistCount(data.products ? data.products.length : 0);
      }).catch(err => console.error("Nav wishlist fetch error", err));
    } else {
      setWishlistCount(0);
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  return (
    <header>
      <div className="promo-bar">Get EXTRA 15% OFF On Orders Above ₹1299* Code: BLK15 | Get EXTRA 20% OFF On Orders Above ₹1999* Code: BLK20</div>
      <div className="header-row">
        <div className="header-left">
          <Button
            variant="link"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ padding: 0, border: 0, marginRight: 10 }}
          >
            <div className="icon-circle">
              {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </div>
          </Button>

          <Button
            variant="link"
            onClick={() => setShowSearch(!showSearch)}
            style={{ padding: 0, border: 0 }}
            aria-label="Toggle search"
          >
            <div className="icon-circle">
              <FaSearch className="icon-svg" aria-hidden />
            </div>
          </Button>

          {showSearch && (
            <Form.Control
              type="text"
              placeholder="Search"
              className="animate__animated animate__fadeIn search-input"
              style={{ width: 200, border: "1px solid #ccc" }}
            />
          )}
        </div>

        <div className="header-logo">
          <img src={logo} alt="Logo" />
        </div>

        <div className="header-right d-flex align-items-center">
          {currentUser ? (
            <Dropdown className="ms-3 d-none d-lg-block">
              <Dropdown.Toggle variant="link" id="user-dropdown" className="text-dark text-decoration-none">
                <FaUserCircle size={24} className="me-1" />
                {currentUser.name || 'My Account'}
              </Dropdown.Toggle>
              <Dropdown.Menu align="end">
                <Dropdown.Item as={Link} to="/profile">
                  <FaUser className="me-2" /> Profile
                </Dropdown.Item>
                {currentUser.role === 'admin' && (
                  <Dropdown.Item as={Link} to="/admin">
                    <FaTachometerAlt className="me-2" /> Dashboard
                  </Dropdown.Item>
                )}
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>
                  <FaSignOutAlt className="me-2" /> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <div className="d-none d-lg-flex align-items-center">
              <Link to="/login" className="btn btn-link text-dark text-decoration-none me-2">
                Sign In
              </Link>
              <span className="text-muted">|</span>
              <Link to="/register" className="btn btn-link text-dark text-decoration-none ms-2">
                Register
              </Link>
            </div>
          )}

          <div className="icon-circle">
            <BsLightningCharge className="icon-svg" aria-hidden />
          </div>
          <Link to="/wishlist" className="icon-circle position-relative">
            <img
              className="icon-svg"
              src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/heart.svg"
              alt="wishlist"
            />
            {wishlistCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem', left: '80%' }}>
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link to="/cart" className="ms-3 text-dark position-relative">
            <FaShoppingCart size={20} />
            {currentUser?.cartCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
                {currentUser.cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className={`center-menu-row ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="center-menu">
          <div className="d-lg-none w-100 text-end p-3">
            <Button
              variant="link"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: '#333' }}
            >
              <FaTimes size={24} />
            </Button>
          </div>
          <div className="menu-item">SALE</div>
          <div className="menu-item">NEW ARRIVALS</div>
          <div className="menu-item dropdown">
            MEN
            <div className="dropdown-content" style={{ minWidth: 600, padding: 0 }}>
              <div style={{ display: 'flex', gap: 0, padding: 0 }}>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px 18px 18px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>OCCASION</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Casual</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Ethnic</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Formal</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Party</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Sports</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Wedding</div>
                </div>
                <div style={{ flex: 1, padding: '18px 18px 18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>SHOE TYPE</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 28px' }}>
                    {[
                      ['Sandals'], ['Slippers'], ['Boots'], ['Brogue'], ['Comfort'],
                      ['Lace Up'], ['Jutis'], ['Kolhapuris'], ['Loafers'], ['Moccasins'],
                      ['Mojaris'], ['Monk'], ['Oxfords'], ['Pathanis'], ['Slip Ons'],
                      ['Sneakers'], ['Walking']
                    ].map(([label], i) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', width: 120, margin: '6px 0' }}>
                        <svg width="28" height="18" viewBox="0 0 28 18" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 8 }}>
                          <rect x="2" y="10" width="24" height="6" rx="2" fill="#bbb" stroke="#444" strokeWidth="1.2" />
                          <rect x="6" y="6" width="10" height="6" rx="2" fill="#fff" stroke="#444" strokeWidth="1" />
                          <rect x="18" y="8" width="6" height="4" rx="1.5" fill="#fff" stroke="#444" strokeWidth="1" />
                        </svg>
                        <span style={{ color: '#222', fontSize: 15 }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="menu-item dropdown">
            WOMEN
            <div className="dropdown-content" style={{ minWidth: 1000, padding: 0 }}>
              <div style={{ display: 'flex', gap: 0, padding: 0 }}>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px 18px 18px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>OCCASION</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Casual</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Ethnic</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Formal</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Party</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Sports</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Wedding</div>
                </div>
                <div style={{ minWidth: 400, borderRight: '1px solid #e6e6e6', padding: '18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>SHOE TYPE</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 28px' }}>
                    {[
                      'Slippers', 'Sandals', 'Ballerinas', 'Boots', 'Comfort',
                      'Flip Flops', 'Gladiators', 'Kolhapuris', 'Loafers', 'Women Jutis',
                      'Mojaris', 'Mules', 'Peep Toes', 'Pumps', 'Slides',
                      'Slip Ons', 'Sneakers', 'Walking'
                    ].map((label, i) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', width: 140, margin: '6px 0' }}>
                        <svg width="28" height="18" viewBox="0 0 28 18" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 8 }}>
                          <rect x="2" y="10" width="24" height="6" rx="2" fill="#bbb" stroke="#444" strokeWidth="1.2" />
                          <rect x="6" y="6" width="10" height="6" rx="2" fill="#fff" stroke="#444" strokeWidth="1" />
                          <rect x="18" y="8" width="6" height="4" rx="1.5" fill="#fff" stroke="#444" strokeWidth="1" />
                        </svg>
                        <span style={{ color: '#222', fontSize: 15 }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ minWidth: 180, padding: '18px 18px 18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>HEELS FOR WOMEN</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Flats</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Block Heels</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Kitten Heels</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Platform</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Stilettos</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Wedges</div>
                </div>
              </div>
            </div>
          </div>
          <div className="menu-item dropdown">
            KIDS
            <div className="dropdown-content fullwidth-dropdown">
              <div style={{ display: 'flex', gap: 0, padding: 0 }}>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px 18px 18px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>OCCASION</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Casual</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Ethnic</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Formal</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Party</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Sports</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>School</div>
                </div>

                <div style={{ minWidth: 400, padding: '18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>SHOE TYPE</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 28px' }}>
                    {[
                      'Sandals', 'Slippers', 'Boots', 'Sneakers', 'School Shoes',
                      'Sports Shoes', 'Loafers', 'Flip Flops', 'Mojaris', 'Slip Ons',
                      'Ballerinas', 'Comfort', 'Walking', 'Party Shoes', 'Kids Jutis'
                    ].map((label, i) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', width: 140, margin: '6px 0' }}>
                        <svg width="28" height="18" viewBox="0 0 28 18" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 8 }}>
                          <rect x="2" y="10" width="24" height="6" rx="2" fill="#bbb" stroke="#444" strokeWidth="1.2" />
                          <rect x="6" y="6" width="10" height="6" rx="2" fill="#fff" stroke="#444" strokeWidth="1" />
                          <rect x="18" y="8" width="6" height="4" rx="1.5" fill="#fff" stroke="#444" strokeWidth="1" />
                        </svg>
                        <span style={{ color: '#222', fontSize: 15 }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="menu-item dropdown">
            ACCESSORIES
            <div className="dropdown-content fullwidth-dropdown">
              <div style={{ display: 'flex', gap: 0, padding: 0 }}>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px 18px 18px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>MEN</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Men Belts</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Men Socks</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Men Wallets</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Cap</div>
                </div>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>WOMEN</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Women Belts</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Women Socks</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Women Wallets</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Cap</div>
                </div>
                <div style={{ minWidth: 180, borderRight: '1px solid #e6e6e6', padding: '18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>SHOE CARE</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Renew</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Shoe Care</div>
                </div>
                <div style={{ minWidth: 180, padding: '18px 18px 18px 24px' }}>
                  <div style={{ color: '#D1B01F', fontWeight: 600, borderBottom: '2px solid #D1B01F', marginBottom: 8 }}>FOOT CARE</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Spray</div>
                  <div style={{ color: '#222', margin: '8px 0' }}>Insole</div>
                </div>
              </div>
            </div>
          </div>
          <div className="menu-item">COLLECTIONS</div>
          <div className="menu-item">TRENDING</div>
          <div className="menu-item">INSTITUTIONAL</div>

          {/* Mobile User Menu */}
          <div className="d-lg-none border-top mt-3 pt-3 w-100 mobile-user-section">
            {currentUser ? (
              <>
                <div className="menu-item fw-bold text-primary mb-2" style={{ cursor: 'default', borderBottom: 'none' }}>
                  <FaUserCircle size={20} className="me-2" />
                  Hello, {currentUser.name}
                </div>
                <Link to="/profile" className="menu-item d-block" onClick={() => setMobileMenuOpen(false)}>
                  Profile
                </Link>
                {currentUser.role === 'admin' && (
                  <Link to="/admin" className="menu-item d-block" onClick={() => setMobileMenuOpen(false)}>
                    <FaTachometerAlt className="me-2" /> Admin Dashboard
                  </Link>
                )}
                <div className="menu-item d-block" onClick={() => { handleLogout(); setMobileMenuOpen(false); }}>
                  <FaSignOutAlt className="me-2" /> Logout
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="menu-item d-block" onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="menu-item d-block" onClick={() => setMobileMenuOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default NavbarComponent;
