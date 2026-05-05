import { useEffect, useState } from "react";
import api from "../api/axios.js";

const GruposSeccion = () => {
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedGrupo, setSelectedGrupo] = useState(null);

    const getGrupos = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/grupos');
            setGrupos(response.data.data || response.data);
            
            // Si hay un grupo seleccionado, actualizamos sus datos tras el fetch
            if (selectedGrupo) {
                const updated = (response.data.data || response.data).find(g => g.id_grupo === selectedGrupo.id_grupo);
                setSelectedGrupo(updated);
            }
        } catch (e) {
            console.error("Error fetching grupos:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getGrupos();
    }, []);

    const handleEliminarAsoc = async (idAsoc) => {
        if (!confirm("¿Estás seguro de que quieres desvincular a este alumno del grupo?")) return;
        try {
            await api.delete(`/api/alumnos/grupos/asociar/${idAsoc}`);
            alert("Alumno desvinculado correctamente");
            getGrupos();
        } catch (e) {
            console.error("Error deleting association:", e);
            alert("Error al desvincular al alumno.");
        }
    };

    return (
        <div style={styles.container}>
            <h2>Gestión de Grupos</h2>
            
            {loading && !grupos.length ? (
                <div style={styles.loaderContainer}>Cargando grupos...</div>
            ) : (
                <div style={styles.mainLayout}>
                    {/* LISTADO DE TARJETAS DE GRUPO */}
                    <div style={styles.grid}>
                        {grupos.map(grupo => (
                            <div 
                                key={grupo.id_grupo} 
                                style={{
                                    ...styles.grupoCard, 
                                    border: selectedGrupo?.id_grupo === grupo.id_grupo ? '2px solid #4CAF50' : '1px solid #eee'
                                }}
                                onClick={() => setSelectedGrupo(grupo)}
                            >
                                <h3>{grupo.nivel}</h3>
                                <p><strong>{grupo.dia} ({grupo.hora})</strong></p>
                                <p style={styles.cardInfo}>Profesor: {grupo.profesor}</p>
                                <p style={styles.cardInfo}>Sala: {grupo.sala}</p>
                                <div style={styles.badgeContainer}>
                                    <span style={styles.badge}>
                                        {grupo.alumnos.length} / {grupo.num_max_alumnos} Alumnos
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* VISTA DETALLADA DE ALUMNOS DEL GRUPO SELECCIONADO */}
                    <div style={styles.detailsPanel}>
                        {selectedGrupo ? (
                            <div style={styles.detailsCard}>
                                <h3>Alumnos en {selectedGrupo.nivel} - {selectedGrupo.dia}</h3>
                                <p style={{color: '#666', marginBottom: '15px'}}>ID Grupo: {selectedGrupo.id_grupo}</p>
                                
                                {selectedGrupo.alumnos.length > 0 ? (
                                    <div style={styles.alumnosListContainer}>
                                        <div style={styles.alumnosList}>
                                            {selectedGrupo.alumnos.map(alumno => (
                                                <div key={alumno.id_alumno_grupo} style={styles.alumnoRow}>
                                                    <div style={styles.alumnoText}>
                                                        <p style={styles.alumnoName}><strong>{alumno.nombre}</strong></p>
                                                        <p style={styles.alumnoEmail}>{alumno.email}</p>
                                                    </div>
                                                    <button 
                                                        style={styles.btnDeleteSmall}
                                                        onClick={() => handleEliminarAsoc(alumno.id_alumno_grupo)}
                                                    >
                                                        Desvincular
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{textAlign: 'center', padding: '20px', fontStyle: 'italic'}}>Este grupo no tiene alumnos matriculados.</p>
                                )}
                            </div>
                        ) : (
                            <div style={styles.noSelection}>
                                <p>Selecciona un grupo para ver sus alumnos</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '10px' },
    mainLayout: { display: 'flex', gap: '30px', marginTop: '20px' },
    grid: { flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' },
    detailsPanel: { flex: 1.2 },
    grupoCard: {
        backgroundColor: 'white', padding: '15px', borderRadius: '12px', cursor: 'pointer',
        boxShadow: '0 2px 5px rgba(0,0,0,0.05)', transition: '0.2s'
    },
    cardInfo: { fontSize: '0.9rem', color: '#666', marginTop: '5px' },
    badgeContainer: { marginTop: '10px' },
    badge: { 
        fontSize: '0.8rem', backgroundColor: '#e8f5e9', color: '#2e7d32', 
        padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' 
    },
    detailsCard: { 
        backgroundColor: 'white', padding: '20px', borderRadius: '12px', 
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)', minHeight: '400px' 
    },
    noSelection: {
        backgroundColor: '#f9f9f9', borderRadius: '12px', border: '2px dashed #ccc',
        height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888'
    },
    alumnosListContainer: {
        maxHeight: '400px',
        overflowY: 'auto',
        paddingRight: '10px',
        border: '1px solid #f0f0f0',
        borderRadius: '8px',
        padding: '5px'
    },
    alumnosList: { display: 'flex', flexDirection: 'column' },
    alumnoRow: { 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 5px', borderBottom: '1px solid #f5f5f5'
    },
    alumnoText: { flex: 1 },
    alumnoName: { fontSize: '0.95rem', margin: 0 },
    alumnoEmail: { fontSize: '0.8rem', color: '#888', margin: 0 },
    btnDeleteSmall: {
        padding: '5px 10px', backgroundColor: '#f44336', color: 'white',
        border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem'
    },
    loaderContainer: { textAlign: 'center', padding: '50px' }
};

export default GruposSeccion;