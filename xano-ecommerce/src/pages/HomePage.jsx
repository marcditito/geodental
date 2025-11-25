import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="row align-items-center mb-5">
        <div className="col-lg-6">
          <h1 className="display-4 fw-bold mb-3">
            Bienvenido a GEA dental 
          </h1>
          <p className="lead mb-4">
            Descubre los mejores productos al mejor precio. 
            Compra de forma segura y recibe en la puerta de tu casa.
          </p>
          <div className="d-flex gap-3">
            <Link to="/products" className="btn btn-primary btn-lg">
              <i className="bi bi-grid me-2"></i>
              Ver Productos
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-outline-primary btn-lg">
                <i className="bi bi-person-plus me-2"></i>
                Crear Cuenta
              </Link>
            )}
          </div>
        </div>
        <div className="col-lg-6 text-center">
          <i className="bi bi-shop display-1 text-primary"></i>
        </div>
      </div>

      {/* Features Section */}
      <div className="row text-center mb-5">
        <h2 className="mb-5">¿Por qué elegirnos?</h2>
        <div className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <i className="bi bi-truck display-4 text-primary mb-3"></i>
              <h4>Envío Rápido</h4>
              <p className="text-muted">
                Recibe tus productos en 24-48 horas
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <i className="bi bi-shield-check display-4 text-primary mb-3"></i>
              <h4>Pago Seguro</h4>
              <p className="text-muted">
                Transacciones 100% seguras y protegidas
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <i className="bi bi-headset display-4 text-primary mb-3"></i>
              <h4>Soporte 24/7</h4>
              <p className="text-muted">
                Estamos aquí para ayudarte cuando lo necesites
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      {isAuthenticated ? (
        <div className="text-center bg-light rounded p-5">
          <h3 className="mb-3">¡Hola {user?.first_name || user?.email}!</h3>
          <p className="lead mb-4">
            Explora nuestro catálogo y encuentra lo que necesitas
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            <i className="bi bi-cart me-2"></i>
            Comenzar a Comprar
          </Link>
        </div>
      ) : (
        <div className="text-center bg-light rounded p-5">
          <h3 className="mb-3">¡Únete a nuestra comunidad!</h3>
          <p className="lead mb-4">
            Crea una cuenta gratuita y accede a ofertas exclusivas
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            <i className="bi bi-person-plus me-2"></i>
            Registrarse Gratis
          </Link>
        </div>
      )}
    </div>
  );
};

export default HomePage;