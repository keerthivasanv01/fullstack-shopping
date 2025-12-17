import React from 'react'
import ProductDetail from '../productDetail.jsx';

// __tests__/productDetail.test.jsx
import { fireEvent, render, screen } from '@testing-library/react';
import "@testing-library/jest-dom";

// __tests__/productDetail.test.jsx
// Mocking Card component from react-bootstrap
jest.mock("../../../../../node_modules/react-bootstrap/esm/Card", () => {
  return function Card({ children }) {
    return <div data-testid="mock-card">{children}</div>;
  };
});

// Mocking React Icons
jest.mock("react-icons/fa", () => ({
  FaStar: () => <span data-testid="mock-fa-star" />,
  FaHeart: () => <span data-testid="mock-fa-heart" />,
}));

jest.mock("react-icons/bs", () => ({
  BsCartPlus: () => <span data-testid="mock-bs-cart-plus" />,
}));

describe('ProductDetail() ProductDetail method', () => {
  const defaultProduct = {
    id: 'p1',
    title: 'Test Product',
    price: 1000,
    oldPrice: 1200,
    rating: 4.5,
    reviews: 10,
    images: ['https://via.placeholder.com/400x400?text=Product'],
    colors: ['Red', 'Blue'],
    sizes: [6, 7, 8],
  };

  // Happy Path Tests
  describe('Happy Path Tests', () => {
    test('renders product details correctly', () => {
      render(<ProductDetail product={defaultProduct} />);
      expect(screen.getByText('Test Product')).toBeInTheDocument();
      expect(screen.getByText('Rs. 1000')).toBeInTheDocument();
      expect(screen.getByText('Rs. 1200')).toBeInTheDocument();
      expect(screen.getByText('(10 Reviews)')).toBeInTheDocument();
    });

    test('allows selecting a size', () => {
      render(<ProductDetail product={defaultProduct} />);
      const sizeButton = screen.getByText('6');
      fireEvent.click(sizeButton);
      expect(sizeButton).toHaveStyle('border: 2px solid #111');
    });

    test('increments and decrements quantity', () => {
      render(<ProductDetail product={defaultProduct} />);
      const incrementButton = screen.getByText('+');
      const decrementButton = screen.getByText('−');
      const quantityDisplay = screen.getByText('1');

      fireEvent.click(incrementButton);
      expect(quantityDisplay).toHaveTextContent('2');

      fireEvent.click(decrementButton);
      expect(quantityDisplay).toHaveTextContent('1');
    });

    test('adds product to cart and shows toast', () => {
      render(<ProductDetail product={defaultProduct} />);
      const addToCartButton = screen.getByText('ADD TO CART');
      fireEvent.click(addToCartButton);
      expect(screen.getByText('Added to Cart')).toBeInTheDocument();
    });
  });

  // Edge Case Tests
  describe('Edge Case Tests', () => {
    test('renders default product details when no product is provided', () => {
      render(<ProductDetail product={null} />);
      expect(screen.getByText('Product')).toBeInTheDocument();
      expect(screen.getByText('Rs. 1199')).toBeInTheDocument();
      expect(screen.getByText('Rs. 1999')).toBeInTheDocument();
      expect(screen.getByText('(0 Reviews)')).toBeInTheDocument();
    });

    test('handles empty images array gracefully', () => {
      const productWithNoImages = { ...defaultProduct, images: [] };
      render(<ProductDetail product={productWithNoImages} />);
      const mainImage = screen.getByAltText('main');
      expect(mainImage).toHaveAttribute('src', 'https://via.placeholder.com/400x400?text=Product');
    });

    test('does not decrement quantity below 1', () => {
      render(<ProductDetail product={defaultProduct} />);
      const decrementButton = screen.getByText('−');
      const quantityDisplay = screen.getByText('1');

      fireEvent.click(decrementButton);
      expect(quantityDisplay).toHaveTextContent('1');
    });
  });
});