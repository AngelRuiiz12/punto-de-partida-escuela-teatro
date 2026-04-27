import {useState} from "react";

const PagosSeccion = () => {

    const [estado, setEstado] = useState('');

    return (
        <div style={styles.card}>
            <h2>Validación de Pagos</h2>
            <div style={styles.buttonGroup}>
                <button style={styles.actionButton} onClick={() => setEstado('Validados')}>✅ Validados</button>
                <button style={styles.actionButton} onClick={() => setEstado('Pendientes')}>⏳ Pendientes</button>
                <button style={styles.actionButton} onClick={() => setEstado('Rechazados')}>❌ Rechazados</button>
            </div>

            <p style={styles.testMessage}>El filtro de estado activo es { estado || "ninguno"}.</p>
        </div>
    );
}

const styles = {
    adminContainer: {
        display: 'flex',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#f2f2f2',
    },
    sidebar: {
        width: '250px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
    },
    sidebarTitle: {
        fontSize: '1.2rem',
        marginBottom: '30px',
        textAlign: 'center',
    },
    sidebarButton: {
        backgroundColor: 'transparent',
        color: 'white',
        textAlign: 'left',
        padding: '12px',
        marginTop: '10px',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: '0.3s',
    },
    content: {
        flexGrow: 1,
        padding: '40px',
    },
    mainTitle: {
        marginTop: 0,
        color: '#333',
    },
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
        boxSizing: 'border-box', // Crucial for layout
    },
    buttonGroup: {
        display: 'flex',
        gap: '10px',
    },
    actionButton: {
        padding: '10px 15px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
    },
    testMessage: {
        fontSize: '1.2rem'
    }
};

export default PagosSeccion;