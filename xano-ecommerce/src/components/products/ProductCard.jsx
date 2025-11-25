import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const ProductCard = ({ product, onAddToCart }) => {
  const { isAuthenticated } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleAddToCart = () => {
    if (isAuthenticated && onAddToCart) {
      onAddToCart(product);
    }
  };

  // Obtener TODAS las URLs de imágenes
  const getImageUrls = () => {
    if (!product || !product.image) return [];
    
    const urls = [];
    
    if (Array.isArray(product.image)) {
      product.image.forEach(img => {
        if (!img) return;
        if (img.url) {
          urls.push(img.url);
        } else if (img.path) {
          const fullUrl = img.path.startsWith('http') 
            ? img.path 
            : `https://x8ki-letl-twmt.n7.xano.io${img.path}`;
          urls.push(fullUrl);
        }
      });
    } else if (typeof product.image === 'string' && product.image.startsWith('http')) {
      urls.push(product.image);
    }
    
    return urls.filter(url => url); // Eliminar URLs vacías
  };

  const imageUrls = getImageUrls();
  const hasMultipleImages = imageUrls.length > 1;

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => prev === 0 ? imageUrls.length - 1 : prev - 1);
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => prev === imageUrls.length - 1 ? 0 : prev + 1);
  };

  const currentImageUrl = imageUrls[currentImageIndex];

  return (
    <div className="card h-100 shadow-sm position-relative">
      {/* Carrusel de imágenes */}
      <div className="position-relative" style={{ height: '200px', overflow: 'hidden' }}>
        {currentImageUrl ? (
          <>
            <img 
              src={currentImageUrl} 
              className="card-img-top" 
              alt={product.name}
              style={{ height: '200px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300x200?text=Sin+Imagen';
              }}
            />
            
            {/* Controles del carrusel (solo si hay más de una imagen) */}
            {hasMultipleImages && (
              <>
                {/* Botones de navegación */}
                <button 
                  className="btn btn-dark btn-sm position-absolute start-0 top-50 translate-middle-y ms-2 opacity-75"
                  style={{ zIndex: 1 }}
                  onClick={handlePrevImage}
                  title="Imagen anterior"
                >
                  <i className="bi bi-chevron-left"></i>
                </button>
                <button 
                  className="btn btn-dark btn-sm position-absolute end-0 top-50 translate-middle-y me-2 opacity-75"
                  style={{ zIndex: 1 }}
                  onClick={handleNextImage}
                  title="Imagen siguiente"
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
                
                {/* Indicador de posición */}
                <div className="position-absolute bottom-0 end-0 m-2">
                  <span className="badge bg-dark bg-opacity-75">
                    {currentImageIndex + 1} / {imageUrls.length}
                  </span>
                </div>
                
                {/* Indicadores (puntos) */}
                <div className="position-absolute bottom-0 start-50 translate-middle-x mb-2">
                  <div className="d-flex gap-1">
                    {imageUrls.map((_, index) => (
                      <button
                        key={index}
                        className={`rounded-circle border-0 ${index === currentImageIndex ? 'bg-primary' : 'bg-light'}`}
                        style={{ width: '8px', height: '8px', padding: 0, opacity: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(index);
                        }}
                        title={`Ir a imagen ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        ) : (
          <div 
            className="card-img-top d-flex align-items-center justify-content-center bg-light" 
            style={{ height: '200px' }}
          >
            <i className="bi bi-image display-3 text-muted"></i>
          </div>
        )}
      </div>
      
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{product.name}</h5>
        <p className="card-text text-muted small">
          {product.brand && <span>Marca: {product.brand}<br /></span>}
          {product.category && <span>Categoría: {product.category}</span>}
        </p>
        <p className="card-text flex-grow-1">
          {product.description?.substring(0, 100)}
          {product.description?.length > 100 && '...'}
        </p>
        
        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="h5 mb-0 text-primary">
              ${product.price?.toLocaleString('es-CL')}
            </span>
            <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
              {product.stock > 0 ? `Stock: ${product.stock}` : 'Sin Stock'}
            </span>
          </div>
          
          {isAuthenticated ? (
            <button 
              className="btn btn-primary w-100"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <i className="bi bi-cart-plus me-2"></i>
              Agregar al Carrito
            </button>
          ) : (
            <p className="text-center text-muted small mb-0">
              <i className="bi bi-info-circle me-1"></i>
              Inicia sesión para comprar
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;