import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";

const CrearNuevoCursoComponent = () => {
    const navigate = useNavigate();

    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [filterCurso, setFilterCurso] = useState(new Date().getFullYear());
    const [newCursoValue, setNewCursoValue] = useState("");
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        fetchGrupos();
    }, [pagination.current_page, filterCurso]);

    const fetchGrupos = async () => {
        setLoading(true);
        try {
            const response = await api.get("/api/grupos", {
                params: { page: pagination.current_page, curso: filterCurso },
            });
            setGrupos(response.data.data);
            setPagination({
                current_page: response.data.meta.current_page,
                last_page: response.data.meta.last_page,
            });
        } catch (error) {
            console.error("Fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedIds.length === 0 || !newCursoValue) {
            alert("Por favor, selecciona al menos un grupo y define el nuevo curso.");
            return;
        }

        try {
            await api.post("/api/grupos/nuevo-curso", {
                curso: newCursoValue,
                ids_grupos: selectedIds,
            });
            navigate("/admin/dashboard/grupos");
        } catch (error) {
            alert("Error al procesar la duplicación de grupos.");
        }
    };

    const styles = {
        wrapper: {
            fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
            color: "#334155",
            maxWidth: "1000px",
            margin: "0 auto",
            padding: "20px",
        },
        card: {
            backgroundColor: "#fff",
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
            marginBottom: "20px",
            overflow: "hidden"
        },
        sectionHeader: {
            padding: "16px 20px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#f8fafc"
        },
        input: {
            padding: "8px 12px",
            borderRadius: "6px",
            border: "1px solid #cbd5e1",
            fontSize: "14px",
            width: "180px",
            outline: "none"
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
        },
        th: {
            textAlign: "left",
            padding: "12px 20px",
            backgroundColor: "#fff",
            borderBottom: "2px solid #f1f5f9",
            fontSize: "13px",
            color: "#64748b",
            textTransform: "uppercase"
        },
        td: {
            padding: "12px 20px",
            borderBottom: "1px solid #f1f5f9",
            fontSize: "14px"
        },
        nivelBadge: {
            padding: "4px 8px",
            borderRadius: "4px",
            backgroundColor: "#f1f5f9",
            fontSize: "12px",
            fontWeight: "500",
            color: "#475569"
        },
        pagination: {
            padding: "12px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e2e8f0"
        },
        btnPage: {
            padding: "6px 12px",
            borderRadius: "4px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#fff",
            cursor: "pointer",
            fontSize: "13px",
            color: "#aa2c2c",
            fontWeight: "600"
        },
        footerActionCard: {
            backgroundColor: "#fff5f5", // Light red tint
            padding: "24px",
            borderRadius: "8px",
            border: "1px solid #fee2e2",
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            alignItems: "flex-end"
        },
        submitBtn: {
            backgroundColor: "#aa2c2c",
            color: "#fff",
            border: "none",
            padding: "10px 20px",
            borderRadius: "6px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "background 0.2s"
        },
        selectionCount: {
            backgroundColor: "#aa2c2c",
            color: "#fff",
            padding: "4px 10px",
            borderRadius: "12px",
            fontSize: "12px",
            fontWeight: "bold"
        }
    };

    return (
        <div style={styles.wrapper}>
            <h2 style={{ marginBottom: "20px", fontSize: "24px", fontWeight: "700" }}>Crear Nuevo Curso</h2>

            <div style={styles.card}>
                <div style={styles.sectionHeader}>
                    <span style={{ fontWeight: "600" }}>Grupos Disponibles</span>
                    <div>
                        <label style={{ marginRight: "10px", fontSize: "14px" }}>Filtrar Curso:</label>
                        <input
                            style={styles.input}
                            type="text"
                            value={filterCurso}
                            onChange={(e) => {
                                setFilterCurso(e.target.value);
                                setPagination(p => ({ ...p, current_page: 1 }));
                            }}
                        />
                    </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={{ width: "40px" }}></th>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Profesor</th>
                            <th style={styles.th}>Día / Hora</th>
                            <th style={styles.th}>Nivel</th>
                            <th style={styles.th}>Curso</th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: "center", padding: "40px" }}>Cargando...</td></tr>
                        ) : (
                            grupos.map((g) => (
                                <tr key={g.id_grupo} style={{ backgroundColor: selectedIds.includes(g.id_grupo) ? "#fff1f1" : "transparent" }}>
                                    <td style={styles.td}>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.includes(g.id_grupo)}
                                            onChange={() => handleSelect(g.id_grupo)}
                                            style={{ cursor: "pointer", width: "16px", height: "16px", accentColor: "#aa2c2c" }}
                                        />
                                    </td>
                                    <td style={styles.td}>#{g.id_grupo}</td>
                                    <td style={{ ...styles.td, fontWeight: "500" }}>{g.profesor}</td>
                                    <td style={styles.td}>{g.dia} - {g.hora}</td>
                                    <td style={styles.td}>
                                        <span style={styles.nivelBadge}>{g.nivel}</span>
                                    </td>
                                    <td style={styles.td}>{g.curso}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                <div style={styles.pagination}>
                    <button
                        style={styles.btnPage}
                        disabled={pagination.current_page === 1}
                        onClick={() => setPagination(p => ({ ...p, current_page: p.current_page - 1 }))}
                    >
                        Anterior
                    </button>
                    <span style={{ fontSize: "13px" }}>Página <strong>{pagination.current_page}</strong> de {pagination.last_page}</span>
                    <button
                        style={styles.btnPage}
                        disabled={pagination.current_page === pagination.last_page}
                        onClick={() => setPagination(p => ({ ...p, current_page: p.current_page + 1 }))}
                    >
                        Siguiente
                    </button>
                </div>
            </div>

            <div style={styles.footerActionCard}>
                <div style={{ flex: "1 1 200px" }}>
                    <h4 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: "600", color: "#aa2c2c" }}>Confirmar Duplicación</h4>
                    <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>
                        Has seleccionado <span style={styles.selectionCount}>{selectedIds.length}</span> grupos.
                    </p>
                </div>

                <div style={{ flex: "0 1 auto" }}>
                    <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600" }}>
                        Nuevo valor de Curso
                    </label>
                    <input
                        style={{ ...styles.input, width: "220px" }}
                        type="text"
                        placeholder="Ej: 2028"
                        value={newCursoValue}
                        onChange={(e) => setNewCursoValue(e.target.value)}
                    />
                </div>

                <button
                    style={styles.submitBtn}
                    onClick={handleSubmit}
                    onMouseOver={(e) => e.target.style.backgroundColor = "#8a2424"}
                    onMouseOut={(e) => e.target.style.backgroundColor = "#aa2c2c"}
                >
                    Duplicar Seleccionados
                </button>
            </div>
        </div>
    );
};

export default CrearNuevoCursoComponent;