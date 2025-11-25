import React, { useState } from 'react';

const ProductSearch = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    // Búsqueda en tiempo real
    if (value === '') {
      onSearch('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <div className="row g-2">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por nombre, marca o categoría..."
              value={searchTerm}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="col-md-4">
          <button type="submit" className="btn btn-primary w-100">
            Buscar Productos
          </button>
        </div>
      </div>
    </form>
  );
};

export default ProductSearch;