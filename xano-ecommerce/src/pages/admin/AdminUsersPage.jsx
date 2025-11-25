import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import apiService from '../../services/api';

const AdminUsersPage = () => {
  const { isAdmin, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState(null);

  if (!isAdmin) return <Navigate to="/" />;

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      setAlert({ type: 'danger', message: 'Error al cargar usuarios' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      // Interpretar status como número: 1 = activo, 0 = bloqueado
      const currentStatus = user.status === 1 || user.status === 'activo' ? 'activo' : 'bloqueado';
      const newStatus = currentStatus === 'activo' ? 'bloqueado' : 'activo';
      
      await apiService.updateUserStatus(user.id, newStatus);
      setAlert({ 
        type: 'success', 
        message: `Usuario ${newStatus === 'bloqueado' ? 'bloqueado' : 'desbloqueado'} correctamente` 
      });
      loadUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      setAlert({ type: 'danger', message: 'Error al actualizar usuario' });
    }
  };

  const isCurrentUser = (user) => {
    return user.id === currentUser?.id || user.email === currentUser?.email;
  };

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-4">
      <h1 className="mb-4">
        <i className="bi bi-people me-2"></i>
        Gestión de Usuarios
      </h1>

      {alert && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`}>
          {alert.message}
          <button className="btn-close" onClick={() => setAlert(null)}></button>
        </div>
      )}

      <div className="card mb-4">
        <div className="card-body">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.first_name} {user.last_name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'Admin' ? 'bg-warning text-dark' : 'bg-info'}`}>
                      {user.role || 'cliente'}
                    </span>
                  </td>
                  <td>
                    {isCurrentUser(user) ? (
                      <span className="badge bg-primary">
                        <i className="bi bi-person-check me-1"></i>
                        Mi usuario
                      </span>
                    ) : (
                      <span className={`badge ${user.status === 'bloqueado' ? 'bg-danger' : 'bg-success'}`}>
                        {user.status || 'activo'}
                      </span>
                    )}
                  </td>
                  <td>
                    {isCurrentUser(user) ? (
                      <span className="text-muted small">
                        <i className="bi bi-info-circle me-1"></i>
                        No puedes bloquearte a ti mismo
                      </span>
                    ) : (
                      <button
                        className={`btn btn-sm ${user.status === 'bloqueado' ? 'btn-success' : 'btn-danger'}`}
                        onClick={() => handleToggleStatus(user)}
                        disabled={user.role === 'Admin'}
                      >
                        <i className={`bi ${user.status === 'bloqueado' ? 'bi-unlock' : 'bi-lock'}`}></i>
                        {user.status === 'bloqueado' ? ' Desbloquear' : ' Bloquear'}
                      </button>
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

export default AdminUsersPage;