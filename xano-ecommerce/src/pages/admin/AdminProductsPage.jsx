import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import ProductForm from '../../components/products/ProductForm';
import ProductImageGallery from '../../components/products/ProductImageGallery';
import apiService from '../../services/api';

const AdminProductsPage = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Si no es admin, redirigir
  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProducts();
      setProducts(data);
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: 'Error al cargar los productos' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    // Scroll al formulario
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (product) => {
    if (window.confirm(`¿Estás seguro de eliminar ${product.name}?`)) {
      try {
        await apiService.deleteProduct(product.id);
        setMessage({ 
          type: 'success', 
          text: 'Producto eliminado correctamente' 
        });
        loadProducts();
      } catch (error) {
        setMessage({ 
          type: 'danger', 
          text: 'Error al eliminar el producto' 
        });
      }
    }
  };

  const handleSubmit = async (productData) => {
    try {
      if (editingProduct) {
        await apiService.updateProduct(editingProduct.id, productData);
        setMessage({ 
          type: 'success', 
          text: 'Producto actualizado correctamente' 
        });
      } else {
        await apiService.createProduct(productData);
        setMessage({ 
          type: 'success', 
          text: 'Producto creado correctamente' 
        });
      }
      setEditingProduct(null);
      loadProducts();
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: 'Error al guardar el producto' 
      });
    }
  };

  const handleCancel = () => {
    setEditingProduct(null);
  };

  // Obtener URL de imagen - MEJORADA CON VALIDACIÓN
  const getImageUrl = (product) => {
    if (!product || !product.image) return null;
    
    // Si image es un ARRAY (formato de Xano)
    if (Array.isArray(product.image) && product.image.length > 0) {
      const firstImage = product.image[0];
      
      if (!firstImage) return null;
      
      if (firstImage.url) {
        return firstImage.url;
      }
      if (firstImage.path) {
        if (firstImage.path.startsWith('http')) {
          return firstImage.path;
        }
        return `https://x8ki-letl-twmt.n7.xano.io${firstImage.path}`;
      }
      if (firstImage.meta && firstImage.meta.download_url) {
        return firstImage.meta.download_url;
      }
    }
    
    // Si image es un objeto simple
    if (typeof product.image === 'object' && !Array.isArray(product.image)) {
      if (product.image.url) {
        return product.image.url;
      }
      if (product.image.path) {
        if (product.image.path.startsWith('http')) {
          return product.image.path;
        }
        return `https://x8ki-letl-twmt.n7.xano.io${product.image.path}`;
      }
    }
    
    // Si image es un string
    if (typeof product.image === 'string' && product.image.startsWith('http')) {
      return product.image;
    }
    
    return null;
  };

  return (
    <div className="container py-4">
      <h1 className="mb-4">
        <i className="bi bi-box me-2"></i>
        Gestión de Productos
      </h1>

      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`}>
          {message.text}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setMessage({ type: '', text: '' })}
          ></button>
        </div>
      )}

      {/* Formulario de Producto */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h3 className="mb-0">
            {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
          </h3>
        </div>
        <div className="card-body">
          <ProductForm
            product={editingProduct}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </div>
      </div>

      {/* Lista de Productos */}
      <div className="card">
        <div className="card-header">
          <h4 className="mb-0">Lista de Productos ({products.length})</h4>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="alert alert-info">
              No hay productos. Crea el primero usando el formulario de arriba.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Categoría</th>
                    <th className="text-center">Imágenes</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => {
                    const imageUrl = getImageUrl(product);
                    return (
                      <tr key={product.id}>
                        <td>
                          {imageUrl ? (
                            <img 
                              src={imageUrl} 
                              alt={product.name}
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              className="rounded"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/50x50?text=Sin+Imagen';
                              }}
                            />
                          ) : (
                            <div className="bg-light rounded d-flex align-items-center justify-content-center" 
                                 style={{ width: '50px', height: '50px' }}>
                              <i className="bi bi-image text-muted"></i>
                            </div>
                          )}
                        </td>
                        <td>{product.name}</td>
                        <td>${product.price?.toLocaleString('es-CL')}</td>
                        <td>
                          <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td>{product.category || '-'}</td>
                        <td className="text-center">
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => setViewingProduct(product)}
                            title="Ver galería de imágenes"
                          >
                            <i className="bi bi-images me-1"></i>
                            {Array.isArray(product.image) ? product.image.length : (product.image ? 1 : 0)}
                          </button>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-sm btn-warning"
                              onClick={() => handleEdit(product)}
                              title="Editar producto"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(product)}
                              title="Eliminar producto"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal para ver galería de imágenes */}
      {viewingProduct && (
        <div 
          className="modal fade show" 
          style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setViewingProduct(null)}
        >
          <div 
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-images me-2"></i>
                  Galería de Imágenes: {viewingProduct.name}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setViewingProduct(null)}
                ></button>
              </div>
              <div className="modal-body">
                <ProductImageGallery images={viewingProduct.image} />
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setViewingProduct(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;