import {useEffect, useMemo, useState} from "react";
import api from "../api/axios.js";
import { useNavigate, useOutletContext } from "react-router-dom";
import "./NuevoPagoSeccion.css";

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
        <div className="nuevoPagoCard">
            <div className="nuevoPagoHeader">
                <h2 className="nuevoPagoTitle">Nuevo Pago</h2>
            </div>
            <p className="nuevoPagoSubtitle">Complete los detalles del pago para procesar el recibo.</p>

            <form onSubmit={handleSubmit} className="nuevoPagoForm">
                <div className="formField fullWidthRow">
                    <label className="formLabel">Periodo de Pago</label>
                    <select
                        className="formInput"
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

                <div className="formField">
                    <label className="formLabel">Importe</label>
                    <div className="inputWrapper">
                        <span className="currencyPrefix">€</span>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="formInput inputWithPrefix"
                            value={importe}
                            onChange={(e) => setImporte(e.target.value)}
                        />
                    </div>
                </div>

                <div className="formField">
                    <label className="formLabel">Grupo</label>
                    <select
                        className="formInput"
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

                <div className="formField">
                    <label className="formLabel">Método</label>
                    <select className="formInput" value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                        <option value="METALICO">Metalico</option>
                        <option value="TARJETA">Tarjeta</option>
                        <option value="BIZUM">Bizum</option>
                        <option value="TRANSFERENCIA">Transferencia</option>
                    </select>
                </div>

                <div className="formField">
                    <label className="formLabel">Frecuencia</label>
                    <select className="formInput" value={tipoPago} onChange={(e) => setTipoPago(e.target.value)}>
                        <option value="MENSUAL">Mensual</option>
                        <option value="ANUAL">Anual</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="submitBtn"
                >
                    {isSubmitting ? "Procesando..." : "Confirmar y Pagar"}
                </button>
            </form>
        </div>
    );
}

export default NuevoPagoSeccion;
