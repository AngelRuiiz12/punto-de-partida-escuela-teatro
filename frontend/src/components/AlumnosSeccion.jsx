import { useEffect, useState, useCallback } from "react";
import api from "../api/axios.js";

const AlumnosSeccion = () => {
    const [alumnos, setAlumnos] = useState([]);
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });

    const [searchTerm, setSearchTerm] = useState("");

    const [filters, setFilters] = useState({
        search: "",
        id_grupo: "",
        sin_grupo: false
    });

    const getCleanParams = useCallback((page = pagination.current_page) => {
        const params = { ...filters, page, per_page: 10 };
        if (!params.search) delete params.search;
        if (!params.id_grupo) delete params.id_grupo;
        if (!params.sin_grupo) delete params.sin_grupo;
        return params;
    }, [filters, pagination.current_page]);

    const getAlumnos = async (page = 1) => {
        setLoading(true);
        try {
            const response = await api.get('/api/alumnos', { params: getCleanParams(page) });
            const { data, meta } = response.data;
            setAlumnos(data || []);
            setPagination({
                current_page: meta?.current_page || 1,
                last_page: meta?.last_page || 1,
                total: meta?.total || 0
            });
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
        getAlumnos(pagination.current_page);
    }, [filters, pagination.current_page]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.last_page) {
            setPagination(prev => ({ ...prev, current_page: newPage }));
        }
    };

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    const [modalMode, setModalMode] = useState(null);
    const [selectedAlumno, setSelectedAlumno] = useState(null);

    const [formData, setFormData] = useState({ nombre: '', apellidos: '', email: '', telefono: '' });
    const [newAsoc, setNewAsoc] = useState({ id_grupo: '' });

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
        setNewAsoc({ id_grupo: '' });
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
        if (!newAsoc.id_grupo) {
            alert("Por favor, selecciona un grupo.");
            return;
        }

        try {
            await api.post('/api/alumnos/grupos/asociar', {
                id_alumno: selectedAlumno.id_alumno,
                id_grupo: newAsoc.id_grupo
            });
            alert("Alumno asociado correctamente");
            getAlumnos();

            // Refresh local selected student data
            const res = await api.get('/api/alumnos', { params: getCleanParams() });
            const updated = res.data.data.find(a => a.id_alumno === selectedAlumno.id_alumno);
            setSelectedAlumno(updated);
            setNewAsoc({ id_grupo: '' });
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
            const res = await api.get('/api/alumnos', { params: getCleanParams() });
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
                            {g.nivel} - {g.dia} ({g.hora}) [Curso: {g.curso}]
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
                                                <option key={g.id_grupo} value={g.id_grupo}>
                                                    {g.nivel} - {g.dia} ({g.hora}) | Curso: {g.curso}
                                                </option>
                                            ))}
                                        </select>
                                        <button type="submit" style={styles.btnSave}>Añadir</button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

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
        </div>
    );
};

const styles = {
    card: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 0 10px rgba(0,0,0,0.1)' },
    filtersRow: { display: "flex", flexDirection: 'row', alignItems: 'center', justifyContent: 'start', gap: '1.2rem', width: '100%', marginBottom: '20px', flexWrap: 'wrap' },
    filtersBox: { padding: "0.8rem", border: "1px solid #ccc", borderRadius: "8px", cursor: 'pointer', backgroundColor: 'white' },
    nameFilter: { padding: '0.8rem', width: '18rem', border: "1px solid #ccc", borderRadius: "8px" },
    checkboxLabel: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer', userSelect: 'none' },
    alumnosList: { display: 'flex', flexDirection: 'column', width: '100%', padding: '20px 0', gap: '12px', minHeight: '200px' },
    loaderContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100px' },
    alumnoEntry: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid #eee', borderRadius: '8px', backgroundColor: '#f9f9f9' },
    alumnoInfo: { flex: 1 },
    actionButtons: { display: 'flex', gap: '8px' },
    btnDetalles: { padding: '8px 12px', backgroundColor: '#aa2c2c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    btnAsociar: { padding: '8px 12px', backgroundColor: '#aa2c2c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    btnModificar: { padding: '8px 12px', backgroundColor: '#aa2c2c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', padding: '25px', borderRadius: '12px', width: '500px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', marginBottom: '15px' },
    closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' },
    modalBody: { padding: '10px 0' },
    modalForm: { display: 'flex', flexDirection: 'column', gap: '12px' },
    modalInput: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    btnSave: { padding: '10px', backgroundColor: '#aa2c2c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
    detailsView: { lineHeight: '1.6' },
    asocList: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' },
    asocItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px' },
    btnDelete: { padding: '4px 8px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    associationFormModal: { display: 'flex', flexDirection: 'column', gap: '10px' },
    modalSelect: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '10px' },
    pageBtn: { padding: '8px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    pageBtnDisabled: { padding: '8px 12px', background: '#ccc', color: '#666', border: 'none', borderRadius: '6px', cursor: 'not-allowed' },
    pageNumbers: { display: 'flex', gap: '5px' },
    pageNumber: { padding: '6px 12px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    pageNumberActive: { padding: '6px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold' }
};

export default AlumnosSeccion;