import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import { Users, BookOpen, Clock } from "lucide-react";
import "./AdminInicioSeccion.css";

const AdminInicioSeccion = () => {
  const [alumnosTotal, setAlumnosTotal] = useState(0);
  const [gruposTotal, setGruposTotal] = useState(0);
  const [pagosPendientesTotal, setPagosPendientesTotal] = useState(0);
  const [ultimosPagos, setUltimosPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResumen = async () => {
      setLoading(true);
      setError(null);

      try {
        const [alumnosResponse, cursosResponse, pagosResponse, pendientesResponse] =
          await Promise.all([
            api.get("/api/alumnos?page=1"),
            api.get("/api/grupos?page=1"),
            api.get("/api/pagos?page=1"),
            api.get("/api/pagos?estado=PENDIENTE&page=1"),
          ]);

        setAlumnosTotal(alumnosResponse.data?.meta?.total || alumnosResponse.data?.data?.length || 0);
        setGruposTotal(cursosResponse.data?.meta?.total || cursosResponse.data?.data?.length || 0);
        setPagosPendientesTotal(
          pendientesResponse.data?.meta?.total || pendientesResponse.data?.data?.length || 0,
        );
        setUltimosPagos((pagosResponse.data?.data || []).slice(0, 5));
      } catch (err) {
        console.error("Error cargando el resumen de administrador:", err);
        setError("No se pudo cargar el resumen del panel.");
      } finally {
        setLoading(false);
      }
    };

    fetchResumen();
  }, []);

  const metricas = useMemo(
    () => [
      {
        label: "Alumnos totales",
        value: alumnosTotal,
        detail: "Apuntados en la academia",
        icon: <Users size={28} color="#aa2c2c" />,
      },
      {
        label: "Grupos",
        value: gruposTotal,
        detail: "Grupos activos registrados",
        icon: <BookOpen size={28} color="#aa2c2c" />,
      },
      {
        label: "Pagos pendientes",
        value: pagosPendientesTotal,
        detail: "Pendientes de validación",
        icon: <Clock size={28} color="#aa2c2c" />,
      },
    ],
    [alumnosTotal, gruposTotal, pagosPendientesTotal],
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(Number(value || 0));

  const formatDate = (date) => {
    if (!date) return "Sin fecha";

    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  if (loading) {
    return (
      <div className="loaderCard">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return <p className="errorText">{error}</p>;
  }

  return (
    <div className="adminInicioWrapper">
      <div className="adminInicioHeader">
        <div>
          <p className="adminSectionLabel">Resumen general</p>
          <h2 className="adminInicioTitle">Inicio del administrador</h2>
          <p className="adminInicioSubtitle">
            Vista rápida del estado actual de alumnos, cursos y pagos.
          </p>
        </div>
      </div>

      <div className="metricsGrid">
        {metricas.map((metrica) => (
          <div key={metrica.label} className="metricCard">
            <span className="metricIcon">{metrica.icon}</span>
            <span className="metricLabel">{metrica.label}</span>
            <strong className="metricValue">{metrica.value}</strong>
            <span className="metricDetail">{metrica.detail}</span>
          </div>
        ))}
      </div>

      <div className="paymentsCard">
        <div className="paymentsHeader">
          <div>
            <p className="adminSectionLabel">Actividad reciente</p>
            <h3 className="paymentsTitle">Últimos 5 pagos recibidos</h3>
          </div>
        </div>

        {ultimosPagos.length > 0 ? (
          <div className="paymentsList">
            {ultimosPagos.map((pago) => (
              <div key={pago.id_pago} className="paymentRow">
                <div className="paymentInfo">
                  <strong className="paymentTitle">Pago #{pago.id_pago}</strong>
                  <p className="paymentMeta">
                    Alumno ID {pago.id_alumno} · {pago.metodo_pago || "Método no indicado"}
                  </p>
                </div>

                <div className="paymentStatusDate">
                  <span className={`statusBadge status-${(pago.estado || "SIN-ESTADO").toLowerCase()}`}>
                    {pago.estado || "SIN ESTADO"}
                  </span>
                  <span className="paymentDate">{formatDate(pago.fecha)}</span>
                </div>

                <div className="paymentAmountContainer">
                  <strong className="paymentAmount">{formatCurrency(pago.importe)}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="emptyMessage">Todavía no hay pagos registrados.</p>
        )}
      </div>
    </div>
  );
};

export default AdminInicioSeccion;
