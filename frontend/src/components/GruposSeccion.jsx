import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { Eye, Edit2, Trash2 } from "lucide-react";
import "./GruposSeccion.css";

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

    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const handleSelectGrupo = (grupo) => {
        setSelectedGrupo(grupo);
        setIsDetailsOpen(true);
    };

    const closeDetailsModal = () => {
        setIsDetailsOpen(false);
        setSelectedGrupo(null);
    };

    return (
        <div className="gruposContainer">
            <div className="gruposHeader">
                <h2>Gestión de Grupos</h2>
                <button className="btnCreate" onClick={handleOpenCreateModal}>+ Crear Nuevo Grupo</button>
            </div>

            <div className="filtersRow">
                <input className="filterInput" type="text" name="profesor" placeholder="Filtrar por profesor..." value={filters.profesor} onChange={handleFilterChange} />
                <input className="filterInput" type="text" name="nivel" placeholder="Filtrar por nivel..." value={filters.nivel} onChange={handleFilterChange} />
                <input className="filterInput" type="text" name="curso" placeholder="Filtrar por curso..." value={filters.curso} onChange={handleFilterChange} />
                <button className="btnReset" onClick={() => setFilters({ profesor: '', nivel: '', curso: '' })}>Limpiar</button>
            </div>

            {loading && !grupos.length ? (
                <div className="loaderContainer">Cargando grupos...</div>
            ) : (
                <div className="gruposGrid">
                    {grupos.map(grupo => (
                        <div
                            key={grupo.id_grupo}
                            className="grupoCard"
                            onClick={() => handleSelectGrupo(grupo)}
                        >
                            <div className="cardHeader">
                                <div>
                                    <h3 style={{margin: 0}}>{grupo.nivel}</h3>
                                    <span className="cursoBadgeList">Curso: {grupo.curso}</span>
                                </div>
                            </div>
                            <p style={{marginTop: '10px'}}><strong>{grupo.dia} ({grupo.hora})</strong></p>
                            <p className="cardInfo">Prof: {grupo.profesor}</p>
                            <p className="cardInfo">Sala: {grupo.sala}</p>
                            <div className="badgeContainer">
                                <span className="grupoAlumnosBadge">{grupo.num_alumnos} / {grupo.num_max_alumnos} Alumnos</span>
                            </div>

                            <div className="cardActionsFooter">
                                <button
                                    className="actionBtnIcon"
                                    onClick={(e) => { e.stopPropagation(); handleSelectGrupo(grupo); }}
                                ><Eye size={18} /></button>
                                <button
                                    className="actionBtnIcon"
                                    onClick={(e) => handleOpenEditModal(grupo, e)}
                                ><Edit2 size={18} /></button>
                                <button
                                    className="actionBtnIconDelete"
                                    onClick={(e) => handleDeleteGrupo(grupo.id_grupo, e)}
                                ><Trash2 size={18} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {pagination.last_page > 1 && (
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

            {/* Details Modal */}
            {isDetailsOpen && selectedGrupo && (
                <div className="modalOverlay">
                    <div className="modalContent detailsModalContent">
                        <div className="modalHeader">
                            <div>
                                <h3 style={{margin: 0}}>{selectedGrupo.nivel}</h3>
                                <p style={{color: '#2e7d32', fontWeight: 'bold', margin: 0, fontSize: '0.9rem'}}>Curso {selectedGrupo.curso}</p>
                            </div>
                            <button className="closeBtn" onClick={closeDetailsModal}>&times;</button>
                        </div>

                        <div className="modalBody">
                            <div className="detailsActions">
                                <button className={showSearch ? "btnCancel" : "btnAsociar"} onClick={() => setShowSearch(!showSearch)}>
                                    {showSearch ? 'Cancelar' : '+ Añadir Alumno'}
                                </button>
                            </div>

                            {showSearch && (
                                <div className="searchContainer">
                                    <input type="text" placeholder="Buscar alumno..." value={alumnoSearchTerm} onChange={e => setAlumnoSearchTerm(e.target.value)} className="searchInput" autoFocus />
                                    <div className="searchResults">
                                        {isSearchingAlumnos ? <p style={{textAlign: 'center', padding: '10px'}}>Buscando...</p> :
                                            alumnoSearchResults.map(alumno => (
                                                <div key={alumno.id_alumno} className="searchResultItem">
                                                    <span>{alumno.nombre} {alumno.apellidos}</span>
                                                    <button className="btnAddSmall" onClick={() => handleAsociarAlumno(alumno.id_alumno)}>Añadir</button>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            )}

                            {loadingAlumnos ? <p>Cargando lista...</p> : (
                                <div className="alumnosListContainer">
                                    <h4 style={{marginBottom: '10px'}}>Alumnos inscritos</h4>
                                    {alumnosDelGrupo.length > 0 ? (
                                        alumnosDelGrupo.map(alumno => (
                                            <div key={alumno.id_alumno} className="alumnoRow">
                                                <span>{alumno.nombre} {alumno.apellidos}</span>
                                                <button className="btnDeleteSmall" onClick={() => {
                                                    const m = alumno.matriculaciones?.find(m => m.id_grupo === selectedGrupo.id_grupo);
                                                    if (m) handleEliminarAsoc(m.id_alumno_grupo);
                                                }}>Desvincular</button>
                                            </div>
                                        ))
                                    ) : (
                                        <p style={{textAlign: 'center', padding: '20px', color: '#999'}}>No hay alumnos en este grupo.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {isModalOpen && (
                <div className="modalOverlay">
                    <div className="modalContent">
                        <div className="modalHeader">
                            <h3>{modalMode === 'create' ? 'Crear Grupo' : 'Editar Grupo'}</h3>
                            <button className="closeBtn" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="modalForm">
                            <div className="formGrid">
                                <div className="formGroup">
                                    <label>Nivel</label>
                                    <input type="text" value={newGrupoData.nivel} onChange={e => setNewGrupoData({...newGrupoData, nivel: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Curso Académico</label>
                                    <input type="text" value={newGrupoData.curso} onChange={e => setNewGrupoData({...newGrupoData, curso: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Profesor</label>
                                    <input type="text" value={newGrupoData.profesor} onChange={e => setNewGrupoData({...newGrupoData, profesor: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Día</label>
                                    <input type="text" value={newGrupoData.dia} onChange={e => setNewGrupoData({...newGrupoData, dia: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Hora</label>
                                    <input type="text" value={newGrupoData.hora} onChange={e => setNewGrupoData({...newGrupoData, hora: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Sala</label>
                                    <input type="text" value={newGrupoData.sala} onChange={e => setNewGrupoData({...newGrupoData, sala: e.target.value})} className="modalInput" required />
                                </div>
                                <div className="formGroup">
                                    <label>Máx. Alumnos</label>
                                    <input type="number" value={newGrupoData.num_max_alumnos} onChange={e => setNewGrupoData({...newGrupoData, num_max_alumnos: e.target.value})} className="modalInput" required />
                                </div>
                            </div>
                            <button type="submit" className="btnSave">Guardar</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GruposSeccion;