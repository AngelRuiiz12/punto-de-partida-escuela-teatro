import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

const EstablecerCursoActualComponent = () => {
    const [cursoActual, setCursoActual] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true); // <-- New state

    useEffect(() => {
        consultarCursoActualAnterior();
    }, []);

    const consultarCursoActualAnterior = async () => {
        try {
            const res = await api.get('/api/config/curso-actual');
            if (res.data?.curso) {
                setCursoActual(res.data.curso);
            }
        } catch (e) {
            console.error('Error al cargar el curso actual:', e);
        } finally {
            setIsInitialLoading(false); // <-- Finished loading regardless of success/fail
        }
    }

    const submitNuevoCursoActual = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await api.post('/api/config/curso-actual', {
                curso_actual: cursoActual
            });

            alert('Curso actual establecido como ' + cursoActual);
        } catch (e) {
            console.error('Error al guardar el curso:', e);
            alert('Hubo un problema al guardar el curso.');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div style={styles.container}>
            <p style={styles.description}>
                Define el curso académico que el sistema utilizará por defecto en todas las operaciones generales.
            </p>

            <form onSubmit={submitNuevoCursoActual} style={styles.form}>
                <div style={styles.inputGroup}>
                    <label htmlFor="cursoInput" style={styles.label}>
                        Formato del Curso Académico
                    </label>
                    <input
                        id="cursoInput"
                        type="text"
                        value={cursoActual}
                        onChange={(e) => setCursoActual(e.target.value)}
                        placeholder={isInitialLoading ? "Cargando..." : "Ej: 2025/2026"}
                        required
                        disabled={isInitialLoading} // <-- Disables input while fetching
                        style={{
                            ...styles.input,
                            ...(isInitialLoading ? styles.inputDisabled : {}) // <-- Adds disabled style
                        }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading || isInitialLoading} // <-- Disables button while fetching
                    style={{
                        ...styles.button,
                        ...((isLoading || isInitialLoading) ? styles.buttonDisabled : {})
                    }}
                >
                    {isLoading ? 'Guardando...' : 'Guardar configuración'}
                </button>
            </form>
        </div>
    );
}

const styles = {
    container: {
        padding: '10px 20px 20px 20px',
    },
    description: {
        color: '#64748b',
        fontSize: '0.9rem',
        marginTop: 0,
        marginBottom: '20px',
        lineHeight: '1.5'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        maxWidth: '400px'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },
    label: {
        color: '#333',
        fontWeight: '600',
        fontSize: '0.9rem'
    },
    input: {
        padding: '10px 14px',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        fontSize: '1rem',
        color: '#333',
        backgroundColor: '#fff',
        transition: 'border-color 0.2s',
        outline: 'none',
    },
    inputDisabled: {
        backgroundColor: '#f1f5f9',
        color: '#94a3b8',
        cursor: 'not-allowed'
    },
    button: {
        backgroundColor: '#aa2c2c',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '10px 16px',
        fontSize: '0.95rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.2s, opacity 0.2s',
        alignSelf: 'flex-start'
    },
    buttonDisabled: {
        backgroundColor: '#cbd5e1',
        cursor: 'not-allowed',
        color: '#64748b'
    }
};

export default EstablecerCursoActualComponent;