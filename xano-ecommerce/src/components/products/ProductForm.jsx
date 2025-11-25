import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';

const ProductForm = ({ product, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    brand: '',
    category: ''
  });
  
  // CAMBIO: Soporte para múltiples imágenes
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        stock: product.stock || '',
        brand: product.brand || '',
        category: product.category || ''
      });
      
      // CAMBIO: Obtener TODAS las imágenes existentes
      const images = getProductImages(product);
      setExistingImages(images);
      setImagePreviews(images.map(img => img.url || img.path));
    } else {
      // Limpiar formulario
      setFormData({
        name: '',
        description: '',
        price: '',
        stock: '',
        brand: '',
        category: ''
      });
      setImageFiles([]);
      setImagePreviews([]);
      setExistingImages([]);
    }
  }, [product]);

  // CAMBIO: Nueva función para obtener TODAS las imágenes del producto
  const getProductImages = (product) => {
    if (!product || !product.image) return [];
    
    const images = [];
    
    if (Array.isArray(product.image)) {
      product.image.forEach(img => {
        if (img?.url) {
          images.push({ url: img.url, path: img.path });
        } else if (img?.path) {
          const fullPath = img.path.startsWith('http') 
            ? img.path 
            : `https://x8ki-letl-twmt.n7.xano.io${img.path}`;
          images.push({ url: fullPath, path: img.path });
        }
      });
    } else if (typeof product.image === 'string' && product.image.startsWith('http')) {
      images.push({ url: product.image, path: product.image });
    }
    
    return images;
  };

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // CAMBIO: Manejar múltiples archivos
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Validar que no se excedan 5 imágenes en total
    const totalImages = existingImages.length + imageFiles.length + files.length;
    if (totalImages > 5) {
      showAlert('warning', 'Máximo 5 imágenes por producto');
      return;
    }
    
    const validFiles = [];
    const newPreviews = [];
    
    files.forEach(file => {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        showAlert('danger', `${file.name} no es una imagen válida`);
        return;
      }
      
      // Validar tamaño (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showAlert('danger', `${file.name} supera los 5MB`);
        return;
      }
      
      validFiles.push(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        if (newPreviews.length === validFiles.length) {
          setImagePreviews([...imagePreviews, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
    
    setImageFiles([...imageFiles, ...validFiles]);
  };
  
  // Nueva función para eliminar una imagen de la preview
  const handleRemoveImage = (index) => {
    // Si el índice es menor que las imágenes existentes, eliminar de existingImages
    if (index < existingImages.length) {
      const newExisting = [...existingImages];
      newExisting.splice(index, 1);
      setExistingImages(newExisting);
    } else {
      // Si no, eliminar de los archivos nuevos
      const fileIndex = index - existingImages.length;
      const newFiles = [...imageFiles];
      newFiles.splice(fileIndex, 1);
      setImageFiles(newFiles);
    }
    
    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);
  };

  // CAMBIO: Subir múltiples imágenes
  const uploadImages = async () => {
    if (imageFiles.length === 0) return [];
    
    setUploadingImage(true);
    const uploadedImages = [];
    
    try {
      for (const file of imageFiles) {
        const formData = new FormData();
        formData.append('content', file);
        
        try {
          const response = await apiService.uploadImage(formData);
          uploadedImages.push(response);
        } catch (error) {
          console.error('Error uploading image:', file.name, error);
          showAlert('danger', `Error al subir ${file.name}`);
        }
      }
      
      if (uploadedImages.length > 0) {
        showAlert('success', `${uploadedImages.length} imagen(es) subida(s) correctamente`);
      }
      
      return uploadedImages;
    } catch (error) {
      showAlert('danger', 'Error al subir las imágenes');
      console.error('Error uploading images:', error);
      return [];
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar que los campos obligatorios estén completos
    if (!formData.name || !formData.name.trim()) {
      showAlert('danger', 'El nombre del producto es obligatorio');
      return;
    }
    
    if (!formData.description || !formData.description.trim()) {
      showAlert('danger', 'La descripción del producto es obligatoria');
      return;
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      showAlert('danger', 'El precio debe ser mayor a 0');
      return;
    }
    
    if (!formData.stock || parseInt(formData.stock) < 0) {
      showAlert('danger', 'El stock debe ser 0 o mayor');
      return;
    }
    
    // CAMBIO: Subir nuevas imágenes
    const newUploadedImages = await uploadImages();
    
    // CAMBIO CRÍTICO: Convertir imágenes existentes a formato correcto
    const existingImagePaths = existingImages.map(img => {
      // Si ya es un objeto con estructura de Xano, retornarlo
      if (img.path && !img.url) {
        return img;
      }
      // Si tiene path, extraer solo el path
      if (img.path) {
        return { path: img.path };
      }
      // Si solo tiene URL, intentar extraer el path
      if (img.url) {
        const path = img.url.replace('https://x8ki-letl-twmt.n7.xano.io', '');
        return { path: path };
      }
      return img;
    });
    
    // Combinar imágenes existentes (solo paths) con las nuevas subidas
    const allImages = [...existingImagePaths, ...newUploadedImages];
    
    const submitData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      brand: formData.brand?.trim() || '',
      category: formData.category?.trim() || '',
      image: allImages.length > 0 ? allImages : null
    };
    
    console.log('Submitting product data:', submitData); // DEBUG
    
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {alert.show && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
          {alert.message}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setAlert({ show: false, type: '', message: '' })}
          ></button>
        </div>
      )}

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Nombre del Producto *</label>
          <input
            type="text"
            className="form-control"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="col-md-6 mb-3">
          <label className="form-label">Marca</label>
          <input
            type="text"
            className="form-control"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label">Descripción *</label>
        <textarea
          className="form-control"
          name="description"
          rows="3"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <div className="row">
        <div className="col-md-4 mb-3">
          <label className="form-label">Precio *</label>
          <input
            type="number"
            className="form-control"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
        </div>
        
        <div className="col-md-4 mb-3">
          <label className="form-label">Stock *</label>
          <input
            type="number"
            className="form-control"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>
        
        <div className="col-md-4 mb-3">
          <label className="form-label">Categoría</label>
          <input
            type="text"
            className="form-control"
            name="category"
            value={formData.category}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* CAMBIO: Sección de múltiples imágenes */}
      <div className="mb-3">
        <label className="form-label">
          Imágenes del Producto 
          <span className="badge bg-secondary ms-2">
            {imagePreviews.length} / 5
          </span>
        </label>
        
        {/* Galería de vistas previas */}
        {imagePreviews.length > 0 && (
          <div className="row g-2 mb-3">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="col-6 col-md-4 col-lg-3">
                <div className="position-relative">
                  <img 
                    src={preview} 
                    alt={`Preview ${index + 1}`} 
                    className="img-thumbnail w-100"
                    style={{ height: '150px', objectFit: 'cover' }}
                  />
                  <button 
                    type="button" 
                    className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
                    onClick={() => handleRemoveImage(index)}
                    title="Eliminar imagen"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                  {index === 0 && (
                    <span className="badge bg-primary position-absolute bottom-0 start-0 m-1">
                      Principal
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Input para agregar más imágenes */}
        {imagePreviews.length < 5 && (
          <>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              disabled={uploadingImage}
            />
            <small className="text-muted d-block mt-1">
              <i className="bi bi-info-circle me-1"></i>
              Puedes seleccionar múltiples imágenes (máx 5 en total). 
              Formatos: JPG, PNG, GIF. Máximo 5MB por imagen.
            </small>
          </>
        )}
        
        {imagePreviews.length >= 5 && (
          <div className="alert alert-info mb-0">
            <i className="bi bi-check-circle me-2"></i>
            Máximo de imágenes alcanzado (5/5)
          </div>
        )}
      </div>

      <div className="d-flex gap-2">
        <button 
          type="submit" 
          className="btn btn-success"
          disabled={uploadingImage}
        >
          <i className="bi bi-check-lg me-2"></i>
          {uploadingImage ? 'Subiendo imagen...' : (product ? 'Actualizar' : 'Crear')} Producto
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          <i className="bi bi-x-lg me-2"></i>
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default ProductForm;