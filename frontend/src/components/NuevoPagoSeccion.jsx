import {  useEffect, useState } from "react";
import api from "../api/axios.js";

const NuevoPagoSeccion = () => {

    const[idPeriodo, setIdPeriodo]=useState("");
    const[importe, setImporte]=useState("");
    const[metodoPago, setMetodoPago]=useState("METALICO");
    const[tipoPago, setTipoPago]=useState("MENSUAL");
    const[idGrupo, setIdGrupo]=useState("");

    const[periodos, setPeriodos]=useState([]);

    {/**Cargar periodos desde la api */}

    useEffect(() => {

        const obtenerPeriodos = async () => {
            try {
                const response = await api.get("/periodos-pago");

                setPeriodos(response.data.data); 
            } catch (error) {
                console.error("Error al obtener periodos:", error);
            }
        };

        obtenerPeriodos();

    }, []);

    const handleSubmit = async (e) =>{
        e.preventDefault();
        try{
            const data={
                id_periodo: Number (idPeriodo),
                importe: Number(importe),
                metodo_pago:metodoPago,
                tipo_pago: tipoPago,
                id_grupo: Number (idGrupo)
            };

            const response = await api.post("/api/pagos/nuevo-pago",data);

            console.log("Pago enviado:", response.data);

            setIdPeriodo("");
            setImporte("");
            setMetodoPago("METALICO");
            setTipoPago("MENSUAL");
            setIdGrupo("");
        }catch (error) {
            console.error("Error al enviar el pago:",error);
        }
    };

    return (
        
        <form onSubmit={handleSubmit}>

        <div style={styles.card}>
            <h2>Ingresar nuevo pago</h2>
            <p>Aqui vas a poder ingresar un nuevo pago!</p>
        </div>

        {/*inicio formulario */}
        
            {/*periodo con una lista despegable */}
            <label style={styles.label}>
                Periodo
            </label>
            {/*lista desplegable */}
            <select style={styles.input}
            value={idPeriodo}
            onChange={(e) => setIdPeriodo(e.target.value)}
            >
                <option value="">Selecciona un periodo</option>

                {periodos.map((periodo) => (
                    <option
                    key={periodo.id_periodo}
                    value={periodo.id_periodo}>
                        {periodo.fecha_inicio} - {periodo.fecha_final}
                    </option>
                ))}
            </select>

            {/** importe con decimales */}
            <label style={styles.label} >
                Importe (€)
            </label>
            <input 
            type="number"
            step={"0.01"}
            min={"0"}
            placeholder="185.50"
            style={styles.input} 
            value={importe}
            onChange={(e) => setImporte(e.target.value)}/>

            {/**Metodo de pago */}
            <label style={styles.label}>
                Método de pago
            </label>
            <select style={styles.input} value={metodoPago} 
            onChange={(e) => setMetodoPago(e.target.value)}>
                <option value="METALICO"> Metálico</option>
            </select>

            {/** Tipo de pago  */}
            <label style={styles.label}>
                Tipo de pago
            </label>
            <select style={styles.input} value={tipoPago}
            onChange={(e) =>setTipoPago(e.target.value)}>
                <option value="MENSUAL">Mensual</option>
            </select>

            {/**ID del grupo */}
            <label style={styles.label} >
                Grupo
            </label>
            <input 
                type="number"
                style={styles.input}
                placeholder="ID del grupo"
                value={idGrupo}
                onChange={(e) =>setIdGrupo(e.target.value)}
                />

            {/**Boton para el envio */}
            <button
            type="submit"
            style={styles.saveButton}>
                Pagar
            </button>
        </form>

        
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