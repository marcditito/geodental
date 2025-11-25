import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import apiService from '../../services/api';

const AdminOrdersPage = () => {
  const { isAdmin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('todos');
  const [alert, setAlert] = useState(null);

  if (!isAdmin) return <Navigate to="/" />;

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await apiService.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
      setAlert({ type: 'danger', message: 'Error al cargar órdenes' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      // Si se acepta la orden, descontar stock
      if (newStatus === 'enviado') {
        const order = orders.find(o => o.id === orderId);
        
        if (order && order.items) {
          // Descontar stock de cada producto
          for (const item of order.items) {
            try {
              const product = await apiService.getProduct(item.product_id);
              const newStock = Math.max(0, (product.stock || 0) - (item.quantity || 0));
              await apiService.updateProduct(item.product_id, { 
                stock: newStock 
              });
            } catch (error) {
              console.error(`Error updating stock for product ${item.product_id}:`, error);
            }
          }
        }
      }
      
      // Actualizar estado de la orden
      await apiService.updateOrderStatus(orderId, newStatus);
      setAlert({ type: 'success', message: `Orden marcada como ${newStatus}` });
      loadOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      setAlert({ type: 'danger', message: 'Error al actualizar orden' });
    }
  };

  const filteredOrders = filter === 'todos' 
    ? orders 
    : orders.filter(o => o.status === filter);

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
        <i className="bi bi-receipt me-2"></i>
        Gestión de Pedidos
      </h1>

      {alert && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`}>
          {alert.message}
          <button className="btn-close" onClick={() => setAlert(null)}></button>
        </div>
      )}

      <div className="card mb-4">
        <div className="card-body">
          <div className="btn-group" role="group">
            <button 
              className={`btn ${filter === 'todos' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilter('todos')}
            >
              Todos ({orders.length})
            </button>
            <button 
              className={`btn ${filter === 'pendiente' ? 'btn-warning' : 'btn-outline-warning'}`}
              onClick={() => setFilter('pendiente')}
            >
              Pendientes ({orders.filter(o => o.status === 'pendiente').length})
            </button>
            <button 
              className={`btn ${filter === 'enviado' ? 'btn-success' : 'btn-outline-success'}`}
              onClick={() => setFilter('enviado')}
            >
              Enviados ({orders.filter(o => o.status === 'enviado').length})
            </button>
            <button 
              className={`btn ${filter === 'rechazado' ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setFilter('rechazado')}
            >
              Rechazados ({orders.filter(o => o.status === 'rechazado').length})
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="alert alert-info">
          No hay pedidos con el filtro seleccionado
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.user_id}</td>
                  <td>{new Date(order.created_at).toLocaleDateString('es-CL')}</td>
                  <td>${order.total?.toLocaleString('es-CL')}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {order.status === 'pendiente' && (
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-success"
                          onClick={() => handleUpdateStatus(order.id, 'enviado')}
                        >
                          <i className="bi bi-check-lg"></i> Aceptar
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleUpdateStatus(order.id, 'rechazado')}
                        >
                          <i className="bi bi-x-lg"></i> Rechazar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;