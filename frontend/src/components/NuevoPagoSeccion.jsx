import {useEffect, useMemo, useState} from "react";
import api from "../api/axios.js";
import { useNavigate, useOutletContext } from "react-router-dom";

const NuevoPagoSeccion = () => {
    const navigate = useNavigate();
    const { grupos = [] } = useOutletContext();

    const [idPeriodo, setIdPeriodo] = useState("");
    const [idGrupo, setIdGrupo] = useState("");
    const [importe, setImporte] = useState("");
    const [metodoPago, setMetodoPago] = useState("METALICO");
    const [tipoPago, setTipoPago] = useState("MENSUAL");

    const [periodos, setPeriodos] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formatter = useMemo(() => new Intl.DateTimeFormat('es-ES', {
        dateStyle: 'medium'
    }), []);

    useEffect(() => {
        const obtenerPeriodos = async () => {
            try {
                const response = await api.get("/api/periodos-pago");
                const data = response.data.data;
                setPeriodos(data);
                if (data.length > 0) setIdPeriodo(data[0].id_periodo);
            } catch (error) {
                console.error("Error al obtener periodos:", error);
            }
        };
        obtenerPeriodos();
    }, []);

    useEffect(() => {
        if (grupos.length > 0 && !idGrupo) {
            setIdGrupo(grupos[0].id_grupo);
        }
    }, [grupos, idGrupo]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!idPeriodo || !idGrupo || !importe) return;

        setIsSubmitting(true);
        try {
            const data = {
                id_periodo: Number(idPeriodo),
                importe: Number(importe),
                metodo_pago: metodoPago,
                tipo_pago: tipoPago,
                id_grupo: Number(idGrupo)
            };
            await api.post("/api/pagos/nuevo-pago", data);
            navigate('/alumno/dashboard/realizados');
        } catch (error) {
            console.error("Error al enviar el pago:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={styles.card}>
            <div style={styles.header}>
                <h2 style={styles.title}>Nuevo Pago</h2>
            </div>
            <p style={styles.subtitle}>Complete los detalles del pago para procesar el recibo.</p>

            <form onSubmit={handleSubmit} style={styles.formGrid}>
                {/* Full Width Row */}
                <div style={styles.fullWidth}>
                    <label style={{...styles.label, marginRight: '1rem'}}>Periodo de Pago</label>
                    <select
                        style={styles.input}
                        value={idPeriodo}
                        onChange={(e) => setIdPeriodo(e.target.value)}
                    >
                        <option value="" disabled>Seleccione un ciclo</option>
                        {periodos.map(periodo => {
                            const startDate = new Date(periodo.fecha_inicio.replace(/-/g, '\/'));
                            const endDate = new Date(periodo.fecha_final.replace(/-/g, '\/'));
                            return (
                                <option key={periodo.id_periodo} value={periodo.id_periodo}>
                                    {`${formatter.format(startDate)} hasta ${formatter.format(endDate)}`}
                                </option>
                            );
                        })}
                    </select>
                </div>

                {/* Two Column Row */}
                <div style={styles.column}>
                    <label style={styles.label}>Importe</label>
                    <div style={styles.inputWrapper}>
                        <span style={styles.currencyPrefix}>€</span>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            style={styles.inputWithPrefix}
                            value={importe}
                            onChange={(e) => setImporte(e.target.value)}
                        />
                    </div>
                </div>

                <div style={styles.column}>
                    <label style={styles.label}>Grupo</label>
                    <select
                        style={styles.input}
                        value={idGrupo}
                        onChange={(e) => setIdGrupo(e.target.value)}
                    >
                        {grupos.map((g) => (
                            <option value={g.id_grupo} key={`${g.id_grupo}_${g.curso}`}>
                                {g.nombre_grupo} | Curso {g.curso}
                            </option>
                        ))}
                    </select>
                </div>

                <div style={styles.column}>
                    <label style={styles.label}>Método</label>
                    <select style={styles.input} value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                        <option value="METALICO">Metalico</option>
                        <option value="TARJETA">Tarjeta</option>
                        <option value="BIZUM">Bizum</option>
                        <option value="TRANSFERENCIA">Transferencia</option>
                    </select>
                </div>

                <div style={styles.column}>
                    <label style={styles.label}>Frecuencia</label>
                    <select style={styles.input} value={tipoPago} onChange={(e) => setTipoPago(e.target.value)}>
                        <option value="MENSUAL">Mensual</option>
                        <option value="ANUAL">Anual</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                        ...styles.saveButton,
                        backgroundColor: isSubmitting ? '#e0e0e0' : '#aa2c2c',
                    }}
                >
                    {isSubmitting ? "Procesando..." : "Confirmar y Pagar"}
                </button>
            </form>
        </div>
    );
}

export default NuevoPagoSeccion;

const styles = {
    card: {
        background: '#ffffff',
        padding: '32px',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
        border: '1px solid #f0f0f0',
        marginTop: '20px',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '4px',
    },
    title: {
        margin: 0,
        fontSize: '1.4rem',
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: '-0.5px',
    },
    badge: {
        fontSize: '0.7rem',
        textTransform: 'uppercase',
        backgroundColor: '#fef2f2',
        color: '#aa2c2c',
        padding: '4px 12px',
        borderRadius: '20px',
        fontWeight: 'bold',
        letterSpacing: '0.5px',
    },
    subtitle: {
        margin: '0 0 24px 0',
        color: '#71717a',
        fontSize: '0.95rem',
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px',
    },
    fullWidth: {
        gridColumn: 'span 2',
    },
    column: {
        display: 'flex',
        flexDirection: 'column',
    },
    label: {
        fontSize: '0.85rem',
        fontWeight: '600',
        color: '#3f3f46',
        marginBottom: '6px',
        marginLeft: '4px',
    },
    input: {
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid #e4e4e7',
        fontSize: '0.95rem',
        backgroundColor: '#fafafa',
        transition: 'all 0.2s ease',
        outline: 'none',
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    currencyPrefix: {
        position: 'absolute',
        left: '14px',
        color: '#a1a1aa',
        fontWeight: '500',
    },
    inputWithPrefix: {
        padding: '12px 16px 12px 32px',
        width: '100%',
        borderRadius: '10px',
        border: '1px solid #e4e4e7',
        fontSize: '0.95rem',
        backgroundColor: '#fafafa',
        outline: 'none',
    },
    saveButton: {
        gridColumn: 'span 2',
        marginTop: '12px',
        padding: '14px',
        color: 'white',
        border: 'none',
        borderRadius: '10px',
        fontWeight: '700',
        fontSize: '1rem',
        cursor: 'pointer',
        transition: 'transform 0.1s ease, background-color 0.2s ease',
        boxShadow: '0 4px 14px rgba(170, 44, 44, 0.25)',
    }
};