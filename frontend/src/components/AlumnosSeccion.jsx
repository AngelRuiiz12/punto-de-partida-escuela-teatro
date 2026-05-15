import { useEffect, useState, useCallback } from "react";
import api from "../api/axios.js";
import "./AlumnosSeccion.css";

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
        <div className="alumnosCard">
            <h2 className="alumnosTitle">Listado de Alumnos</h2>

            <div className="filtersRow">
                <input
                    className="nameFilter"
                    type="text"
                    placeholder="Buscar por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    className="filtersBox"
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

                <label className="checkboxLabel">
                    <input
                        type="checkbox"
                        name="sin_grupo"
                        checked={filters.sin_grupo}
                        onChange={handleFilterChange}
                    />
                    Sin grupo asignado
                </label>
            </div>

            <div className="alumnosList">
                {loading ? (
                    <div className="loaderContainer">
                        <div className="loading-spinner"></div>
                    </div>
                ) : (
                    alumnos.map((alumno) => (
                        <div key={alumno.id_alumno} className="alumnoEntry">
                            <div className="alumnoInfo">
                                <p><strong>{alumno.nombre} {alumno.apellidos}</strong></p>
                                <p style={{fontSize: '0.85rem', color: '#666', marginBottom: '4px'}}>{alumno.email}</p>
                                <p style={{fontSize: '0.9rem', color: '#444'}}>
                                    <strong>Grupo(s):</strong> {alumno.matriculaciones && alumno.matriculaciones.length > 0
                                    ? alumno.matriculaciones.map(m => `${m.nombre_grupo} (${m.curso})`).join(', ')
                                    : <span style={{color: '#d32f2f', fontStyle: 'italic'}}>Sin grupo</span>}
                                </p>
                            </div>

                            <div className="actionButtons">
                                <button className="btnAction" onClick={() => openModal(alumno, 'detalles')}>Ver detalles</button>
                                <button className="btnAction" onClick={() => openModal(alumno, 'asociar')}>Asociar</button>
                                <button className="btnAction" onClick={() => openModal(alumno, 'modificar')}>Modificar</button>
                            </div>
                        </div>
                    ))
                )}

                {!loading && alumnos.length === 0 && (
                    <p style={{ textAlign: 'center' }}>No se encontraron alumnos.</p>
                )}
            </div>

            {modalMode && (
                <div className="modalOverlay">
                    <div className="modalContent">
                        <div className="modalHeader">
                            <h3>
                                {modalMode === 'detalles' && 'Detalles del Alumno'}
                                {modalMode === 'asociar' && 'Gestionar Asociaciones'}
                                {modalMode === 'modificar' && 'Modificar Alumno'}
                            </h3>
                            <button className="closeBtn" onClick={closeModal}>&times;</button>
                        </div>

                        <div className="modalBody">
                            {modalMode === 'detalles' && selectedAlumno && (
                                <div className="detailsView">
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
                                <form onSubmit={handleUpdateAlumno} className="modalForm">
                                    <input type="text" placeholder="Nombre" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} className="modalInput" required />
                                    <input type="text" placeholder="Apellidos" value={formData.apellidos} onChange={e => setFormData({...formData, apellidos: e.target.value})} className="modalInput" required />
                                    <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="modalInput" required />
                                    <input type="text" placeholder="Teléfono" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} className="modalInput" />
                                    <button type="submit" className="btnSave">Guardar cambios</button>
                                </form>
                            )}

                            {modalMode === 'asociar' && selectedAlumno && (
                                <div>
                                    <h4>Asociaciones actuales</h4>
                                    <div className="asocList">
                                        {selectedAlumno.matriculaciones.map(m => (
                                            <div key={m.id_alumno_grupo} className="asocItem">
                                                <span>{m.nombre_grupo} ({m.curso})</span>
                                                <button className="btnDelete" onClick={() => handleEliminarAsoc(m.id_alumno_grupo)}>Eliminar</button>
                                            </div>
                                        ))}
                                    </div>
                                    <hr />
                                    <h4>Nueva Asociación</h4>
                                    <form onSubmit={handleAsociar} className="modalForm">
                                        <select className="modalSelect" value={newAsoc.id_grupo} onChange={e => setNewAsoc({...newAsoc, id_grupo: e.target.value})}>
                                            <option value="">Seleccionar Grupo</option>
                                            {grupos.map(g => (
                                                <option key={g.id_grupo} value={g.id_grupo}>
                                                    {g.nivel} - {g.dia} ({g.hora}) | Curso: {g.curso}
                                                </option>
                                            ))}
                                        </select>
                                        <button type="submit" className="btnSave">Añadir</button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {!loading && pagination.last_page > 1 && (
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
        </div>
    );
};

export default AlumnosSeccion;