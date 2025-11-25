import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductList from '../components/products/ProductList';
import ProductSearch from '../components/products/ProductSearch';
import apiService from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProductsPage = () => {
  const { isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastAddedProduct, setLastAddedProduct] = useState(null); // para modal

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      setError('Error al cargar los productos. Por favor, intenta más tarde.');
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredProducts(products);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = products.filter(product => 
      product.name?.toLowerCase().includes(term) ||
      product.description?.toLowerCase().includes(term) ||
      product.category?.toLowerCase().includes(term) ||
      product.brand?.toLowerCase().includes(term)
    );
    
    setFilteredProducts(filtered);
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      // usa modal o navegación, no alert()
      navigate('/login');
      return;
    }

    try {
      await apiService.addToCart(product.id, 1);
      // mostrar modal de éxito usando bootstrap modal
      setLastAddedProduct(product);
      const modalEl = document.getElementById('cartSuccessModal');
      if (modalEl) {
        const modal = new window.bootstrap.Modal(modalEl);
        modal.show();
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      const modalEl = document.getElementById('cartErrorModal');
      if (modalEl) {
        const modal = new window.bootstrap.Modal(modalEl);
        modal.show();
      }
    }
  };

  const handleEdit = (product) => {
    if (isAdmin) {
      navigate('/admin/products');
    }
  };

  const handleDelete = async (product) => {
    if (isAdmin && window.confirm(`¿Estás seguro de eliminar ${product.name}?`)) {
      try {
        await apiService.deleteProduct(product.id);
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        const modalEl = document.getElementById('cartErrorModal');
        if (modalEl) new window.bootstrap.Modal(modalEl).show();
      }
    }
  };

  return (
    <div className="container py-4">
      <h1 className="mb-4">
        <i className="bi bi-grid me-2"></i>
        Nuestros Productos
      </h1>
      
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
          <button 
            type="button" 
            className="btn-close" 
            data-bs-dismiss="alert"
          ></button>
        </div>
      )}

      <ProductSearch onSearch={handleSearch} />
      
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="text-muted mb-0">
          Mostrando {filteredProducts.length} de {products.length} productos
        </p>
        {isAdmin && (
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/admin/products')}
          >
            <i className="bi bi-gear me-2"></i>
            Gestionar Productos
          </button>
        )}
      </div>

      <ProductList 
        products={filteredProducts}
        onAddToCart={handleAddToCart}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />

      {/* Modal éxito al agregar al carrito */}
      <div className="modal fade" id="cartSuccessModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-sm modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center py-4">
              <i className="bi bi-check-circle-fill text-success display-4 mb-2"></i>
              <h5>{lastAddedProduct ? `${lastAddedProduct.name} agregado al carrito` : 'Producto agregado'}</h5>
              <div className="mt-3 d-flex gap-2 justify-content-center">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Seguir comprando</button>
                <a href="/cart" className="btn btn-primary">Ir al carrito</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal error genérico */}
      <div className="modal fade" id="cartErrorModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-sm modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center py-4">
              <i className="bi bi-x-circle-fill text-danger display-4 mb-2"></i>
              <h5>Error al agregar al carrito</h5>
              <p className="small text-muted">Intenta nuevamente más tarde.</p>
              <div className="mt-3">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;