import React from 'react';
import ProductCard from './ProductCard';

const ProductList = ({ products, onAddToCart, onEdit, onDelete, loading }) => {
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="alert alert-info text-center">
        <i className="bi bi-inbox me-2"></i>
        No hay productos disponibles
      </div>
    );
  }

  return (
    <div className="row g-4">
      {products.map(product => (
        <div key={product.id} className="col-md-6 col-lg-4 col-xl-3">
          <ProductCard 
            product={product} 
            onAddToCart={onAddToCart}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
};

export default ProductList;