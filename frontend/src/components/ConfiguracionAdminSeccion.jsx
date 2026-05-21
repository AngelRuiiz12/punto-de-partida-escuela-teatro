import React, { useState } from "react";
import CrearNuevoCursoComponent from "./CrearNuevoCursoComponent.jsx";
import EstablecerCursoActualComponent from "./EstablecerCursoActualComponent.jsx";

const ConfiguracionAdminSeccion = () => {
    // La visibilidad de cada "sección" (componente escondido).
    const [isNuevoCursoOpen, setIsNuevoCursoOpen] = useState(false);
    const [isEstablecerCursoActualOpen, setIsEstablecerCursoActualOpen] = useState(false);

    return (
        <div style={styles.card}>
            <h2 style={styles.mainTitle}>Configuración de Administrador</h2>

            <div style={styles.accordionItem}>
                <button
                    style={{
                        ...styles.accordionHeader,
                        borderBottom: isNuevoCursoOpen ? '1px solid #eee' : 'none',
                        borderRadius: isNuevoCursoOpen ? '8px 8px 0 0' : '8px'
                    }}
                    onClick={() => setIsNuevoCursoOpen(!isNuevoCursoOpen)}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem', color: '#aa2c2c' }}>
                            {isNuevoCursoOpen ? '▼' : '▶'}
                        </span>
                        <span style={{ fontWeight: '600' }}>Duplicar Grupos para Nuevo Curso</span>
                    </div>
                    <span style={styles.badgeHint}>Herramienta de clonación</span>
                </button>

                {isNuevoCursoOpen && (
                    <div style={styles.accordionContent}>
                        <CrearNuevoCursoComponent />
                    </div>
                )}
            </div>

            <div style={styles.accordionItem}>
                <button
                    style={{
                        ...styles.accordionHeader,
                        borderBottom: isEstablecerCursoActualOpen ? '1px solid #eee' : 'none',
                        borderRadius: isEstablecerCursoActualOpen ? '8px 8px 0 0' : '8px'
                    }}
                    onClick={() => setIsEstablecerCursoActualOpen(!isEstablecerCursoActualOpen)}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem', color: '#aa2c2c' }}>
                            {isEstablecerCursoActualOpen ? '▼' : '▶'}
                        </span>
                        <span style={{ fontWeight: '600' }}>Establecer curso actual</span>
                    </div>
                    {/*<span style={styles.badgeHint}>Herramienta de clonación</span> */}
                </button>

                {isEstablecerCursoActualOpen && (
                    <div style={styles.accordionContent}>
                        <EstablecerCursoActualComponent />
                    </div>
                )}
            </div>

        </div>
    );
}

const styles = {
    card: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        maxWidth: '1100px',
        margin: '0 auto'
    },
    mainTitle: {
        marginTop: 0,
        marginBottom: '25px',
        color: '#333',
        fontSize: '1.5rem',
        borderBottom: '2px solid #f2f2f2',
        paddingBottom: '10px'
    },
    accordionItem: {
        marginBottom: '15px',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        overflow: 'hidden'
    },
    accordionHeader: {
        width: '100%',
        padding: '15px 20px',
        backgroundColor: '#fff',
        border: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'background 0.2s',
        textAlign: 'left'
    },
    accordionContent: {
        backgroundColor: '#fafafa',
        padding: '10px 0' // Slight padding to separate content
    },
    badgeHint: {
        fontSize: '0.75rem',
        backgroundColor: '#f1f5f9',
        color: '#64748b',
        padding: '4px 10px',
        borderRadius: '20px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    }
};

export default ConfiguracionAdminSeccion;