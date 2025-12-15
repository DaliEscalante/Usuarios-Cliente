import React, { useState, useEffect } from 'react';
import { userService } from '../services/api';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const Usuarios = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        rol: 'vendedor'
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadUsuarios();
    }, []);

    const loadUsuarios = async () => {
        try {
            const response = await userService.getAll();
            setUsuarios(response.data.data || []);
        } catch (error) {
            console.error('Error cargando usuarios:', error);
        } finally {
            setLoading(false);
        }
    };

    const openModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                nombre: user.nombre,
                email: user.email,
                password: '',
                rol: user.rol
            });
        } else {
            setEditingUser(null);
            setFormData({ nombre: '', email: '', password: '', rol: 'vendedor' });
        }
        setError('');
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (editingUser) {
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;
                await userService.update(editingUser.id, updateData);
                setSuccess('Usuario actualizado correctamente');
            } else {
                await userService.create(formData);
                setSuccess('Usuario creado correctamente');
            }
            setModalOpen(false);
            loadUsuarios();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Error al guardar usuario');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de eliminar este usuario?')) {
            try {
                await userService.delete(id);
                setSuccess('Usuario eliminado correctamente');
                loadUsuarios();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError(err.response?.data?.error || 'Error al eliminar');
            }
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await userService.toggleStatus(id);
            loadUsuarios();
        } catch (err) {
            console.error('Error al cambiar estado:', err);
        }
    };

    if (loading) {
        return <Layout><div className="loading">Cargando...</div></Layout>;
    }

    return (
        <Layout>
            <div className="page-header">
                <h1>Gestión de Usuarios</h1>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    + Nuevo Usuario
                </button>
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map(user => (
                                <tr key={user.id}>
                                    <td>{user.nombre}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={`badge badge-${user.rol}`}>
                                            {user.rol}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${user.activo ? 'badge-active' : 'badge-inactive'}`}>
                                            {user.activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="table-actions">
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => openModal(user)}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            className="btn btn-sm btn-warning"
                                            onClick={() => handleToggleStatus(user.id)}
                                        >
                                            {user.activo ? 'Desactivar' : 'Activar'}
                                        </button>
                                        <button
                                            className="btn btn-sm btn-danger"
                                            onClick={() => handleDelete(user.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
            >
                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <div className="form-group">
                        <label>Nombre</label>
                        <input
                            type="text"
                            className="form-control"
                            value={formData.nombre}
                            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Contraseña {editingUser && '(dejar vacío para mantener)'}</label>
                        <input
                            type="password"
                            className="form-control"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required={!editingUser}
                        />
                    </div>
                    <div className="form-group">
                        <label>Rol</label>
                        <select
                            className="form-control"
                            value={formData.rol}
                            onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                        >
                            <option value="vendedor">Vendedor</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button type="submit" className="btn btn-primary">
                            {editingUser ? 'Actualizar' : 'Crear'}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </Modal>
        </Layout>
    );
};

export default Usuarios;
