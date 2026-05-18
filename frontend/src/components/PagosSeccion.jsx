import { useEffect, useState, useMemo, useCallback } from "react";
import api from "../api/axios.js";
import "./PagosSeccion.css";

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
        <div className="pagosCard">
            <h2 className="pagosTitle">Listado de Pagos</h2>

            <div className="filtersRow">
                <input
                    name="apellido"
                    type="text"
                    placeholder="Apellido alumno..."
                    className="nameFilter"
                    value={searchTerm}
                    onChange={handleApellidoChange}
                />

                <select className="filtersBox" name="estado" value={filters.estado} onChange={handleFilterChange}>
                    <option value="">Estado (Todos)</option>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="VALIDADO">Validado</option>
                    <option value="RECHAZADO">Rechazado</option>
                </select>

                <select className="filtersBox" name="metodo_pago" value={filters.metodo_pago} onChange={handleFilterChange}>
                    <option value="">Tipo (Todos)</option>
                    <option value="METALICO">Metálico</option>
                    <option value="TARJETA">Tarjeta</option>
                    <option value="BIZUM">Bizum</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                </select>

                <select className="filtersBox" name="id_periodo" value={filters.id_periodo} onChange={handleFilterChange}>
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

                <select className="filtersBox" name="id_grupo" value={filters.id_grupo} onChange={handleFilterChange}>
                    <option value="">Grupo</option>
                    {grupos.map(grupo => (
                        <option key={grupo.id_grupo} value={grupo.id_grupo}>
                            {`Grupo ${grupo.id_grupo} | ${grupo.dia} ${grupo.hora} - ${grupo.profesor} | Curso ${grupo.curso}`}
                        </option>
                    ))}
                </select>
            </div>

            <div className="pagosList">
                {loading ? (
                    <div className="spinnerContainer">
                        <div className="loadingSpinner"></div>
                        <p>Cargando pagos...</p>
                    </div>
                ) : pagos.length > 0 ? (
                    pagos.map(pago => {
                        const statusClass = `status-${pago.estado.toLowerCase()}`;

                        return (
                            <div key={pago.id_pago} className="pagoEntry">
                                <div className="pagoHeader">
                                    <span>Alumno: {pago.alumno.nombre} {pago.alumno.apellidos} #{pago.id_alumno}</span>
                                    <span className="pagoSubtext">ID Pago: {pago.id_pago}</span>
                                </div>

                                <div className="pagoHeader">
                                    <span style={{fontSize: '0.9rem'}}>{pago.fecha}</span>
                                    <span className="pagoSubtext">{pago.tipo_pago}</span>
                                </div>

                                <div className="pagoHeader">
                                    <span style={{fontSize: '0.9rem'}}>{pago.metodo_pago}</span>
                                    <span className="pagoSubtext">Grupo {pago.id_grupo} | Periodo {pago.id_periodo}</span>
                                </div>

                                <div className="importe">
                                    {pago.importe}€
                                </div>

                                <div className="pagoStatusGroup">
                                    <div className={`statusBadge ${statusClass}`}>
                                        {pago.estado}
                                    </div>
                                    <button
                                        className="btnGestionar"
                                        onClick={() => {
                                            setSelectedPago(pago);
                                            setPendingStatus(pago.estado);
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
                <div className="pagination">
                    <button 
                        className={pagination.current_page === 1 ? "pageBtnDisabled" : "pageBtn"} 
                        onClick={() => handlePageChange(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                    >
                        Anterior
                    </button>
                    
                    <div className="pageNumbers">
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
                                        className={current === page ? "pageNumberActive" : "pageNumber"}
                                        onClick={() => handlePageChange(page)}
                                    >
                                        {page}
                                    </button>
                                );
                            });
                        })()}
                    </div>

                    <button 
                        className={pagination.current_page === pagination.last_page ? "pageBtnDisabled" : "pageBtn"} 
                        onClick={() => handlePageChange(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                    >
                        Siguiente
                    </button>
                </div>
            )}

            {/* Modal de Actualización */}
            {isModalOpen && selectedPago && (
                <div className="modalOverlay">
                    <div className="modalContent">
                        <h3 style={{ marginTop: 0 }}>Gestionar Pago</h3>
                        <div style={{ marginBottom: '15px', fontSize: '0.9rem', lineHeight: '1.4' }}>
                            <p><strong>ID Pago:</strong> {selectedPago.id_pago}</p>
                            <p><strong>Alumno:</strong> {selectedPago.alumno.nombre} {selectedPago.alumno.apellidos}</p>
                            <p><strong>Importe:</strong> {selectedPago.importe}€</p>
                        </div>

                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Estado:</label>
                        <select
                            className="filtersBox"
                            style={{ width: '100%', marginBottom: '20px' }}
                            value={pendingStatus}
                            onChange={(e) => setPendingStatus(e.target.value)}
                        >
                            {statusOptions.map(opt => (
                                <option key={opt} value={opt}>
                                    {opt.charAt(0) + opt.slice(1).toLowerCase()}
                                </option>
                            ))}
                        </select>

                        <div className="modalActions">
                            <button className="btnConfirm" onClick={handleUpdateStatus}>
                                Confirmar
                            </button>
                            <button className="btnBack" onClick={() => setIsModalOpen(false)}>
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PagosSeccion;