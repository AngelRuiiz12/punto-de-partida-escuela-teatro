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

    const handleAsociar = async (idAlumno) => {
        const idGrupo = selectedGroups[idAlumno];
        const curso = cursos[idAlumno];

        if (!idGrupo || !curso) {
            alert("Por favor, selecciona un grupo y escribe el curso.");
            return;
        }

        try {
            await api.post('/api/alumnos/grupos/asociar', {
                id_alumno: idAlumno,
                id_grupo: idGrupo,
                curso: curso
            });
            alert("Alumno asociado correctamente");
            getAlumnos(); // Usar la nueva función de fetch
            setSelectedGroups(prev => ({...prev, [idAlumno]: ''}));
            setCursos(prev => ({...prev, [idAlumno]: ''}));
        } catch (e) {
            console.error("Error associating alumno:", e);
            alert("Error al asociar el alumno.");
        }
    }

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
                                <p>Email: {alumno.email}</p>
                                <p>Grupo(s): {alumno.matriculaciones && alumno.matriculaciones.length > 0
                                    ? alumno.matriculaciones.map(m => `${m.nombre_grupo || 'G'+m.id_grupo} (${m.curso})`).join(', ')
                                    : 'Sin grupo'}</p>
                            </div>

                            <div style={styles.associationForm}>
                                <select
                                    style={styles.select}
                                    value={selectedGroups[alumno.id_alumno] || ''}
                                    onChange={(e) => setSelectedGroups({...selectedGroups, [alumno.id_alumno]: e.target.value})}
                                >
                                    <option value="">Seleccionar Grupo</option>
                                    {grupos.map(g => (
                                        <option key={g.id_grupo} value={g.id_grupo}>
                                            {g.nivel} - {g.dia} ({g.hora})
                                        </option>
                                    ))}
                                </select>
                                <input
                                    style={styles.smallInput}
                                    type="text"
                                    placeholder="Curso"
                                    value={cursos[alumno.id_alumno] || ''}
                                    onChange={(e) => setCursos({...cursos, [alumno.id_alumno]: e.target.value})}
                                />
                                <button
                                    style={styles.actionButton}
                                    onClick={() => handleAsociar(alumno.id_alumno)}
                                >
                                    Asociar
                                </button>
                            </div>
                        </div>
                    ))
                )}

                {!loading && alumnos.length === 0 && (
                    <p style={{ textAlign: 'center' }}>No se encontraron alumnos.</p>
                )}
            </div>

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
        gap: '15px',
        padding: '15px',
        border: '1px solid #eee',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
    },
    alumnoInfo: {
        flex: 1,
    },
    associationForm: {
        display: 'flex',
        flexDirection: 'row',
        gap: '10px',
        alignItems: 'center',
    },
    select: {
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ccc',
    },
    smallInput: {
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ccc',
        width: '120px',
    },
    actionButton: {
        padding: '8px 15px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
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