import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/api';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const Productos = () => {
    const { isAdmin } = useAuth();
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        categoria: '',
        precio: '',
        stock: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadProductos();
    }, []);

    const loadProductos = async () => {
        try {
            const response = await productService.getAll();
            setProductos(response.data.data || response.data || []);
        } catch (error) {
            console.error('Error cargando productos:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            loadProductos();
            return;
        }
        try {
            const response = await productService.search(searchTerm);
            setProductos(response.data.data || response.data || []);
        } catch (error) {
            console.error('Error buscando:', error);
        }
    };

    const openModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                nombre: product.nombre,
                descripcion: product.descripcion || '',
                categoria: product.categoria,
                precio: product.precio,
                stock: product.stock
            });
        } else {
            setEditingProduct(null);
            setFormData({ nombre: '', descripcion: '', categoria: '', precio: '', stock: '' });
        }
        setError('');
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const data = {
                ...formData,
                precio: parseFloat(formData.precio),
                stock: parseInt(formData.stock)
            };

            if (editingProduct) {
                await productService.update(editingProduct.id, data);
                setSuccess('Producto actualizado correctamente');
            } else {
                await productService.create(data);
                setSuccess('Producto creado correctamente');
            }
            setModalOpen(false);
            loadProductos();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Error al guardar producto');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de eliminar este producto?')) {
            try {
                await productService.delete(id);
                setSuccess('Producto eliminado correctamente');
                loadProductos();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError(err.response?.data?.error || 'Error al eliminar');
            }
        }
    };

    const filteredProductos = productos.filter(p =>
        p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <Layout><div className="loading">Cargando...</div></Layout>;
    }

    return (
        <Layout>
            <div className="page-header">
                <h1>Catálogo de Productos</h1>
                {isAdmin() && (
                    <button className="btn btn-primary" onClick={() => openModal()}>
                        + Nuevo Producto
                    </button>
                )}
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="search-box">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Buscar por nombre o categoría..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button className="btn btn-primary" onClick={handleSearch}>
                        Buscar
                    </button>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                {isAdmin() && <th>Acciones</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProductos.slice(0, 50).map(producto => (
                                <tr key={producto.id}>
                                    <td>{producto.id}</td>
                                    <td>{producto.nombre}</td>
                                    <td>{producto.categoria}</td>
                                    <td>${parseFloat(producto.precio).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                                    <td>{producto.stock}</td>
                                    {isAdmin() && (
                                        <td className="table-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => openModal(producto)}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDelete(producto.id)}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProductos.length > 50 && (
                        <p style={{ textAlign: 'center', padding: '10px', color: '#666' }}>
                            Mostrando 50 de {filteredProductos.length} productos. Use el buscador para filtrar.
                        </p>
                    )}
                </div>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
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
                        <label>Descripción</label>
                        <textarea
                            className="form-control"
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            rows="3"
                        />
                    </div>
                    <div className="form-group">
                        <label>Categoría</label>
                        <input
                            type="text"
                            className="form-control"
                            value={formData.categoria}
                            onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                            required
                        />
                    </div>
                    <div className="grid-2">
                        <div className="form-group">
                            <label>Precio</label>
                            <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                value={formData.precio}
                                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Stock</label>
                            <input
                                type="number"
                                className="form-control"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button type="submit" className="btn btn-primary">
                            {editingProduct ? 'Actualizar' : 'Crear'}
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

export default Productos;
