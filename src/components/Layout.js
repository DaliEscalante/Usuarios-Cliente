import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
    const { user, logout, isAdmin } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/', label: 'Dashboard', icon: '📊' },
        { path: '/ventas', label: 'Ventas', icon: '💰' },
        { path: '/productos', label: 'Productos', icon: '📦' },
    ];

    // Opciones solo para admin
    if (isAdmin()) {
        menuItems.push(
            { path: '/usuarios', label: 'Usuarios', icon: '👥' },
            { path: '/reportes', label: 'Reportes', icon: '📄' }
        );
    }

    return (
        <div className="app-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Sistema Ventas</h2>
                </div>
                <nav className="sidebar-nav">
                    {menuItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={location.pathname === item.path ? 'active' : ''}
                        >
                            <span style={{ marginRight: '10px' }}>{item.icon}</span>
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>
                <div className="user-info">
                    <p><strong>{user?.nombre}</strong></p>
                    <p style={{ fontSize: '12px', opacity: 0.8 }}>{user?.rol}</p>
                    <button
                        onClick={handleLogout}
                        className="btn btn-secondary"
                        style={{ marginTop: '10px', width: '100%' }}
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </aside>
            <main className="main-content">
                {children}
            </main>
        </div>
    );
};

export default Layout;
