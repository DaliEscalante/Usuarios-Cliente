import React, { useState } from 'react';
import { reportService, downloadFile } from '../services/api';
import Layout from '../components/Layout';

const Reportes = () => {
    const [loading, setLoading] = useState({});
    const [error, setError] = useState('');

    const handleDownload = async (type, format) => {
        const key = `${type}-${format}`;
        setLoading({ ...loading, [key]: true });
        setError('');

        try {
            let response;
            let filename;

            switch (`${type}-${format}`) {
                case 'ventas-pdf':
                    response = await reportService.salesPDF();
                    filename = 'reporte-ventas.pdf';
                    break;
                case 'ventas-excel':
                    response = await reportService.salesExcel();
                    filename = 'reporte-ventas.xlsx';
                    break;
                case 'productos-pdf':
                    response = await reportService.productsPDF();
                    filename = 'catalogo-productos.pdf';
                    break;
                case 'productos-excel':
                    response = await reportService.productsExcel();
                    filename = 'catalogo-productos.xlsx';
                    break;
                case 'usuarios-pdf':
                    response = await reportService.usersPDF();
                    filename = 'reporte-usuarios.pdf';
                    break;
                default:
                    throw new Error('Tipo de reporte no válido');
            }

            downloadFile(response.data, filename);
        } catch (err) {
            setError('Error al generar el reporte. Intente de nuevo.');
            console.error('Error:', err);
        } finally {
            setLoading({ ...loading, [key]: false });
        }
    };

    const ReportCard = ({ title, description, type }) => (
        <div className="card">
            <div className="card-header">
                <h3>{title}</h3>
            </div>
            <p style={{ marginBottom: '15px', color: '#666' }}>{description}</p>
            <div style={{ display: 'flex', gap: '10px' }}>
                <button
                    className="btn btn-danger"
                    onClick={() => handleDownload(type, 'pdf')}
                    disabled={loading[`${type}-pdf`]}
                >
                    {loading[`${type}-pdf`] ? 'Generando...' : 'Descargar PDF'}
                </button>
                {type !== 'usuarios' && (
                    <button
                        className="btn btn-success"
                        onClick={() => handleDownload(type, 'excel')}
                        disabled={loading[`${type}-excel`]}
                    >
                        {loading[`${type}-excel`] ? 'Generando...' : 'Descargar Excel'}
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <Layout>
            <div className="page-header">
                <h1>Reportes</h1>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="grid-2">
                <ReportCard
                    title="Reporte de Ventas"
                    description="Genera un reporte detallado de todas las ventas realizadas, incluyendo vendedor, cliente y totales."
                    type="ventas"
                />
                <ReportCard
                    title="Catálogo de Productos"
                    description="Lista completa de todos los productos disponibles con precios y stock."
                    type="productos"
                />
                <ReportCard
                    title="Reporte de Usuarios"
                    description="Lista de todos los usuarios del sistema con sus roles y estados."
                    type="usuarios"
                />
            </div>

            <div className="card" style={{ marginTop: '20px' }}>
                <div className="card-header">
                    <h3>Información de Reportes</h3>
                </div>
                <ul style={{ paddingLeft: '20px', color: '#666' }}>
                    <li>Los reportes PDF incluyen el logo de la empresa</li>
                    <li>Los reportes Excel tienen formato profesional con encabezados</li>
                    <li>El reporte de ventas muestra el resumen por vendedor</li>
                    <li>Los reportes se generan con la información actual del sistema</li>
                </ul>
            </div>
        </Layout>
    );
};

export default Reportes;
