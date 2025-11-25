import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiService from '../../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    shipping_address: ''
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        shipping_address: user.shipping_address || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const updatedUser = await apiService.updateUserProfile(profileData);
      updateUser(updatedUser);
      setMessage({ type: 'success', text: 'Perfil actualizado correctamente' });
      setEditing(false);
    } catch (error) {
      setMessage({ type: 'danger', text: 'Error al actualizar el perfil' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow">
      <div className="card-header bg-primary text-white">
        <h3 className="mb-0">
          <i className="bi bi-person-circle me-2"></i>
          Mi Perfil
        </h3>
      </div>
      <div className="card-body">
        {message.text && (
          <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
            {message.text}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setMessage({ type: '', text: '' })}
            ></button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                name="first_name"
                value={profileData.first_name}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Apellido</label>
              <input
                type="text"
                className="form-control"
                name="last_name"
                value={profileData.last_name}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={profileData.email}
              disabled
            />
            <small className="text-muted">El email no se puede modificar</small>
          </div>

          <div className="mb-3">
            <label className="form-label">Teléfono</label>
            <input
              type="text"
              className="form-control"
              name="phone"
              value={profileData.phone}
              onChange={handleChange}
              disabled={!editing}
              placeholder="+56 9 1234 5678"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Dirección de Envío</label>
            <textarea
              className="form-control"
              name="shipping_address"
              rows="3"
              value={profileData.shipping_address}
              onChange={handleChange}
              disabled={!editing}
              placeholder="Calle, número, comuna, ciudad"
            />
          </div>

          <div className="d-flex gap-2">
            {editing ? (
              <>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  <i className="bi bi-check-lg me-2"></i>
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditing(false);
                    setMessage({ type: '', text: '' });
                  }}
                >
                  <i className="bi bi-x-lg me-2"></i>
                  Cancelar
                </button>
              </>
            ) : (
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={() => setEditing(true)}
              >
                <i className="bi bi-pencil me-2"></i>
                Editar Perfil
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;