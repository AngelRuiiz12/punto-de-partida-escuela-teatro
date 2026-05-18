import React, { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { Edit2, Trash2 } from "lucide-react";
import "./PeriodosPagoSeccion.css";

const PeriodosPagoSeccion = () => {

    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [prevPageExists, setPrevPageExists] = useState(false);
    const [nextPageExists, setNextPageExists] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ fecha_inicio: "", fecha_final: "" });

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
        <div className="periodosCard">
            <div className="periodosHeader">
                <h2 className="periodosTitle">Periodos de pago</h2>
                <button className="btnNewPeriodo" onClick={() => setShowModal(true)}>
                    + Nuevo Periodo
                </button>
            </div>

            {loading ? (
                <div className="loaderContainer">
                    <div className="loadingSpinner"></div>
                    <p style={{ color: '#666' }}>Cargando datos...</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table View (visible on 1024px+) */}
                    <table className="desktopTable">
                        <thead>
                            <tr className="tableHeader">
                                <th className="th">ID</th>
                                <th className="th">Fecha Inicio</th>
                                <th className="th">Fecha Final</th>
                                <th className="th">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {periodos.length > 0 ? (
                                periodos.map((p) => (
                                    <tr key={p.id_periodo} className="tableRow">
                                        <td className="td">{p.id_periodo}</td>
                                        <td className="td">{p.fecha_inicio}</td>
                                        <td className="td">{p.fecha_final}</td>
                                        <td className="td">
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="actionBtn btnEdit"
                                                    onClick={() => handleEditClick(p)}
                                                    title="Editar periodo"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    className="actionBtn btnDelete"
                                                    onClick={() => handleDelete(p.id_periodo)}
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
                                    <td colSpan="4" className="td" style={{ textAlign: 'center', padding: '30px' }}>
                                        No hay periodos registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Mobile/Tablet Card View (visible below 1024px) */}
                    <div className="periodosList">
                        {periodos.length > 0 ? (
                            periodos.map((p) => (
                                <div key={p.id_periodo} className="periodoEntry">
                                    <div className="periodoInfo">
                                        <span className="periodoLabel">ID Periodo #{p.id_periodo}</span>
                                        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '5px'}}>
                                            <div>
                                                <span className="periodoLabel">Inicio</span>
                                                <div className="periodoValue">{p.fecha_inicio}</div>
                                            </div>
                                            <div style={{textAlign: 'right'}}>
                                                <span className="periodoLabel">Final</span>
                                                <div className="periodoValue">{p.fecha_final}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="periodoActions">
                                        <button className="actionBtn btnEdit" onClick={() => handleEditClick(p)}>
                                            <Edit2 size={16} style={{marginRight: '8px'}}/> Editar
                                        </button>
                                        <button className="actionBtn btnDelete" onClick={() => handleDelete(p.id_periodo)}>
                                            <Trash2 size={16} style={{marginRight: '8px'}}/> Eliminar
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{textAlign: 'center', padding: '20px', color: '#999'}}>No hay periodos registrados.</p>
                        )}
                    </div>

                    <div className="pagination">
                        <button
                            disabled={!prevPageExists}
                            onClick={() => fetchPeriodos(currentPage - 1)}
                            className={`pageBtn ${!prevPageExists ? 'pageBtnDisabled' : ''}`}
                        >
                            &laquo; Anterior
                        </button>

                        <span className="pageIndicator">Página {currentPage}</span>

                        <button
                            disabled={!nextPageExists}
                            onClick={() => fetchPeriodos(currentPage + 1)}
                            className={`pageBtn ${!nextPageExists ? 'pageBtnDisabled' : ''}`}
                        >
                            Siguiente &raquo;
                        </button>
                    </div>
                </>
            )}

            {showModal && (
                <div className="modalOverlay">
                    <div className="modalContent">
                        <h3 style={{ marginTop: 0 }}>{editingId ? "Editar Periodo" : "Nuevo Periodo"}</h3>
                        <form onSubmit={handleSubmit} className="modalForm">
                            <div className="formGroup">
                                <label className="formLabel">Fecha Inicio</label>
                                <input
                                    type="date"
                                    className="modalInput"
                                    required
                                    value={formData.fecha_inicio}
                                    onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})}
                                />
                            </div>
                            <div className="formGroup">
                                <label className="formLabel">Fecha Final</label>
                                <input
                                    type="date"
                                    className="modalInput"
                                    required
                                    value={formData.fecha_final}
                                    onChange={(e) => setFormData({...formData, fecha_final: e.target.value})}
                                />
                            </div>
                            <div className="modalActions">
                                <button type="button" onClick={closeModal} className="btnCancel">Cancelar</button>
                                <button type="submit" className="btnSave">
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
