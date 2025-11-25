import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-dark text-white mt-auto py-4">
      <div className="container">
        <div className="row">
          <div className="col-md-4">
            <h5>
              <i className="bi bi-shop me-2"></i>
              E-Commerce Xano
            </h5>
            <p className="text-white-50">
              Tu tienda online desarrollada con React y Xano
            </p>
          </div>
          <div className="col-md-4">
            <h5>Enlaces Rápidos</h5>
            <ul className="list-unstyled">
              <li>
                <a href="/products" className="text-white-50 text-decoration-none">
                  <i className="bi bi-chevron-right me-1"></i>
                  Productos
                </a>
              </li>
              <li>
                <a href="/about" className="text-white-50 text-decoration-none">
                  <i className="bi bi-chevron-right me-1"></i>
                  Acerca de
                </a>
              </li>
              <li>
                <a href="/contact" className="text-white-50 text-decoration-none">
                  <i className="bi bi-chevron-right me-1"></i>
                  Contacto
                </a>
              </li>
            </ul>
          </div>
          <div className="col-md-4">
            <h5>Contacto</h5>
            <p className="text-white-50">
              <i className="bi bi-envelope me-2"></i>
              info@ecommerce.com<br />
              <i className="bi bi-telephone me-2"></i>
              +56 9 1234 5678<br />
              <i className="bi bi-geo-alt me-2"></i>
              Santiago, Chile
            </p>
          </div>
        </div>
        <hr className="bg-white" />
        <div className="text-center">
          <p className="mb-0 text-white-50">
            &copy; 2024 E-Commerce Xano. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;