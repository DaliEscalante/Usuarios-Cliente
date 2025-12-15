import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { saleService, productService, userService } from '../services/api';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const Ventas = () => {
    const { user, isAdmin } = useAuth();
    const [ventas, setVentas] = useState([]);
    const [productos, setProductos] = useState([]);
    const [vendedores, setVendedores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        cliente: '',
        productos: [],
        metodoPago: 'efectivo',
        vendedorId: ''
    });
    const [selectedProduct, setSelectedProduct] = useState('');
    const [cantidad, setCantidad] = useState(1);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [ventasRes, productosRes] = await Promise.all([
                isAdmin() ? saleService.getAll() : saleService.getMySales(),
                productService.getAll()
            ]);

            setVentas(ventasRes.data.data || []);
            setProductos(productosRes.data.data || []);

            if (isAdmin()) {
                const vendedoresRes = await userService.getVendedores();
                setVendedores(vendedoresRes.data.data || []);
            }
        } catch (error) {
            console.error('Error cargando datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const openModal = () => {
        setFormData({
            cliente: '',
            productos: [],
            metodoPago: 'efectivo',
            vendedorId: isAdmin() ? '' : user.id
        });
        setSelectedProduct('');
        setCantidad(1);
        setError('');
        setModalOpen(true);
    };

    const addProduct = () => {
        if (!selectedProduct) return;

        const producto = productos.find(p => p.id.toString() === selectedProduct);
        if (!producto) return;

        const existing = formData.productos.find(p => p.id === producto.id);
        if (existing) {
            setFormData({
                ...formData,
                productos: formData.productos.map(p =>
                    p.id === producto.id
                        ? { ...p, cantidad: p.cantidad + parseInt(cantidad) }
                        : p
                )
            });
        } else {
            setFormData({
                ...formData,
                productos: [...formData.productos, {
                    id: producto.id,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    cantidad: parseInt(cantidad)
                }]
            });
        }

        setSelectedProduct('');
        setCantidad(1);
    };

    const removeProduct = (id) => {
        setFormData({
            ...formData,
            productos: formData.productos.filter(p => p.id !== id)
        });
    };

    const getTotal = () => {
        return formData.productos.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.productos.length === 0) {
            setError('Debe agregar al menos un producto');
            return;
        }

        try {
            const vendedor = isAdmin()
                ? vendedores.find(v => v.id === formData.vendedorId)
                : user;

            await saleService.create({
                ...formData,
                vendedorId: vendedor?.id || user.id,
                vendedorNombre: vendedor?.nombre || user.nombre
            });

            setSuccess('Venta registrada correctamente');
            setModalOpen(false);
            loadData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrar venta');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de eliminar esta venta?')) {
            try {
                await saleService.delete(id);
                setSuccess('Venta eliminada correctamente');
                loadData();
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                setError(err.response?.data?.error || 'Error al eliminar');
            }
        }
    };

    if (loading) {
        return <Layout><div className="loading">Cargando...</div></Layout>;
    }

    return (
        <Layout>
            <div className="page-header">
                <h1>Gestión de Ventas</h1>
                <button className="btn btn-primary" onClick={openModal}>
                    + Nueva Venta
                </button>
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-container">
                    {ventas.length > 0 ? (
                        <table>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    {isAdmin() && <th>Vendedor</th>}
                                    <th>Productos</th>
                                    <th>Total</th>
                                    <th>Pago</th>
                                    {isAdmin() && <th>Acciones</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {ventas.map(venta => (
                                    <tr key={venta.id}>
                                        <td>{new Date(venta.fecha).toLocaleDateString('es-MX')}</td>
                                        <td>{venta.cliente || 'N/A'}</td>
                                        {isAdmin() && <td>{venta.vendedorNombre}</td>}
                                        <td>{venta.productos?.length || 0} items</td>
                                        <td>${(venta.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                                        <td>{venta.metodoPago}</td>
                                        {isAdmin() && (
                                            <td className="table-actions">
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDelete(venta.id)}
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state">
                            <p>No hay ventas registradas</p>
                            <button className="btn btn-primary" onClick={openModal}>
                                Registrar Primera Venta
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Nueva Venta"
            >
                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-danger">{error}</div>}

                    <div className="form-group">
                        <label>Cliente</label>
                        <input
                            type="text"
                            className="form-control"
                            value={formData.cliente}
                            onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                            placeholder="Nombre del cliente"
                            required
                        />
                    </div>

                    {isAdmin() && (
                        <div className="form-group">
                            <label>Vendedor</label>
                            <select
                                className="form-control"
                                value={formData.vendedorId}
                                onChange={(e) => setFormData({ ...formData, vendedorId: e.target.value })}
                                required
                            >
                                <option value="">Seleccionar vendedor</option>
                                {vendedores.map(v => (
                                    <option key={v.id} value={v.id}>{v.nombre}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Agregar Producto</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <select
                                className="form-control"
                                value={selectedProduct}
                                onChange={(e) => setSelectedProduct(e.target.value)}
                                style={{ flex: 2 }}
                            >
                                <option value="">Seleccionar producto</option>
                                {productos.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombre} - ${p.precio}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                className="form-control"
                                value={cantidad}
                                onChange={(e) => setCantidad(e.target.value)}
                                min="1"
                                style={{ flex: 1 }}
                            />
                            <button type="button" className="btn btn-success" onClick={addProduct}>
                                +
                            </button>
                        </div>
                    </div>

                    {formData.productos.length > 0 && (
                        <div className="form-group">
                            <label>Productos en la venta:</label>
                            <table style={{ width: '100%', marginTop: '10px' }}>
                                <thead>
                                    <tr>
                                        <th>Producto</th>
                                        <th>Cant.</th>
                                        <th>Precio</th>
                                        <th>Subtotal</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formData.productos.map(p => (
                                        <tr key={p.id}>
                                            <td>{p.nombre}</td>
                                            <td>{p.cantidad}</td>
                                            <td>${p.precio}</td>
                                            <td>${(p.precio * p.cantidad).toFixed(2)}</td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => removeProduct(p.id)}
                                                >
                                                    X
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div style={{ textAlign: 'right', marginTop: '10px', fontWeight: 'bold' }}>
                                Total: ${getTotal().toFixed(2)}
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Método de Pago</label>
                        <select
                            className="form-control"
                            value={formData.metodoPago}
                            onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value })}
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="tarjeta">Tarjeta</option>
                            <option value="transferencia">Transferencia</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button type="submit" className="btn btn-primary">
                            Registrar Venta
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

export default Ventas;
