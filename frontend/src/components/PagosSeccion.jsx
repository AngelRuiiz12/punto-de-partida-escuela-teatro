import { useEffect, useState, useMemo, useCallback } from "react";
import api from "../api/axios.js";

const PagosSeccion = () => {
    const [pagos, setPagos] = useState([]);
    const [periodosPago, setPeriodosPago] = useState([]);
    const [grupos, setGrupos] = useState([]);

    // Estados de UI
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });

    // Estado para el Modal
    const [selectedPago, setSelectedPago] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pendingStatus, setPendingStatus] = useState("");

    // Estado local para el filtro de apellido.
    const [searchTerm, setSearchTerm] = useState("");

    const [filters, setFilters] = useState({
        estado: "",
        metodo_pago: "",
        id_periodo: "",
        id_grupo: "",
        apellido: ""
    });

    const statusOptions = ["VALIDADO", "RECHAZADO", "PENDIENTE"];

    const formatter = useMemo(() => new Intl.DateTimeFormat('es-ES', {
        dateStyle: 'medium'
    }), []);

    // Helper para limpiar parámetros antes de enviar a la API
    const getCleanParams = useCallback((page = pagination.current_page) => {
        const params = { ...filters, page, per_page: 10 };
        return Object.fromEntries(
            Object.entries(params).filter(([_, value]) => value !== "" && value != null)
        );
    }, [filters, pagination.current_page]);

    const getPagos = async (page = 1) => {
        setLoading(true);
        try {
            const res = await api.get('/api/pagos', { params: getCleanParams(page) });
            const { data, meta } = res.data;
            setPagos(data || []);
            setPagination({
                current_page: meta?.current_page || 1,
                last_page: meta?.last_page || 1,
                total: meta?.total || 0
            });
        } catch (err) {
            console.error("Error fetching pagos:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async () => {
        try {
            await api.post('/api/pagos/cambiar-estado', {
                id_pago: selectedPago.id_pago,
                estado: pendingStatus
            });
            alert("Estado actualizado a " + pendingStatus + " para pago #" + selectedPago.id_pago);
            setIsModalOpen(false);
            getPagos(); // Refrescar lista
        } catch (err) {
            console.error("Error updating status:", err);
            alert("No se pudo actualizar el estado.");
        }
    };

    const getInitialData = async () => {
        try {
            const [resPeriodos, resGrupos] = await Promise.all([
                api.get('/api/periodos-pago'),
                api.get('/api/grupos')
            ]);
            setPeriodosPago(resPeriodos.data?.data || resPeriodos.data);
            setGrupos(resGrupos.data?.data || resGrupos.data);
        } catch (error) {
            console.error("Error fetching auxiliary data:", error);
        }
    };

    // Debounce Effect
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setFilters(prev => ({
                ...prev,
                apellido: searchTerm
            }));
            setPagination(prev => ({ ...prev, current_page: 1 }));
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleApellidoChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    useEffect(() => {
        getInitialData();
    }, []);

    useEffect(() => {
        getPagos(pagination.current_page);
    }, [filters, pagination.current_page]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.last_page) {
            setPagination(prev => ({ ...prev, current_page: newPage }));
        }
    };

    return (
        <div style={styles.card}>
            <h2>Listado de Pagos</h2>

            <div style={styles.filtersRow}>
                <input
                    name="apellido"
                    type="text"
                    placeholder="Apellido alumno..."
                    style={styles.nameFilter}
                    value={searchTerm}
                    onChange={handleApellidoChange}
                />

                <select style={styles.filtersBox} name="estado" value={filters.estado} onChange={handleFilterChange}>
                    <option value="">Estado (Todos)</option>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="VALIDADO">Validado</option>
                    <option value="RECHAZADO">Rechazado</option>
                </select>

                <select style={styles.filtersBox} name="metodo_pago" value={filters.metodo_pago} onChange={handleFilterChange}>
                    <option value="">Tipo (Todos)</option>
                    <option value="METALICO">Metálico</option>
                    <option value="TARJETA">Tarjeta</option>
                    <option value="BIZUM">Bizum</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                </select>

                <select style={styles.filtersBox} name="id_periodo" value={filters.id_periodo} onChange={handleFilterChange}>
                    <option value="">Periodo de pago</option>
                    {periodosPago.map(periodo => {
                        const startDate = new Date(periodo.fecha_inicio.replace(/-/g, '\/'));
                        const endDate = new Date(periodo.fecha_final.replace(/-/g, '\/'));
                        return (
                            <option key={periodo.id_periodo} value={periodo.id_periodo}>
                                {`Periodo ${periodo.id_periodo} | ${formatter.format(startDate)} hasta ${formatter.format(endDate)}`}
                            </option>
                        );
                    })}
                </select>

                <select style={styles.filtersBox} name="id_grupo" value={filters.id_grupo} onChange={handleFilterChange}>
                    <option value="">Grupo</option>
                    {grupos.map(grupo => (
                        <option key={grupo.id_grupo} value={grupo.id_grupo}>
                            {`Grupo ${grupo.id_grupo} | ${grupo.dia} ${grupo.hora} - ${grupo.profesor} | Curso ${grupo.curso}`}
                        </option>
                    ))}
                </select>
            </div>

            <div style={{ marginTop: '30px', minHeight: '200px' }}>
                {loading ? (
                    <div style={styles.spinnerContainer}>
                        <div style={styles.spinner}></div>
                        <p>Cargando pagos...</p>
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
                            <div key={pago.id_pago} style={styles.pagoCard} className="pago-card-hover">
                                <div style={styles.pagoHeader}>
                                    <span>Alumno: {pago.alumno.nombre} {pago.alumno.apellidos} #{pago.id_alumno}</span>
                                    <span style={styles.pagoSubtext}>ID Pago: {pago.id_pago}</span>
                                </div>

                                <div style={styles.pagoHeader}>
                                    <span style={{fontSize: '0.9rem'}}>{pago.fecha}</span>
                                    <span style={styles.pagoSubtext}>{pago.tipo_pago}</span>
                                </div>

                                <div style={styles.pagoHeader}>
                                    <span style={{fontSize: '0.9rem'}}>{pago.metodo_pago}</span>
                                    <span style={styles.pagoSubtext}>Grupo {pago.id_grupo} | Periodo {pago.id_periodo}</span>
                                </div>

                                <div style={styles.importe}>
                                    {pago.importe}€
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                                    <div style={{
                                        ...styles.badge,
                                        backgroundColor: currentStatus.bg,
                                        color: currentStatus.text
                                    }}>
                                        {pago.estado}
                                    </div>
                                    <button
                                        style={styles.updateButton}
                                        onClick={() => {
                                            setSelectedPago(pago);
                                            setPendingStatus(pago.estado); // Inicializamos con el estado actual
                                            setIsModalOpen(true);
                                        }}
                                    >
                                        Gestionar
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                        No se encontraron pagos con los filtros seleccionados.
                    </div>
                )}
            </div>

            {/* Paginación */}
            {!loading && pagination.last_page > 1 && (
                <div style={styles.pagination}>
                    <button 
                        style={pagination.current_page === 1 ? styles.pageBtnDisabled : styles.pageBtn} 
                        onClick={() => handlePageChange(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                    >
                        Anterior
                    </button>
                    
                    <div style={styles.pageNumbers}>
                        {(() => {
                            const total = pagination.last_page;
                            const current = pagination.current_page;
                            const maxVisible = 5;
                            let start = Math.max(1, current - Math.floor(maxVisible / 2));
                            let end = Math.min(total, start + maxVisible - 1);

                            if (end - start + 1 < maxVisible) {
                                start = Math.max(1, end - maxVisible + 1);
                            }

                            return [...Array(end - start + 1).keys()].map(i => {
                                const page = start + i;
                                return (
                                    <button 
                                        key={page}
                                        style={current === page ? styles.pageNumberActive : styles.pageNumber}
                                        onClick={() => handlePageChange(page)}
                                    >
                                        {page}
                                    </button>
                                );
                            });
                        })()}
                    </div>

                    <button 
                        style={pagination.current_page === pagination.last_page ? styles.pageBtnDisabled : styles.pageBtn} 
                        onClick={() => handlePageChange(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                    >
                        Siguiente
                    </button>
                </div>
            )}

            {/* Modal de Actualización */}
            {isModalOpen && selectedPago && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={{ marginTop: 0 }}>Gestionar Pago</h3>
                        <div style={{ marginBottom: '15px', fontSize: '0.9rem', lineHeight: '1.4' }}>
                            <p><strong>ID Pago:</strong> {selectedPago.id_pago}</p>
                            <p><strong>Alumno:</strong> {selectedPago.alumno.nombre} {selectedPago.alumno.apellidos}</p>
                            <p><strong>Importe:</strong> {selectedPago.importe}€</p>
                        </div>

                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Estado:</label>
                        <select
                            style={{ ...styles.filtersBox, width: '100%', marginBottom: '20px' }}
                            value={pendingStatus}
                            onChange={(e) => setPendingStatus(e.target.value)}
                        >
                            {statusOptions.map(opt => (
                                <option key={opt} value={opt}>
                                    {opt.charAt(0) + opt.slice(1).toLowerCase()}
                                </option>
                            ))}
                        </select>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                style={{ ...styles.paginationButton, flex: 1, backgroundColor: '#aa2c2c', color: 'white', border: 'none' }}
                                onClick={handleUpdateStatus}
                            >
                                Confirmar
                            </button>
                            <button
                                style={{ ...styles.paginationButton, flex: 1, backgroundColor: '#eee' }}
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>
                {`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                .pago-card-hover:hover {
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    transform: translateY(-2px);
                }
                `}
            </style>
        </div>
    );
};

const styles = {
    card: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)',
    },
    filtersRow: {
        display: "flex",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'start',
        gap: '1.2rem',
        width: '100%',
        flexWrap: 'wrap'
    },
    filtersBox: {
        padding: "0.8rem",
        border: "2px solid #ccc",
        borderRadius: "8px",
        cursor: 'pointer'
    },
    nameFilter: {
        padding: '0.8rem',
        width: '14rem',
        border: "2px solid #ccc",
        borderRadius: "8px"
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
    pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '10px' },
    pageBtn: { padding: '8px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    pageBtnDisabled: { padding: '8px 12px', background: '#ccc', color: '#666', border: 'none', borderRadius: '6px', cursor: 'not-allowed' },
    pageNumbers: { display: 'flex', gap: '5px' },
    pageNumber: { padding: '6px 12px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    pageNumberActive: { padding: '6px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold' },
    updateButton: {
        fontSize: '0.75rem',
        padding: '5px 10px',
        cursor: 'pointer',
        borderRadius: '6px',
        border: '1px solid #ddd',
        backgroundColor: '#f8f9fa'
    },
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    },
    modal: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '15px',
        width: '380px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
    }
};

export default PagosSeccion;