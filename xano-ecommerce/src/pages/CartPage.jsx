import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../services/api';

const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = useCallback((type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  }, []);

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      
      // Obtener items del carrito directamente
      const data = await apiService.getCartItems();
      console.log('Cart items loaded:', data); // DEBUG
      
      setCartItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading cart:', err);
      if (err.message?.includes('rate limit')) {
        showAlert('warning', 'Demasiadas solicitudes. Espera unos segundos.');
      } else {
        showAlert('danger', 'Error al cargar el carrito');
      }
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    let mounted = true;
    if (mounted) {
      loadCart();
    }
    return () => { mounted = false; };
  }, [loadCart]);

  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 1) {
      showAlert('warning', 'La cantidad mínima es 1');
      return;
    }
    
    // Validar que no supere el stock disponible
    if (newQty > item.product.stock) {
      showAlert('warning', `Stock máximo disponible: ${item.product.stock} unidades`);
      return;
    }
    
    try {
      await apiService.updateCartItem(item.id, newQty);
      showAlert('success', 'Cantidad actualizada');
      await loadCart();
    } catch (err) {
      console.error('Error updating cart item:', err);
      showAlert('danger', 'Error al actualizar cantidad');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await apiService.removeFromCart(itemId);
      showAlert('success', 'Producto eliminado del carrito');
      await loadCart();
    } catch (err) {
      console.error('Error removing item:', err);
      showAlert('danger', 'Error al eliminar el producto');
    }
  };

  const handleCheckout = async () => {
    if (!cartItems || cartItems.length === 0) return;
    setProcessing(true);
    
    try {
      const currentUser = apiService.getCurrentUser();
      
      // 1. Crear orden en Xano
      const orderData = {
        user_id: currentUser.id,
        total: subtotal,
        status: 'pendiente',
        shipping_address: currentUser.shipping_address || 'Dirección por defecto',
        items: cartItems.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        }))
      };
      
      await apiService.createOrder(orderData);

      // 2. Limpiar carrito
      await Promise.all(
        cartItems.map(item => apiService.removeFromCart(item.id))
      );
      
      setCartItems([]);
      
      // 3. Mostrar modal de éxito
      const modalEl = document.getElementById('checkoutSuccessModal');
      if (modalEl) new window.bootstrap.Modal(modalEl).show();

    } catch (err) {
      console.error('Checkout error:', err);
      showAlert('danger', 'Error al procesar el pago');
      
      const modalEl = document.getElementById('checkoutErrorModal');
      if (modalEl) new window.bootstrap.Modal(modalEl).show();
    } finally {
      setProcessing(false);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    const qty = item.quantity || 0;
    return sum + (price * qty);
  }, 0);

  const getImageUrl = (product) => {
    if (!product?.image) return 'https://via.placeholder.com/80';
    if (Array.isArray(product.image) && product.image[0]?.url) return product.image[0].url;
    if (Array.isArray(product.image) && product.image[0]?.path) {
      const path = product.image[0].path;
      return path.startsWith('http') ? path : `https://x8ki-letl-twmt.n7.xano.io${path}`;
    }
    if (typeof product.image === 'string' && product.image.startsWith('http')) return product.image;
    return 'https://via.placeholder.com/80';
  };

  return (
    <div className="container py-4">
      <h1 className="mb-4">
        <i className="bi bi-cart me-2"></i>
        Mi Carrito
      </h1>

      {alert && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
          <i className={`bi ${alert.type === 'success' ? 'bi-check-circle' : alert.type === 'danger' ? 'bi-x-circle' : 'bi-exclamation-triangle'} me-2`}></i>
          {alert.message}
          <button type="button" className="btn-close" onClick={() => setAlert(null)}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-3 text-muted">Cargando carrito...</p>
        </div>
      ) : (!cartItems || cartItems.length === 0) ? (
        <div className="text-center py-5">
          <i className="bi bi-cart-x display-1 text-muted mb-3"></i>
          <h3 className="text-muted">Tu carrito está vacío</h3>
          <p className="mb-4">¡Agrega algunos productos para comenzar!</p>
          <Link to="/products" className="btn btn-primary">
            <i className="bi bi-grid me-2"></i>
            Ver Productos
          </Link>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-8">
            <div className="card shadow-sm">
              <div className="card-header bg-light">
                <h5 className="mb-0">
                  <i className="bi bi-bag me-2"></i>
                  Productos ({cartItems.length})
                </h5>
              </div>
              <div className="list-group list-group-flush">
                {cartItems.map(item => {
                  const product = item.product;
                  if (!product) {
                    return (
                      <div key={item.id} className="list-group-item">
                        <div className="alert alert-warning mb-0">
                          <i className="bi bi-exclamation-triangle me-2"></i>
                          Producto no encontrado (ID: {item.product_id})
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={item.id} className="list-group-item">
                      <div className="d-flex align-items-center">
                        <img 
                          src={getImageUrl(product)}
                          alt={product.name}
                          style={{ width: 80, height: 80, objectFit: 'cover' }}
                          className="rounded me-3"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/80'; }}
                        />
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{product.name}</h6>
                          <p className="mb-1 text-muted small">
                            Precio: ${(product.price || 0).toLocaleString('es-CL')}
                          </p>
                          <div className="d-flex align-items-center gap-2">
                            <label className="small text-muted mb-0">Cantidad:</label>
                            <input 
                              type="number"
                              className="form-control form-control-sm"
                              style={{ width: 70 }}
                              value={item.quantity}
                              min="1"
                              max={product.stock}
                              onChange={(e) => {
                                const newQty = parseInt(e.target.value || '1');
                                if (newQty > 0 && newQty <= product.stock) {
                                  handleQuantityChange(item, newQty);
                                }
                              }}
                              onBlur={(e) => {
                                if (!e.target.value || parseInt(e.target.value) < 1) {
                                  handleQuantityChange(item, 1);
                                }
                              }}
                            />
                            <button 
                              className="btn btn-sm btn-outline-danger ms-2" 
                              onClick={() => handleRemove(item.id)}
                              title="Eliminar del carrito"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </div>
                        <div className="text-end ms-3">
                          <strong className="text-primary">
                            ${((product.price || 0) * (item.quantity || 0)).toLocaleString('es-CL')}
                          </strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-lg-4 mt-4 mt-lg-0">
            <div className="card shadow-sm sticky-top" style={{ top: '20px' }}>
              <div className="card-body">
                <h5 className="card-title">
                  <i className="bi bi-receipt me-2"></i>
                  Resumen del Pedido
                </h5>
                <hr />
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal:</span>
                  <strong>${subtotal.toLocaleString('es-CL')}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Envío:</span>
                  <strong>Gratis</strong>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-3">
                  <h5 className="mb-0">Total:</h5>
                  <h5 className="mb-0 text-primary">${subtotal.toLocaleString('es-CL')}</h5>
                </div>
                <button 
                  className="btn btn-success w-100 btn-lg" 
                  onClick={handleCheckout} 
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-credit-card me-2"></i>
                      Pagar Ahora
                    </>
                  )}
                </button>
                <Link to="/products" className="btn btn-outline-secondary w-100 mt-2">
                  <i className="bi bi-arrow-left me-2"></i>
                  Seguir comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modales */}
      <div className="modal fade" id="checkoutSuccessModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center py-5">
              <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
              <h4 className="mt-3">¡Pedido Creado!</h4>
              <p className="text-muted mb-4">
                Tu pedido está pendiente de aprobación. El stock se descontará cuando el administrador lo acepte.
              </p>
              <Link to="/orders" className="btn btn-primary me-2">
                Ver Mis Pedidos
              </Link>
              <Link to="/products" className="btn btn-outline-secondary" data-bs-dismiss="modal">
                Seguir Comprando
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="modal fade" id="checkoutErrorModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center py-5">
              <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '4rem' }}></i>
              <h4 className="mt-3">Error en el Pago</h4>
              <p className="text-muted mb-4">No se pudo completar la compra.</p>
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                Volver al Carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;