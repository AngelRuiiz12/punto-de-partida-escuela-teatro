import { useEffect, useState, useCallback } from "react";
import api from "../api/axios.js";

const AlumnosSeccion = () => {
    const [alumnos, setAlumnos] = useState([]);
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [nextPageExists, setNextPageExists] = useState(false);
    const [previousPageExists, setPreviousPageExists] = useState(false);

    // Estado local para el término de búsqueda (con debounce)
    const [searchTerm, setSearchTerm] = useState("");

    // Estructura de filtros inspirada en el trabajo de tu compañero (PagosSeccion)
    const [filters, setFilters] = useState({
        search: "",
        id_grupo: "",
        sin_grupo: false,
        page: 1
    });

    // Estados para el formulario de asociación rápida
    const [selectedGroups, setSelectedGroups] = useState({});
    const [cursos, setCursos] = useState({});

    // Helper para limpiar parámetros (estilo PagosSeccion)
    const getCleanParams = useCallback(() => {
        const params = { ...filters };
        if (!params.search) delete params.search;
        if (!params.id_grupo) delete params.id_grupo;
        if (!params.sin_grupo) delete params.sin_grupo;
        return params;
    }, [filters]);

    const getAlumnos = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/alumnos', { params: getCleanParams() });
            const { data, links } = response.data;

            setAlumnos(data);
            setNextPageExists(links.next !== null);
            setPreviousPageExists(links.prev !== null);

        } catch (e) {
            console.error("Error fetching alumnos:", e);
        } finally {
            setLoading(false);
        }
    };

    const getGrupos = async () => {
        try {
            const response = await api.get('/api/grupos');
            setGrupos(response.data.data || response.data);
        } catch (e) {
            console.error("Error fetching grupos:", e);
        }
    }

    // Efecto Debounce para la búsqueda (500ms)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    useEffect(() => {
        getGrupos();
    }, []);

    useEffect(() => {
        getAlumnos();
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
            page: 1 // Siempre volvemos a pág 1 al filtrar
        }));
    };

    // Estados para los modales
    const [modalMode, setModalMode] = useState(null); // 'detalles', 'asociar', 'modificar'
    const [selectedAlumno, setSelectedAlumno] = useState(null);

    // Estados para los formularios en los modales
    const [formData, setFormData] = useState({ nombre: '', apellidos: '', email: '', telefono: '' });
    const [newAsoc, setNewAsoc] = useState({ id_grupo: '', curso: '' });

    const openModal = (alumno, mode) => {
        setSelectedAlumno(alumno);
        setModalMode(mode);
        if (mode === 'modificar') {
            setFormData({
                nombre: alumno.nombre,
                apellidos: alumno.apellidos,
                email: alumno.email,
                telefono: alumno.telefono
            });
        }
        setNewAsoc({ id_grupo: '', curso: '' });
    };

    const closeModal = () => {
        setModalMode(null);
        setSelectedAlumno(null);
    };

    const handleUpdateAlumno = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/api/alumnos/${selectedAlumno.id_alumno}`, formData);
            alert("Alumno actualizado correctamente");
            getAlumnos();
            closeModal();
        } catch (e) {
            console.error("Error updating alumno:", e);
            alert("Error al actualizar el alumno.");
        }
    };

    const handleAsociar = async (e) => {
        e.preventDefault();
        if (!newAsoc.id_grupo || !newAsoc.curso) {
            alert("Por favor, selecciona un grupo y escribe el curso.");
            return;
        }

        try {
            await api.post('/api/alumnos/grupos/asociar', {
                id_alumno: selectedAlumno.id_alumno,
                id_grupo: newAsoc.id_grupo,
                curso: newAsoc.curso
            });
            alert("Alumno asociado correctamente");
            getAlumnos();
            // Actualizamos el alumno seleccionado localmente para que el modal refleje el cambio
            const res = await api.get('/api/alumnos'); // Refrescar para obtener datos actualizados
            const updated = res.data.data.find(a => a.id_alumno === selectedAlumno.id_alumno);
            setSelectedAlumno(updated);
            setNewAsoc({ id_grupo: '', curso: '' });
        } catch (e) {
            console.error("Error associating alumno:", e);
            alert("Error al asociar el alumno.");
        }
    };

    const handleEliminarAsoc = async (idAsoc) => {
        if (!confirm("¿Estás seguro de que quieres eliminar esta asociación?")) return;
        try {
            await api.delete(`/api/alumnos/grupos/asociar/${idAsoc}`);
            alert("Asociación eliminada");
            getAlumnos();
            // Refrescar modal
            const res = await api.get('/api/alumnos');
            const updated = res.data.data.find(a => a.id_alumno === selectedAlumno.id_alumno);
            setSelectedAlumno(updated);
        } catch (e) {
            console.error("Error deleting association:", e);
        }
    };

    return (
        <div style={styles.card}>
            <h2>Listado de Alumnos</h2>
            
            <div style={styles.filtersRow}>
                <input
                    style={styles.nameFilter}
                    type="text"
                    placeholder="Buscar por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select 
                    style={styles.filtersBox} 
                    name="id_grupo" 
                    value={filters.id_grupo} 
                    onChange={handleFilterChange}
                    disabled={filters.sin_grupo}
                >
                    <option value="">Filtrar por Grupo (Todos)</option>
                    {grupos.map(g => (
                        <option key={g.id_grupo} value={g.id_grupo}>
                            {g.nivel} - {g.dia} ({g.hora})
                        </option>
                    ))}
                </select>

                <label style={styles.checkboxLabel}>
                    <input
                        type="checkbox"
                        name="sin_grupo"
                        checked={filters.sin_grupo}
                        onChange={handleFilterChange}
                    />
                    Sin grupo asignado
                </label>
            </div>

            <div style={styles.alumnosList}>
                {loading ? (
                    <div style={styles.loaderContainer}>
                        <div className="loading-spinner"></div>
                    </div>
                ) : (
                    alumnos.map((alumno) => (
                        <div key={alumno.id_alumno} style={styles.alumnoEntry}>
                            <div style={styles.alumnoInfo}>
                                <p><strong>{alumno.nombre} {alumno.apellidos}</strong></p>
                                <p style={{fontSize: '0.85rem', color: '#666', marginBottom: '4px'}}>{alumno.email}</p>
                                <p style={{fontSize: '0.9rem', color: '#444'}}>
                                    <strong>Grupo(s):</strong> {alumno.matriculaciones && alumno.matriculaciones.length > 0
                                        ? alumno.matriculaciones.map(m => `${m.nombre_grupo} (${m.curso})`).join(', ')
                                        : <span style={{color: '#d32f2f', fontStyle: 'italic'}}>Sin grupo</span>}
                                </p>
                            </div>

                            <div style={styles.actionButtons}>
                                <button style={styles.btnDetalles} onClick={() => openModal(alumno, 'detalles')}>Ver detalles</button>
                                <button style={styles.btnAsociar} onClick={() => openModal(alumno, 'asociar')}>Asociar</button>
                                <button style={styles.btnModificar} onClick={() => openModal(alumno, 'modificar')}>Modificar</button>
                            </div>
                        </div>
                    ))
                )}

                {!loading && alumnos.length === 0 && (
                    <p style={{ textAlign: 'center' }}>No se encontraron alumnos.</p>
                )}
            </div>

            {/* MODALES */}
            {modalMode && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            <h3>
                                {modalMode === 'detalles' && 'Detalles del Alumno'}
                                {modalMode === 'asociar' && 'Gestionar Asociaciones'}
                                {modalMode === 'modificar' && 'Modificar Alumno'}
                            </h3>
                            <button style={styles.closeBtn} onClick={closeModal}>&times;</button>
                        </div>

                        <div style={styles.modalBody}>
                            {modalMode === 'detalles' && selectedAlumno && (
                                <div style={styles.detailsView}>
                                    <p><strong>ID:</strong> {selectedAlumno.id_alumno}</p>
                                    <p><strong>Nombre:</strong> {selectedAlumno.nombre} {selectedAlumno.apellidos}</p>
                                    <p><strong>Email:</strong> {selectedAlumno.email}</p>
                                    <p><strong>Teléfono:</strong> {selectedAlumno.telefono}</p>
                                    <hr />
                                    <h4>Matriculaciones</h4>
                                    {selectedAlumno.matriculaciones && selectedAlumno.matriculaciones.length > 0 ? (
                                        <ul>
                                            {selectedAlumno.matriculaciones.map(m => (
                                                <li key={m.id_alumno_grupo}>{m.nombre_grupo} - Curso: {m.curso}</li>
                                            ))}
                                        </ul>
                                    ) : <p>No tiene grupos asignados.</p>}
                                </div>
                            )}

                            {modalMode === 'modificar' && (
                                <form onSubmit={handleUpdateAlumno} style={styles.modalForm}>
                                    <input type="text" placeholder="Nombre" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} style={styles.modalInput} required />
                                    <input type="text" placeholder="Apellidos" value={formData.apellidos} onChange={e => setFormData({...formData, apellidos: e.target.value})} style={styles.modalInput} required />
                                    <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={styles.modalInput} required />
                                    <input type="text" placeholder="Teléfono" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} style={styles.modalInput} />
                                    <button type="submit" style={styles.btnSave}>Guardar cambios</button>
                                </form>
                            )}

                            {modalMode === 'asociar' && selectedAlumno && (
                                <div>
                                    <h4>Asociaciones actuales</h4>
                                    <div style={styles.asocList}>
                                        {selectedAlumno.matriculaciones.map(m => (
                                            <div key={m.id_alumno_grupo} style={styles.asocItem}>
                                                <span>{m.nombre_grupo} ({m.curso})</span>
                                                <button style={styles.btnDelete} onClick={() => handleEliminarAsoc(m.id_alumno_grupo)}>Eliminar</button>
                                            </div>
                                        ))}
                                    </div>
                                    <hr />
                                    <h4>Nueva Asociación</h4>
                                    <form onSubmit={handleAsociar} style={styles.associationFormModal}>
                                        <select style={styles.modalSelect} value={newAsoc.id_grupo} onChange={e => setNewAsoc({...newAsoc, id_grupo: e.target.value})}>
                                            <option value="">Seleccionar Grupo</option>
                                            {grupos.map(g => (
                                                <option key={g.id_grupo} value={g.id_grupo}>{g.nivel} - {g.dia} ({g.hora})</option>
                                            ))}
                                        </select>
                                        <input type="text" placeholder="Curso" style={styles.modalInputSmall} value={newAsoc.curso} onChange={e => setNewAsoc({...newAsoc, curso: e.target.value})} />
                                        <button type="submit" style={styles.btnSave}>Añadir</button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.paginationButtonList}>
                {previousPageExists && (
                    <button
                        disabled={loading}
                        style={loading ? {...styles.paginationButton, opacity: 0.5} : styles.paginationButton}
                        onClick={() => setFilters(f => ({...f, page: f.page - 1}))}
                    >
                        {filters.page - 1}
                    </button>
                )}

                <button style={{...styles.paginationButton, backgroundColor: '#eee'}} disabled>
                    {filters.page}
                </button>

                {nextPageExists && (
                    <button
                        disabled={loading}
                        style={loading ? {...styles.paginationButton, opacity: 0.5} : styles.paginationButton}
                        onClick={() => setFilters(f => ({...f, page: f.page + 1}))}
                    >
                        {filters.page + 1}
                    </button>
                )}
            </div>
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
        marginBottom: '20px',
        flexWrap: 'wrap'
    },
    filtersBox: {
        padding: "0.8rem",
        border: "1px solid #ccc",
        borderRadius: "8px",
        cursor: 'pointer',
        backgroundColor: 'white'
    },
    nameFilter: {
        padding: '0.8rem',
        width: '18rem',
        border: "1px solid #ccc",
        borderRadius: "8px"
    },
    checkboxLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '0.9rem',
        cursor: 'pointer',
        userSelect: 'none'
    },
    alumnosList: {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        padding: '20px 0',
        gap: '12px',
        minHeight: '200px',
    },
    loaderContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100px',
    },
    alumnoEntry: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px',
        border: '1px solid #eee',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
    },
    alumnoInfo: {
        flex: 1,
    },
    actionButtons: {
        display: 'flex',
        gap: '8px',
    },
    btnDetalles: { padding: '8px 12px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    btnAsociar: { padding: '8px 12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    btnModificar: { padding: '8px 12px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    
    // ESTILOS MODAL
    modalOverlay: {
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    },
    modalContent: {
        backgroundColor: 'white', padding: '25px', borderRadius: '12px', width: '500px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto'
    },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', marginBottom: '15px' },
    closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' },
    modalBody: { padding: '10px 0' },
    modalForm: { display: 'flex', flexDirection: 'column', gap: '12px' },
    modalInput: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    btnSave: { padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
    detailsView: { lineHeight: '1.6' },
    asocList: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' },
    asocItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px' },
    btnDelete: { padding: '4px 8px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    associationFormModal: { display: 'flex', flexDirection: 'column', gap: '10px' },
    modalSelect: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    modalInputSmall: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    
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
        fontSize: '1rem',
        borderRadius: '6px',
        cursor: 'pointer',
        backgroundColor: 'white',
    }
};

export default AlumnosSeccion;