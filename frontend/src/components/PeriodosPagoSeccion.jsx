import React, { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { Edit2, Trash2 } from "lucide-react";

const PeriodosPagoSeccion = () => {

    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [prevPageExists, setPrevPageExists] = useState(false);
    const [nextPageExists, setNextPageExists] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ fecha_inicio: "", fecha_final: "" });

    // Estado para el hover de los botones
    const [hoveredBtn, setHoveredBtn] = useState(null); // formato: 'idPeriodo-tipoAccion'

    const fetchPeriodos = useCallback(async (page) => {
        setLoading(true);
        try {
            const response = await api.get(`/api/periodos-pago?page=${page}`);
            setPeriodos(response.data.data);
            setPrevPageExists(!!response.data.links.prev);
            setNextPageExists(!!response.data.links.next);
            setCurrentPage(page);
        } catch (error) {
            console.error("Error al consultar los periodos:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPeriodos(1);
    }, [fetchPeriodos]);

    const handleEditClick = (periodo) => {
        setEditingId(periodo.id_periodo);
        setFormData({
            fecha_inicio: periodo.fecha_inicio,
            fecha_final: periodo.fecha_final
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Estás seguro de que deseas eliminar este periodo?")) {
            try {

                await api.delete(`/api/periodos-pago/${id}`);
                fetchPeriodos(currentPage);
            } catch (error) {
                alert("Error al eliminar el periodo.");
            }
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ fecha_inicio: "", fecha_final: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put("/api/periodos-pago", {
                    id_periodo: editingId,
                    ...formData
                });
            } else {
                await api.post("/api/periodos-pago", formData);
            }
            closeModal();
            fetchPeriodos(currentPage);
        } catch (error) {
            alert("Error al procesar la solicitud.");
        }
    };

    return (
        <div style={styles.card}>
            <div style={styles.header}>
                <h2 style={{ margin: 0 }}>Periodos de pago</h2>
                <button style={styles.saveButton} onClick={() => setShowModal(true)}>
                    + Nuevo Periodo
                </button>
            </div>

            {loading ? (
                <div style={styles.loaderContainer}>
                    <div style={styles.spinner}></div>
                    <p style={{ color: '#666' }}>Cargando datos...</p>
                </div>
            ) : (
                <>
                    <table style={styles.table}>
                        <thead>
                        <tr style={styles.tableHeader}>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Fecha Inicio</th>
                            <th style={styles.th}>Fecha Final</th>
                            <th style={styles.th}>Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        {periodos.length > 0 ? (
                            periodos.map((p) => (
                                <tr key={p.id_periodo} style={styles.tableRow}>
                                    <td style={styles.td}>{p.id_periodo}</td>
                                    <td style={styles.td}>{p.fecha_inicio}</td>
                                    <td style={styles.td}>{p.fecha_final}</td>
                                    <td style={styles.td}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                onClick={() => handleEditClick(p)}
                                                style={{
                                                    ...styles.editBtn,
                                                    backgroundColor: hoveredBtn === `${p.id_periodo}-edit` ? '#aa2c2c' : 'transparent',
                                                    color: hoveredBtn === `${p.id_periodo}-edit` ? 'white' : '#aa2c2c',
                                                    transition: '0.2s'
                                                }}
                                                onMouseEnter={() => setHoveredBtn(`${p.id_periodo}-edit`)}
                                                onMouseLeave={() => setHoveredBtn(null)}
                                                title="Editar periodo"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(p.id_periodo)}
                                                style={{
                                                    ...styles.deleteBtn,
                                                    backgroundColor: hoveredBtn === `${p.id_periodo}-delete` ? '#dc3545' : 'transparent',
                                                    color: hoveredBtn === `${p.id_periodo}-delete` ? 'white' : '#dc3545',
                                                    transition: '0.2s'
                                                }}
                                                onMouseEnter={() => setHoveredBtn(`${p.id_periodo}-delete`)}
                                                onMouseLeave={() => setHoveredBtn(null)}
                                                title="Eliminar periodo"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ ...styles.td, textAlign: 'center', padding: '30px' }}>
                                    No hay periodos registrados.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>

                    <div style={styles.paginationContainer}>
                        <button
                            disabled={!prevPageExists}
                            onClick={() => fetchPeriodos(currentPage - 1)}
                            style={{...styles.pageBtn, cursor: prevPageExists ? 'pointer' : 'not-allowed', opacity: prevPageExists ? 1 : 0.4}}
                        >
                            &laquo; Anterior
                        </button>

                        <span style={styles.pageIndicator}>Página {currentPage}</span>

                        <button
                            disabled={!nextPageExists}
                            onClick={() => fetchPeriodos(currentPage + 1)}
                            style={{...styles.pageBtn, cursor: nextPageExists ? 'pointer' : 'not-allowed', opacity: nextPageExists ? 1 : 0.4}}
                        >
                            Siguiente &raquo;
                        </button>
                    </div>
                </>
            )}

            {showModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <h3 style={{ marginTop: 0 }}>{editingId ? "Editar Periodo" : "Nuevo Periodo"}</h3>
                        <form onSubmit={handleSubmit}>
                            <label style={styles.label}>Fecha Inicio</label>
                            <input
                                type="date"
                                style={styles.input}
                                required
                                value={formData.fecha_inicio}
                                onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})}
                            />
                            <label style={styles.label}>Fecha Final</label>
                            <input
                                type="date"
                                style={styles.input}
                                required
                                value={formData.fecha_final}
                                onChange={(e) => setFormData({...formData, fecha_final: e.target.value})}
                            />
                            <div style={styles.modalActions}>
                                <button type="button" onClick={closeModal} style={styles.cancelBtn}>Cancelar</button>
                                <button type="submit" style={styles.saveButton}>
                                    {editingId ? "Actualizar" : "Guardar"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PeriodosPagoSeccion;

const styles = {
    card: {
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
        marginTop: '20px',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    tableHeader: {
        textAlign: 'left',
        borderBottom: '2px solid #f0f0f0',
    },
    th: { padding: '12px', color: '#666', fontWeight: 'bold' },
    td: { padding: '12px', borderBottom: '1px solid #eee' },
    tableRow: { transition: 'background 0.2s' },
    editBtn: {
        background: 'none',
        border: '1px solid #aa2c2c',
        color: '#aa2c2c',
        padding: '5px 8px',
        borderRadius: '6px',
        cursor: 'pointer',
    },
    deleteBtn: {
        background: 'none',
        border: '1px solid #dc3545',
        color: '#dc3545',
        padding: '5px 8px',
        borderRadius: '6px',
        cursor: 'pointer',
    },
    loaderContainer: { textAlign: 'center', padding: '40px' },
    spinner: {
        width: '30px',
        height: '30px',
        border: '3px solid #f3f3f3',
        borderTop: '3px solid #aa2c2c',
        borderRadius: '50%',
        margin: '0 auto 10px',
        animation: 'spin 0.8s linear infinite'
    },
    paginationContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '15px',
        marginTop: '25px'
    },
    pageBtn: {
        padding: '8px 16px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontWeight: 'bold'
    },
    pageIndicator: { fontWeight: 'bold', color: '#555' },
    modalOverlay: {
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    },
    modalContent: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        width: '350px',
    },
    modalActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px',
        marginTop: '25px'
    },
    saveButton: {
        padding: '10px 20px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    cancelBtn: {
        padding: '10px 20px',
        backgroundColor: '#eee',
        color: '#333',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
    },
    input: {
        width: '100%',
        padding: '10px',
        marginTop: '5px',
        borderRadius: '8px',
        border: '1px solid #ccc',
        boxSizing: 'border-box',
    },
    label: {
        display: 'block',
        marginTop: '15px',
        fontSize: '14px',
        fontWeight: 'bold',
    },
};