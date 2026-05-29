import { useEffect, useState } from "react";
import api from "../api/axios.js";
import "./PagosRealizadosSeccion.css";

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
        <div className="pagosContainer">
            <h2 className="pagosTitle">Pagos realizados</h2>

            <div className="pagosList">
                {loading ? (
                    <div className="spinnerContainer">
                        <div className="spinner"></div>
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
                            <div key={pago.id_pago} className="pagoItem">
                                <div className="pagoHeader">
                                    <span className="pagoLabel">ID Pago: {pago.id_pago}</span>
                                    <span className="pagoSubtext">{pago.tipo_pago}</span>
                                </div>

                                <div className="pagoDataRow">
                                    <span className="pagoLabel">Fecha</span>
                                    <span>{pago.fecha}</span>
                                </div>

                                <div className="pagoDataRow">
                                    <span className="pagoLabel">Detalles</span>
                                    <span className="pagoSubtext">G{pago.id_grupo} | P{pago.id_periodo}</span>
                                </div>

                                <div className="pagoDataRow">
                                    <span className="pagoLabel">Importe</span>
                                    <span className="importeText">{pago.importe}€</span>
                                </div>

                                <div className="pagoDataRow">
                                    <span className="pagoLabel">Estado</span>
                                    <div className="statusBadge" style={{
                                        backgroundColor: currentStatus.bg,
                                        color: currentStatus.text
                                    }}>
                                        {pago.estado}
                                    </div>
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
                <div className="paginationList">
                    {page > 1 && (
                        <button
                            className="paginationBtn"
                            onClick={() => setPage(1)}
                        >
                            Inicio
                        </button>
                    )}

                    {prevPageExists && (
                        <button
                            className="paginationBtn"
                            onClick={() => setPage(prev => prev - 1)}
                        >
                            Anterior
                        </button>
                    )}

                    <button className="paginationBtn" style={{ backgroundColor: '#eee' }} disabled>
                        Página {page}
                    </button>

                    {nextPageExists && (
                        <button
                            className="paginationBtn"
                            onClick={() => setPage(prev => prev + 1)}
                        >
                            Siguiente
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default PagosRealizadosSeccion;
