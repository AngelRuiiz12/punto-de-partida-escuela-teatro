import { useEffect, useState } from "react";
import api from "../api/axios.js";

const AlumnosSeccion = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [alumnos, setAlumnos] = useState([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [nextPageExists, setNextPageExists] = useState(false);
    const [previousPageExists, setPreviousPageExists] = useState(false);
    const [loading, setLoading] = useState(false);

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

    useEffect(() => {
        getAlumnosAndHandlePagination();
    }, [pageNumber]);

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
                            <p>Id: {alumno.id_alumno}</p>
                            <p>Nombre: {alumno.nombre} {alumno.apellidos}</p>
                            <p>Email: {alumno.email}</p>
                            <p>Telefono: {alumno.telefono}</p>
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
        gap: '8px',
        minHeight: '200px', // Prevents layout jump when loading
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
        gap: '6px',
        padding: '10px',
        border: '1px solid #ccc',
        borderRadius: '6px',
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