import { useEffect, useState } from "react";
import api from "../api/axios.js";

const PagosRealizadosSeccion = () => {
    const [pagos, setPagos] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [nextPageExists, setNextPageExists] = useState(false);
    const [prevPageExists, setPrevPageExists] = useState(false);

    const fetchPagos = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/pagos/mis-pagos?page=' + page);
            const { data, links } = res.data;

            setPagos(data || []);
            setNextPageExists(links?.next !== null);
            setPrevPageExists(links?.prev !== null);
        } catch (error) {
            console.error("Error fetching pagos:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPagos();
    }, [page]);

    return (
        <div style={styles.card}>
            <h2>Pagos realizados</h2>

            <div style={{ marginTop: '20px', minHeight: '200px' }}>
                {loading ? (
                    <div style={styles.spinnerContainer}>
                        <div style={styles.spinner}></div>
                        <p>Cargando tus pagos...</p>
                    </div>
                ) : pagos.length > 0 ? (
                    pagos.map(pago => {
                        const statusColors = {
                            validado: { bg: '#e6fffa', text: '#2c7a7b' },
                            pendiente: { bg: '#fffaf0', text: '#b7791f' },
                            rechazado: { bg: '#fff5f5', text: '#c53030' }
                        };
                        const currentStatus = statusColors[pago.estado.toLowerCase()] || { bg: '#eee', text: '#333' };

                        return (
                            <div key={pago.id_pago} style={styles.pagoCard}>
                                <div style={styles.pagoHeader}>
                                    <span style={styles.pagoSubtext}>ID Pago: {pago.id_pago}</span>
                                </div>

                                <div style={styles.pagoHeader}>
                                    <span style={{ fontSize: '0.9rem' }}>{pago.fecha}</span>
                                    <span style={styles.pagoSubtext}>{pago.tipo_pago}</span>
                                </div>

                                <div style={styles.pagoHeader}>
                                    <span style={{ fontSize: '0.9rem' }}>{pago.metodo_pago}</span>
                                    <span style={styles.pagoSubtext}>Grupo {pago.id_grupo} | Periodo {pago.id_periodo}</span>
                                </div>

                                <div style={styles.importe}>
                                    {pago.importe}€
                                </div>

                                <div style={{
                                    ...styles.badge,
                                    backgroundColor: currentStatus.bg,
                                    color: currentStatus.text
                                }}>
                                    {pago.estado}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                        No tienes pagos registrados.
                    </div>
                )}
            </div>

            {/* Paginación */}
            {!loading && (
                <div style={styles.paginationButtonList}>
                    {page > 1 && (
                        <button
                            style={styles.paginationButton}
                            onClick={() => setPage(1)}
                        >
                            Inicio
                        </button>
                    )}

                    {prevPageExists && (
                        <button
                            style={styles.paginationButton}
                            onClick={() => setPage(prev => prev - 1)}
                        >
                            Anterior
                        </button>
                    )}

                    <button style={{ ...styles.paginationButton, backgroundColor: '#eee' }} disabled>
                        Página {page}
                    </button>

                    {nextPageExists && (
                        <button
                            style={styles.paginationButton}
                            onClick={() => setPage(prev => prev + 1)}
                        >
                            Siguiente
                        </button>
                    )}
                </div>
            )}

            <style>
                {`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                `}
            </style>
        </div>
    );
};

const styles = {
    card: {
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
        marginTop: '20px',
    },
    pagoCard: {
        display: 'grid',
        gridTemplateColumns: '1.5fr 1fr 1fr 1fr 0.8fr',
        alignItems: 'center',
        padding: '15px 20px',
        backgroundColor: '#fff',
        border: '1px solid #eee',
        borderRadius: '10px',
        marginBottom: '10px',
        transition: 'all 0.2s',
    },
    pagoHeader: {
        fontSize: '1rem',
        fontWeight: 'bold',
        color: '#333',
        display: 'flex',
        flexDirection: 'column',
    },
    pagoSubtext: {
        fontSize: '0.85rem',
        color: '#777',
        marginTop: '4px',
    },
    badge: {
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        textAlign: 'center',
        width: 'fit-content'
    },
    importe: {
        fontSize: '1.1rem',
        fontWeight: '800',
        color: '#aa2c2c',
    },
    spinnerContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
    },
    spinner: {
        border: '4px solid #f3f3f3',
        borderTop: '4px solid #aa2c2c',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        animation: 'spin 1s linear infinite',
        marginBottom: '10px'
    },
    paginationButtonList: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        marginTop: '20px',
        padding: '10px',
    },
    paginationButton: {
        padding: '8px 16px',
        border: '1px solid #ccc',
        fontSize: '0.9rem',
        borderRadius: '6px',
        cursor: 'pointer',
        backgroundColor: 'white',
        transition: '0.2s'
    }
};

export default PagosRealizadosSeccion;