import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { Eye, Edit2, Trash2 } from "lucide-react";

const GruposSeccion = () => {
    const [grupos, setGrupos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0
    });
    const [selectedGrupo, setSelectedGrupo] = useState(null);
    const [alumnosDelGrupo, setAlumnosDelGrupo] = useState([]);
    const [loadingAlumnos, setLoadingAlumnos] = useState(false);

    // Estados para filtros
    const [filters, setFilters] = useState({
        profesor: '',
        nivel: '',
        curso: ''
    });

    // Estados para el buscador de alumnos
    const [showSearch, setShowSearch] = useState(false);
    const [alumnoSearchTerm, setAlumnoSearchTerm] = useState("");
    const [alumnoSearchResults, setAlumnoSearchResults] = useState([]);
    const [isSearchingAlumnos, setIsSearchingAlumnos] = useState(false);

    // Estados para el modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [currentGrupoId, setCurrentGrupoId] = useState(null);

    const [newGrupoData, setNewGrupoData] = useState({
        dia: '',
        hora: '',
        profesor: '',
        nivel: '',
        sala: '',
        num_max_alumnos: '',
        curso: new Date().getFullYear().toString()
    });

    const [hoveredBtn, setHoveredBtn] = useState(null);

    const getCleanParams = (page = pagination.current_page) => {
        const params = { ...filters, page, per_page: 6 };
        if (!params.profesor) delete params.profesor;
        if (!params.nivel) delete params.nivel;
        if (!params.curso) delete params.curso;
        return params;
    };

    const getGrupos = async (page = 1) => {
        setLoading(true);
        try {
            const response = await api.get('/api/grupos', { params: getCleanParams(page) });
            
            // Laravel returns { data: [], meta: { current_page, last_page, total } }
            const { data, meta } = response.data;
            
            setGrupos(data || []);
            setPagination({
                current_page: meta?.current_page || 1,
                last_page: meta?.last_page || 1,
                total: meta?.total || 0
            });

            if (selectedGrupo) {
                const updated = data.find(g => g.id_grupo === selectedGrupo.id_grupo);
                if (updated) setSelectedGrupo(updated);
            }
        } catch (e) {
            console.error("Error fetching grupos:", e);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    const getAlumnosDelGrupo = async (idGrupo) => {
        setLoadingAlumnos(true);
        try {
            const response = await api.get('/api/alumnos', { params: { id_grupo: idGrupo } });
            setAlumnosDelGrupo(response.data.data || []);
        } catch (e) {
            console.error("Error fetching alumnos del grupo:", e);
        } finally {
            setLoadingAlumnos(false);
        }
    };

    useEffect(() => {
        getGrupos(pagination.current_page);
    }, [filters, pagination.current_page]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.last_page) {
            setPagination(prev => ({ ...prev, current_page: newPage }));
        }
    };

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
        if (!selectedGrupo) return;

        try {
            await api.post('/api/alumnos/grupos/asociar', {
                id_alumno: idAlumno,
                id_grupo: selectedGrupo.id_grupo,
                curso: selectedGrupo.curso
            });
            alert("Alumno añadido al grupo correctamente");
            setShowSearch(false);
            setAlumnoSearchTerm("");
            getAlumnosDelGrupo(selectedGrupo.id_grupo);
            getGrupos();
        } catch (e) {
            console.error("Error associating alumno:", e);
            alert("Error al asociar el alumno.");
        }
    };

    const handleOpenCreateModal = () => {
        setModalMode('create');
        setNewGrupoData({
            dia: '', hora: '', profesor: '', nivel: '', sala: '', num_max_alumnos: '',
            curso: new Date().getFullYear().toString()
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (grupo, e) => {
        e.stopPropagation();
        setModalMode('edit');
        setCurrentGrupoId(grupo.id_grupo);
        setNewGrupoData({
            dia: grupo.dia,
            hora: grupo.hora,
            profesor: grupo.profesor,
            nivel: grupo.nivel,
            sala: grupo.sala,
            num_max_alumnos: grupo.num_max_alumnos,
            curso: grupo.curso || new Date().getFullYear().toString()
        });
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await api.post('/api/grupos', newGrupoData);
                alert("Grupo creado correctamente");
            } else {
                await api.put(`/api/grupos/${currentGrupoId}`, newGrupoData);
                alert("Grupo actualizado correctamente");
            }
            setIsModalOpen(false);
            getGrupos();
        } catch (e) {
            console.error(`Error processing grupo:`, e);
            alert(`Error al procesar el grupo.`);
        }
    };

    const handleDeleteGrupo = async (id, e) => {
        e.stopPropagation();
        if (!confirm("¿Estás seguro de que quieres eliminar este grupo?")) return;
        try {
            await api.delete(`/api/grupos/${id}`);
            if (selectedGrupo?.id_grupo === id) setSelectedGrupo(null);
            getGrupos();
        } catch (e) {
            console.error("Error deleting grupo:", e);
        }
    };

    const handleEliminarAsoc = async (idAsoc) => {
        if (!confirm("¿Desvincular alumno?")) return;
        try {
            await api.delete(`/api/alumnos/grupos/asociar/${idAsoc}`);
            getAlumnosDelGrupo(selectedGrupo.id_grupo);
            getGrupos();
        } catch (e) {
            console.error("Error deleting association:", e);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>Gestión de Grupos</h2>
                <button style={styles.btnCreate} onClick={handleOpenCreateModal}>+ Crear Nuevo Grupo</button>
            </div>

            <div style={styles.filtersRow}>
                <input style={styles.filterInput} type="text" name="profesor" placeholder="Filtrar por profesor..." value={filters.profesor} onChange={handleFilterChange} />
                <input style={styles.filterInput} type="text" name="nivel" placeholder="Filtrar por nivel..." value={filters.nivel} onChange={handleFilterChange} />
                <input style={styles.filterInput} type="text" name="curso" placeholder="Filtrar por curso..." value={filters.curso} onChange={handleFilterChange} />
                <button style={styles.btnReset} onClick={() => setFilters({ profesor: '', nivel: '', curso: '' })}>Limpiar</button>
            </div>

            {loading && !grupos.length ? (
                <div style={styles.loaderContainer}>Cargando grupos...</div>
            ) : (
                <div style={styles.mainLayout}>
                    <div style={styles.leftColumn}>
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
                                        <div>
                                            <h3 style={{margin: 0}}>{grupo.nivel}</h3>
                                            <span style={styles.cursoBadgeList}>Curso: {grupo.curso}</span>
                                        </div>
                                    </div>
                                    <p style={{marginTop: '10px'}}><strong>{grupo.dia} ({grupo.hora})</strong></p>
                                    <p style={styles.cardInfo}>Prof: {grupo.profesor}</p>
                                    <p style={styles.cardInfo}>Sala: {grupo.sala}</p>
                                    <div style={styles.badgeContainer}>
                                        <span style={styles.badge}>{grupo.num_alumnos} / {grupo.num_max_alumnos} Alumnos</span>
                                    </div>

                                    <div style={styles.cardActionsFooter}>
                                        <button
                                            style={styles.actionBtnIcon}
                                            onClick={(e) => { e.stopPropagation(); setSelectedGrupo(grupo); }}
                                        ><Eye size={18} /></button>
                                        <button
                                            style={styles.actionBtnIcon}
                                            onClick={(e) => handleOpenEditModal(grupo, e)}
                                        ><Edit2 size={18} /></button>
                                        <button
                                            style={styles.actionBtnIconDelete}
                                            onClick={(e) => handleDeleteGrupo(grupo.id_grupo, e)}
                                        ><Trash2 size={18} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {pagination.last_page > 1 && (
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

                    <div style={styles.detailsPanel}>
                        {selectedGrupo ? (
                            <div style={styles.detailsCard}>
                                <div style={styles.detailsHeader}>
                                    <div>
                                        <h3>{selectedGrupo.nivel}</h3>
                                        <p style={{color: '#2e7d32', fontWeight: 'bold', margin: 0}}>Curso {selectedGrupo.curso}</p>
                                    </div>
                                    <button style={showSearch ? styles.btnCancel : styles.btnAsociar} onClick={() => setShowSearch(!showSearch)}>
                                        {showSearch ? 'Cancelar' : '+ Añadir Alumno'}
                                    </button>
                                </div>

                                {showSearch && (
                                    <div style={styles.searchContainer}>
                                        <input type="text" placeholder="Buscar alumno..." value={alumnoSearchTerm} onChange={e => setAlumnoSearchTerm(e.target.value)} style={styles.searchInput} autoFocus />
                                        <div style={styles.searchResults}>
                                            {isSearchingAlumnos ? <p style={styles.searchPlaceholder}>Buscando...</p> :
                                                alumnoSearchResults.map(alumno => (
                                                    <div key={alumno.id_alumno} style={styles.searchResultItem}>
                                                        <span>{alumno.nombre} {alumno.apellidos}</span>
                                                        <button style={styles.btnAddSmall} onClick={() => handleAsociarAlumno(alumno.id_alumno)}>Añadir</button>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </div>
                                )}

                                {loadingAlumnos ? <p>Cargando lista...</p> : (
                                    <div style={styles.alumnosListContainer}>
                                        {alumnosDelGrupo.length > 0 ? (
                                            alumnosDelGrupo.map(alumno => (
                                                <div key={alumno.id_alumno} style={styles.alumnoRow}>
                                                    <span>{alumno.nombre} {alumno.apellidos}</span>
                                                    <button style={styles.btnDeleteSmall} onClick={() => {
                                                        const m = alumno.matriculaciones?.find(m => m.id_grupo === selectedGrupo.id_grupo);
                                                        if (m) handleEliminarAsoc(m.id_alumno_grupo);
                                                    }}>Desvincular</button>
                                                </div>
                                            ))
                                        ) : (
                                            <p style={{textAlign: 'center', padding: '10px', color: '#999'}}>No hay alumnos en este grupo.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={styles.noSelection}><p>Selecciona un grupo para gestionar alumnos</p></div>
                        )}
                    </div>
                </div>
            )}

            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            <h3>{modalMode === 'create' ? 'Crear Grupo' : 'Editar Grupo'}</h3>
                            <button style={styles.closeBtn} onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleFormSubmit} style={styles.modalForm}>
                            <div style={styles.formGrid}>
                                <div style={styles.formGroup}>
                                    <label>Nivel</label>
                                    <input type="text" value={newGrupoData.nivel} onChange={e => setNewGrupoData({...newGrupoData, nivel: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Curso Académico</label>
                                    <input type="text" value={newGrupoData.curso} onChange={e => setNewGrupoData({...newGrupoData, curso: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Profesor</label>
                                    <input type="text" value={newGrupoData.profesor} onChange={e => setNewGrupoData({...newGrupoData, profesor: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Día</label>
                                    <input type="text" value={newGrupoData.dia} onChange={e => setNewGrupoData({...newGrupoData, dia: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Hora</label>
                                    <input type="text" value={newGrupoData.hora} onChange={e => setNewGrupoData({...newGrupoData, hora: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Sala</label>
                                    <input type="text" value={newGrupoData.sala} onChange={e => setNewGrupoData({...newGrupoData, sala: e.target.value})} style={styles.modalInput} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label>Máx. Alumnos</label>
                                    <input type="number" value={newGrupoData.num_max_alumnos} onChange={e => setNewGrupoData({...newGrupoData, num_max_alumnos: e.target.value})} style={styles.modalInput} required />
                                </div>
                            </div>
                            <button type="submit" style={styles.btnSave}>Guardar</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '10px', fontFamily: 'sans-serif' },
    mainLayout: { display: 'flex', gap: '20px', marginTop: '20px' },
    leftColumn: { flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '15px' },
    detailsPanel: { flex: 1 },
    grupoCard: { backgroundColor: 'white', padding: '15px', borderRadius: '10px', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    cursoBadgeList: { fontSize: '0.75rem', color: '#666', background: '#f0f0f0', padding: '2px 6px', borderRadius: '4px' },
    cardInfo: { fontSize: '0.85rem', color: '#555', margin: '4px 0' },
    badgeContainer: { marginTop: '10px' },
    badge: { fontSize: '0.8rem', backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' },
    detailsCard: { backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    detailsHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    noSelection: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f9f9', border: '2px dashed #ccc', borderRadius: '10px' },
    alumnosListContainer: { maxHeight: '400px', overflowY: 'auto' },
    alumnoRow: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' },
    btnDeleteSmall: { padding: '4px 8px', background: '#ff5252', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    btnCreate: { padding: '10px 15px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
    btnAsociar: { padding: '8px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    btnCancel: { padding: '8px 12px', background: '#666', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    cardHeader: { display: 'flex', justifyContent: 'space-between' },
    searchContainer: { background: '#f1f1f1', padding: '10px', borderRadius: '8px', marginBottom: '15px' },
    searchInput: { width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' },
    searchResults: { background: '#fff', marginTop: '5px', borderRadius: '4px', maxHeight: '150px', overflowY: 'auto' },
    searchResultItem: { display: 'flex', justifyContent: 'space-between', padding: '8px', borderBottom: '1px solid #eee', fontSize: '0.9rem' },
    btnAddSmall: { background: '#aa2c2c', color: '#fff', border: 'none', padding: '3px 7px', borderRadius: '3px', cursor: 'pointer' },
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { background: '#fff', padding: '20px', borderRadius: '10px', width: '500px', maxWidth: '90%' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' },
    closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' },
    modalForm: { display: 'flex', flexDirection: 'column', gap: '15px' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
    formGroup: { display: 'flex', flexDirection: 'column' },
    modalInput: { padding: '8px', borderRadius: '4px', border: '1px solid #ccc' },
    btnSave: { padding: '10px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
    filtersRow: { display: 'flex', gap: '10px', margin: '15px 0' },
    filterInput: { padding: '8px', borderRadius: '6px', border: '1px solid #ddd' },
    btnReset: { background: '#eee', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' },
    actionBtnIcon: { background: 'none', border: 'none', cursor: 'pointer', padding: '5px' },
    actionBtnIconDelete: { background: 'none', border: 'none', cursor: 'pointer', padding: '5px', color: '#ff5252' },
    cardActionsFooter: { display: 'flex', justifyContent: 'flex-end', marginTop: '10px', borderTop: '1px solid #eee', paddingTop: '5px' },
    pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '10px' },
    pageBtn: { padding: '8px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    pageBtnDisabled: { padding: '8px 12px', background: '#ccc', color: '#666', border: 'none', borderRadius: '6px', cursor: 'not-allowed' },
    pageNumbers: { display: 'flex', gap: '5px' },
    pageNumber: { padding: '6px 12px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
    pageNumberActive: { padding: '6px 12px', background: '#aa2c2c', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold' },
    loaderContainer: { textAlign: 'center', padding: '50px', fontSize: '1.2rem', color: '#666' }
};

export default GruposSeccion;