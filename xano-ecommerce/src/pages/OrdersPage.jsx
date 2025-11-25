import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await apiService.getOrders(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pendiente: 'bg-warning text-dark',
      enviado: 'bg-success',
      rechazado: 'bg-danger'
    };
    return badges[status] || 'bg-secondary';
  };

  return (
    <div className="container py-4">
      <h1 className="mb-4">
        <i className="bi bi-clock-history me-2"></i>
        Mis Pedidos
      </h1>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          No tienes pedidos aún
        </div>
      ) : (
        <div className="row g-4">
          {orders.map(order => (
            <div key={order.id} className="col-md-6">
              <div className="card shadow-sm">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <span>Pedido #{order.id}</span>
                  <span className={`badge ${getStatusBadge(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="card-body">
                  <p className="mb-2">
                    <strong>Fecha:</strong> {new Date(order.created_at).toLocaleDateString('es-CL')}
                  </p>
                  <p className="mb-2">
                    <strong>Total:</strong> ${order.total?.toLocaleString('es-CL')}
                  </p>
                  <p className="mb-0">
                    <strong>Dirección:</strong> {order.shipping_address}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;