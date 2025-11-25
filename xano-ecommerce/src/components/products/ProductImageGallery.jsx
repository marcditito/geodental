import React, { useState } from 'react';

const ProductImageGallery = ({ images }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Procesar imágenes para obtener URLs
  const getImageUrl = (img) => {
    if (!img) return 'https://via.placeholder.com/600x400?text=Sin+Imagen';
    
    if (img.url) return img.url;
    if (img.path) {
      return img.path.startsWith('http') 
        ? img.path 
        : `https://x8ki-letl-twmt.n7.xano.io${img.path}`;
    }
    
    if (typeof img === 'string') {
      return img.startsWith('http') 
        ? img 
        : `https://x8ki-letl-twmt.n7.xano.io${img}`;
    }
    
    return 'https://via.placeholder.com/600x400?text=Sin+Imagen';
  };

  const imageArray = Array.isArray(images) ? images : (images ? [images] : []);
  
  if (imageArray.length === 0) {
    return (
      <div className="text-center bg-light rounded p-5">
        <i className="bi bi-image display-1 text-muted"></i>
        <p className="text-muted mt-3">Sin imágenes disponibles</p>
      </div>
    );
  }

  const currentImage = getImageUrl(imageArray[selectedIndex]);

  return (
    <div className="product-image-gallery">
      {/* Imagen principal */}
      <div className="main-image mb-3">
        <img 
          src={currentImage}
          alt={`Imagen ${selectedIndex + 1}`}
          className="img-fluid rounded border"
          style={{ 
            width: '100%', 
            height: '400px', 
            objectFit: 'contain',
            backgroundColor: '#f8f9fa'
          }}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/600x400?text=Error+Cargando+Imagen';
          }}
        />
        
        {/* Indicador de imagen actual */}
        {imageArray.length > 1 && (
          <div className="text-center mt-2">
            <span className="badge bg-dark">
              {selectedIndex + 1} / {imageArray.length}
            </span>
          </div>
        )}
      </div>

      {/* Miniaturas (si hay más de una imagen) */}
      {imageArray.length > 1 && (
        <div className="thumbnails">
          <div className="row g-2">
            {imageArray.map((img, index) => (
              <div key={index} className="col-3">
                <div 
                  className={`thumbnail-wrapper ${index === selectedIndex ? 'active' : ''}`}
                  onClick={() => setSelectedIndex(index)}
                  style={{ cursor: 'pointer' }}
                >
                  <img 
                    src={getImageUrl(img)}
                    alt={`Miniatura ${index + 1}`}
                    className={`img-thumbnail ${index === selectedIndex ? 'border-primary border-3' : ''}`}
                    style={{ 
                      width: '100%', 
                      height: '80px', 
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/100?text=?';
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navegación con flechas (si hay más de una imagen) */}
      {imageArray.length > 1 && (
        <div className="d-flex justify-content-between mt-3">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => setSelectedIndex((prev) => prev === 0 ? imageArray.length - 1 : prev - 1)}
          >
            <i className="bi bi-chevron-left"></i> Anterior
          </button>
          <button 
            className="btn btn-outline-secondary"
            onClick={() => setSelectedIndex((prev) => prev === imageArray.length - 1 ? 0 : prev + 1)}
          >
            Siguiente <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductImageGallery;
