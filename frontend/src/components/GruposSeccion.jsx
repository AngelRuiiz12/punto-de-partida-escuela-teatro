import { useEffect, useState } from "react";
import api from "../api/axios.js";

const GruposSeccion = () => {
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedGrupo, setSelectedGrupo] = useState(null);
    const [alumnosDelGrupo, setAlumnosDelGrupo] = useState([]);
    const [loadingAlumnos, setLoadingAlumnos] = useState(false);

    // Estados para el buscador de alumnos (Añadir a grupo)
    const [showSearch, setShowSearch] = useState(false);
    const [alumnoSearchTerm, setAlumnoSearchTerm] = useState("");
    const [alumnoSearchResults, setAlumnoSearchResults] = useState([]);
    const [isSearchingAlumnos, setIsSearchingAlumnos] = useState(false);

    // Estados para el modal de creación
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newGrupoData, setNewGrupoData] = useState({
        dia: '', hora: '', profesor: '', nivel: '', sala: '', num_max_alumnos: ''
    });

    const getGrupos = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/grupos');
            const data = response.data.data || response.data;
            setGrupos(data);
            
            if (selectedGrupo) {
                const updated = data.find(g => g.id_grupo === selectedGrupo.id_grupo);
                setSelectedGrupo(updated);
            }
        } catch (e) {
            console.error("Error fetching grupos:", e);
        } finally {
            setLoading(false);
        }
    };

    const getAlumnosDelGrupo = async (idGrupo) => {
        setLoadingAlumnos(true);
        try {
            // Reutilizamos el endpoint de alumnos con el filtro de grupo
            const response = await api.get('/api/alumnos', { params: { id_grupo: idGrupo } });
            setAlumnosDelGrupo(response.data.data || []);
        } catch (e) {
            console.error("Error fetching alumnos del grupo:", e);
        } finally {
            setLoadingAlumnos(false);
        }
    };

    useEffect(() => {
        getGrupos();
    }, []);

    useEffect(() => {
        if (selectedGrupo) {
            getAlumnosDelGrupo(selectedGrupo.id_grupo);
            setShowSearch(false);
            setAlumnoSearchTerm("");
            setAlumnoSearchResults([]);
        } else {
            setAlumnosDelGrupo([]);
        }
    }, [selectedGrupo]);

    // Buscador de alumnos con debounce
    useEffect(() => {
        if (alumnoSearchTerm.trim().length < 2) {
            setAlumnoSearchResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setIsSearchingAlumnos(true);
            try {
                const res = await api.get('/api/alumnos', { params: { search: alumnoSearchTerm, sin_grupo: false } });
                setAlumnoSearchResults(res.data.data || []);
            } catch (e) {
                console.error("Error searching alumnos:", e);
            } finally {
                setIsSearchingAlumnos(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [alumnoSearchTerm]);

    const handleAsociarAlumno = async (idAlumno) => {
        const curso = prompt("Introduce el curso (ej: 2025/26):", new Date().getFullYear());
        if (!curso) return;

        try {
            await api.post('/api/alumnos/grupos/asociar', {
                id_alumno: idAlumno,
                id_grupo: selectedGrupo.id_grupo,
                curso: curso
            });
            alert("Alumno añadido al grupo correctamente");
            setShowSearch(false);
            setAlumnoSearchTerm("");
            getAlumnosDelGrupo(selectedGrupo.id_grupo);
            getGrupos(); // Para actualizar el contador de la tarjeta
        } catch (e) {
            console.error("Error associating alumno:", e);
            alert("Error al asociar el alumno.");
        }
    };

    const handleCreateGrupo = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/grupos', newGrupoData);
            alert("Grupo creado correctamente");
            setIsModalOpen(false);
            setNewGrupoData({ dia: '', hora: '', profesor: '', nivel: '', sala: '', num_max_alumnos: '' });
            getGrupos();
        } catch (e) {
            console.error("Error creating grupo:", e);
            alert("Error al crear el grupo.");
        }
    };

    const handleDeleteGrupo = async (id, e) => {
        e.stopPropagation(); // Evita seleccionar el grupo al pulsar borrar
        if (!confirm("¿Estás seguro de que quieres eliminar este grupo por completo? Se desvincularán todos los alumnos.")) return;
        try {
            await api.delete(`/api/grupos/${id}`);
            alert("Grupo eliminado correctamente");
            if (selectedGrupo?.id_grupo === id) setSelectedGrupo(null);
            getGrupos();
        } catch (e) {
            console.error("Error deleting grupo:", e);
            alert("Error al eliminar el grupo.");
        }
    };

    const handleEliminarAsoc = async (idAsoc) => {
        if (!confirm("¿Estás seguro de que quieres desvincular a este alumno del grupo?")) return;
        try {
            await api.delete(`/api/alumnos/grupos/asociar/${idAsoc}`);
            alert("Alumno desvinculado correctamente");
            getAlumnosDelGrupo(selectedGrupo.id_grupo);
            getGrupos();
        } catch (e) {
            console.error("Error deleting association:", e);
            alert("Error al desvincular al alumno.");
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>Gestión de Grupos</h2>
                <button style={styles.btnCreate} onClick={() => setIsModalOpen(true)}>+ Crear Nuevo Grupo</button>
            </div>
            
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
                                <div style={styles.cardHeader}>
                                    <h3>{grupo.nivel}</h3>
                                    <button 
                                        style={styles.btnDeleteIcon} 
                                        onClick={(e) => handleDeleteGrupo(grupo.id_grupo, e)}
                                        title="Eliminar grupo"
                                    >
                                        &times;
                                    </button>
                                </div>
                                <p><strong>{grupo.dia} ({grupo.hora})</strong></p>
                                <p style={styles.cardInfo}>Profesor: {grupo.profesor}</p>
                                <p style={styles.cardInfo}>Sala: {grupo.sala}</p>
                                <div style={styles.badgeContainer}>
                                    <span style={styles.badge}>
                                        {grupo.num_alumnos} / {grupo.num_max_alumnos} Alumnos
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* VISTA DETALLADA DE ALUMNOS DEL GRUPO SELECCIONADO */}
                    <div style={styles.detailsPanel}>
                        {selectedGrupo ? (
                            <div style={styles.detailsCard}>
                                <div style={styles.detailsHeader}>
                                    <div>
                                        <h3>Alumnos en {selectedGrupo.nivel} - {selectedGrupo.dia}</h3>
                                        <p style={{color: '#666', marginBottom: '15px'}}>ID Grupo: {selectedGrupo.id_grupo}</p>
                                    </div>
                                    <button 
                                        style={showSearch ? styles.btnCancel : styles.btnAsociar}
                                        onClick={() => setShowSearch(!showSearch)}
                                    >
                                        {showSearch ? 'Cancelar' : '+ Añadir Alumno'}
                                    </button>
                                </div>

                                {showSearch && (
                                    <div style={styles.searchContainer}>
                                        <input 
                                            type="text" 
                                            placeholder="Buscar alumno por nombre o email..." 
                                            value={alumnoSearchTerm}
                                            onChange={e => setAlumnoSearchTerm(e.target.value)}
                                            style={styles.searchInput}
                                            autoFocus
                                        />
                                        <div style={styles.searchResults}>
                                            {isSearchingAlumnos ? (
                                                <p style={styles.searchPlaceholder}>Buscando...</p>
                                            ) : alumnoSearchResults.length > 0 ? (
                                                alumnoSearchResults.map(alumno => (
                                                    <div key={alumno.id_alumno} style={styles.searchResultItem}>
                                                        <div>
                                                            <p style={styles.searchResultName}><strong>{alumno.nombre} {alumno.apellidos}</strong></p>
                                                            <p style={styles.searchResultEmail}>{alumno.email}</p>
                                                        </div>
                                                        <button 
                                                            style={styles.btnAddSmall}
                                                            onClick={() => handleAsociarAlumno(alumno.id_alumno)}
                                                        >
                                                            Añadir
                                                        </button>
                                                    </div>
                                                ))
                                            ) : alumnoSearchTerm.length >= 2 ? (
                                                <p style={styles.searchPlaceholder}>No se encontraron alumnos.</p>
                                            ) : (
                                                <p style={styles.searchPlaceholder}>Escribe al menos 2 caracteres para buscar.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                {loadingAlumnos ? (
                                    <div style={styles.loaderContainerSmall}>Cargando lista de alumnos...</div>
                                ) : alumnosDelGrupo.length > 0 ? (
                                    <div style={styles.alumnosListContainer}>
                                        <div style={styles.alumnosList}>
                                            {alumnosDelGrupo.map(alumno => (
                                                <div key={alumno.id_alumno} style={styles.alumnoRow}>
                                                    <div style={styles.alumnoText}>
                                                        <p style={styles.alumnoName}><strong>{alumno.nombre} {alumno.apellidos}</strong></p>
                                                        <p style={styles.alumnoEmail}>{alumno.email}</p>
                                                    </div>
                                                    <button 
                                                        style={styles.btnDeleteSmall}
                                                        onClick={() => {
                                                            // Necesitamos encontrar el id_alumno_grupo de las matriculaciones
                                                            const matriculacion = alumno.matriculaciones.find(m => m.id_grupo === selectedGrupo.id_grupo);
                                                            if (matriculacion) handleEliminarAsoc(matriculacion.id_alumno_grupo);
                                                        }}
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

            {/* MODAL CREACIÓN GRUPO */}
            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            <h3>Crear Nuevo Grupo</h3>
                            <button style={styles.closeBtn} onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleCreateGrupo} style={styles.modalForm}>
                            <div style={styles.formGrid}>
                                <div style={styles.formGroup}>
                                    <label>Nivel</label>
                                    <input type="text" placeholder="Ej: Básico" value={newGrupoData.nivel} onChange={e => setNewGrupoData({...newGrupoData, nivel: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Profesor</label>
                                    <input type="text" placeholder="Nombre profesor" value={newGrupoData.profesor} onChange={e => setNewGrupoData({...newGrupoData, profesor: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Día</label>
                                    <input type="text" placeholder="Ej: Lunes" value={newGrupoData.dia} onChange={e => setNewGrupoData({...newGrupoData, dia: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Hora</label>
                                    <input type="text" placeholder="Ej: 17:00" value={newGrupoData.hora} onChange={e => setNewGrupoData({...newGrupoData, hora: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Sala</label>
                                    <input type="text" placeholder="Ej: Sala A" value={newGrupoData.sala} onChange={e => setNewGrupoData({...newGrupoData, sala: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Máx. Alumnos</label>
                                    <input type="number" placeholder="Ej: 15" value={newGrupoData.num_max_alumnos} onChange={e => setNewGrupoData({...newGrupoData, num_max_alumnos: e.target.value})} style={styles.modalInput} required />
                                </div>
                            </div>
                            <button type="submit" style={styles.btnSave}>Crear Grupo</button>
                        </form>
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
    detailsHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' },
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
    header: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'
    },
    btnCreate: {
        padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white',
        border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
    },
    btnAsociar: {
        padding: '8px 15px', backgroundColor: '#2196F3', color: 'white',
        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem'
    },
    btnCancel: {
        padding: '8px 15px', backgroundColor: '#666', color: 'white',
        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem'
    },
    cardHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '5px'
    },
    btnDeleteIcon: {
        background: 'none', border: 'none', color: '#ff5252', fontSize: '1.2rem',
        cursor: 'pointer', lineHeight: '1', padding: '0 5px'
    },
    // Estilos para el buscador
    searchContainer: {
        backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '8px', marginBottom: '15px',
        border: '1px solid #ddd'
    },
    searchInput: {
        width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box'
    },
    searchResults: {
        marginTop: '10px', maxHeight: '200px', overflowY: 'auto', backgroundColor: 'white',
        borderRadius: '6px', border: '1px solid #eee'
    },
    searchResultItem: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px', borderBottom: '1px solid #f0f0f0'
    },
    searchResultName: { fontSize: '0.9rem', margin: 0 },
    searchResultEmail: { fontSize: '0.75rem', color: '#888', margin: 0 },
    btnAddSmall: {
        padding: '5px 10px', backgroundColor: '#4CAF50', color: 'white',
        border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem'
    },
    searchPlaceholder: { textAlign: 'center', padding: '10px', color: '#888', fontSize: '0.85rem' },

    // ESTILOS MODAL
    modalOverlay: {
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    },
    modalContent: {
        backgroundColor: 'white', padding: '25px', borderRadius: '12px', width: '600px', maxWidth: '95%', maxHeight: '90vh', overflowY: 'auto'
    },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', marginBottom: '20px' },
    closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' },
    modalForm: { display: 'flex', flexDirection: 'column', gap: '20px' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' },
    formGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    modalInput: { padding: '10px', borderRadius: '6px', border: '1px solid #ccc' },
    btnSave: { padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' },
    loaderContainer: { textAlign: 'center', padding: '50px' },
    loaderContainerSmall: { textAlign: 'center', padding: '20px', color: '#666' }
};

export default GruposSeccion;