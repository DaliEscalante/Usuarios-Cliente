import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { saleService, productService, userService } from '../services/api';
import Layout from '../components/Layout';

const Dashboard = () => {
    const { user, isAdmin } = useAuth();
    const [stats, setStats] = useState({
        totalVentas: 0,
        montoTotal: 0,
        totalProductos: 0,
        totalUsuarios: 0
    });
    const [recentSales, setRecentSales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            const [ventasRes, productosRes] = await Promise.all([
                isAdmin() ? saleService.getSummary() : saleService.getMySales(),
                productService.getAll()
            ]);

            if (isAdmin()) {
                const usuariosRes = await userService.getAll();
                setStats({
                    totalVentas: ventasRes.data.data.totalVentas || 0,
                    montoTotal: ventasRes.data.data.montoTotal || 0,
                    totalProductos: productosRes.data.data?.length || 0,
                    totalUsuarios: usuariosRes.data.data?.length || 0
                });
            } else {
                const ventas = ventasRes.data.data || [];
                const total = ventas.reduce((sum, v) => sum + (v.total || 0), 0);
                setStats({
                    totalVentas: ventas.length,
                    montoTotal: total,
                    totalProductos: productosRes.data.data?.length || 0,
                    totalUsuarios: 0
                });
                setRecentSales(ventas.slice(0, 5));
            }

            if (isAdmin()) {
                const allSales = await saleService.getAll();
                setRecentSales((allSales.data.data || []).slice(0, 5));
            }
        } catch (error) {
            console.error('Error cargando dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="loading">Cargando...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Bienvenido, {user?.nombre}</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card primary">
                    <h4>Total Ventas</h4>
                    <div className="value">{stats.totalVentas}</div>
                </div>
                <div className="stat-card success">
                    <h4>Monto Total</h4>
                    <div className="value">${stats.montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                </div>
                <div className="stat-card warning">
                    <h4>Productos</h4>
                    <div className="value">{stats.totalProductos}</div>
                </div>
                {isAdmin() && (
                    <div className="stat-card danger">
                        <h4>Usuarios</h4>
                        <div className="value">{stats.totalUsuarios}</div>
                    </div>
                )}
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Ventas Recientes</h3>
                </div>
                <div className="table-container">
                    {recentSales.length > 0 ? (
                        <table>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    {isAdmin() && <th>Vendedor</th>}
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentSales.map(venta => (
                                    <tr key={venta.id}>
                                        <td>{new Date(venta.fecha).toLocaleDateString('es-MX')}</td>
                                        <td>{venta.cliente || 'N/A'}</td>
                                        {isAdmin() && <td>{venta.vendedorNombre || 'N/A'}</td>}
                                        <td>${(venta.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-state">
                            <p>No hay ventas registradas</p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
