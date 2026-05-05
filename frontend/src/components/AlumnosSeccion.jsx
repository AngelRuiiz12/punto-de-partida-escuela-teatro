import { useEffect, useState } from "react";
import api from "../api/axios.js";

const AlumnosSeccion = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [alumnos, setAlumnos] = useState([]);
    const [grupos, setGrupos] = useState([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [nextPageExists, setNextPageExists] = useState(false);
    const [previousPageExists, setPreviousPageExists] = useState(false);
    const [loading, setLoading] = useState(false);

    // Estados para el formulario de asociación
    const [selectedGroups, setSelectedGroups] = useState({}); // {alumnoId: grupoId}
    const [cursos, setCursos] = useState({}); // {alumnoId: curso}

    const getAlumnosAndHandlePagination = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/api/alumnos?page=${pageNumber}`);
            const { data, links } = response.data;

            setAlumnos(data);

            // Simplified boolean logic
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

    useEffect(() => {
        getAlumnosAndHandlePagination();
        getGrupos();
    }, [pageNumber]);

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
            getAlumnosAndHandlePagination();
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
            {/*} Dejo la barra de búsqueda comentado por ahora porque no está implementado en el backend.
            <input
                style={styles.input}
                type="text"
                placeholder="Buscar alumno..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div>

                <p>Resultados para: <strong>{searchTerm}</strong></p>
            </div>{*/}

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
                        onClick={() => setPageNumber(prev => prev - 1)}
                    >
                        {pageNumber - 1}
                    </button>
                )}

                <button style={{...styles.paginationButton, backgroundColor: '#eee'}} disabled>
                    {pageNumber}
                </button>

                {nextPageExists && (
                    <button
                        disabled={loading}
                        style={loading ? {...styles.paginationButton, opacity: 0.5} : styles.paginationButton}
                        onClick={() => setPageNumber(prev => prev + 1)}
                    >
                        {pageNumber + 1}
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
    input: {
        width: '100%',
        padding: '10px',
        margin: '10px 0',
        borderRadius: '6px',
        border: '1px solid #ccc',
        boxSizing: 'border-box',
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