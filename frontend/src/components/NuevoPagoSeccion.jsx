const NuevoPagoSeccion = () => {

    return (
        <div style={styles.card}>
            <h2>Ingresar nuevo pago</h2>
            <p>Aqui vas a poder ingresar un nuevo pago!</p>
        </div>
    );
}

export default NuevoPagoSeccion;

const styles = {
    container: {
        display: 'flex',
        height: '100vh',
        fontFamily: "'Segoe UI', Tahoma, sans-serif",
        backgroundColor: '#f5f7fb',
    },
    sidebar: {
        width: '240px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
    },
    sidebarTitle: {
        marginBottom: '30px',
        fontSize: '1.5rem',
    },
    sidebarLink: {
        display: 'block',
        textDecoration: 'none',
        color: 'white',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '10px',
        fontSize: '18px',
        transition: 'background-color 0.2s',
    },
    content: {
        flex: 1,
        padding: '30px',
        overflowY: 'auto',
    },
    card: {
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
        marginTop: '20px',
    },
    label: {
        display: 'block',
        marginTop: '15px',
        fontWeight: 'bold',
    },
    input: {
        width: '100%',
        padding: '10px',
        marginTop: '5px',
        borderRadius: '8px',
        border: '1px solid #ccc',
        boxSizing: 'border-box',
    },
    saveButton: {
        marginTop: '20px',
        padding: '12px 20px',
        backgroundColor: '#aa2c2c',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
    }
};