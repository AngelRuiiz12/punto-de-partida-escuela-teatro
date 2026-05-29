import { useOutletContext } from "react-router-dom";
import "./InicioSeccion.css";

const InicioSeccion = () => {
  const { alumnoData, grupos, pagos } = useOutletContext();

  const loading = !alumnoData;
  const error = null;
  return (
    <>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>
      ) : (
        <div className="inicioCard">
          <div className="inicioHeader">
            <div>
              <p className="sectionLabel">Resumen del alumno</p>
              <h2 className="inicioTitle">
                {alumnoData?.nombre || "Alumno"} {alumnoData?.apellidos || ""}
              </h2>
              <p className="inicioSubtitle">
                Aquí tienes un resumen de tu información y tu último pago actualizado.
              </p>
            </div>
            <span className="statusBadge">Activo</span>
          </div>

          <div className="infoGrid">
            <div className="infoItem">
              <span className="itemLabel">Nombre</span>
              <span className="itemValue">
                {alumnoData?.nombre || "N/A"}
              </span>
            </div>

            <div className="infoItem">
              <span className="itemLabel">Apellidos</span>
              <span className="itemValue">
                {alumnoData?.apellidos || "N/A"}
              </span>
            </div>

            <div className="infoItem">
              <span className="itemLabel">Grupos</span>
              <span className="itemValue">
                {grupos.map((g) => (
                  <p key={g.id_alumno_grupo} className="smallText">{`Curso ${g.curso}: Grupo G${g.id_grupo}`}</p>)
                )}
              </span>
            </div>

            <div className="infoItem">
              <span className="itemLabel">Último pago</span>
              <span className="itemValue">
                {pagos.length > 0
                  ? (() => {
                      const lastPago = [...pagos].sort(
                        (a, b) => new Date(b.fecha) - new Date(a.fecha),
                      )[0];
                      return `${lastPago.fecha} · ${lastPago.importe}€ · ${lastPago.metodo_pago}`;
                    })()
                  : "Ninguno"}
              </span>
            </div>
          </div>

          <div className="lastPaymentContainer">
            <p className="lastPaymentLabel">Detalle del último pago</p>
            <p className="lastPaymentText">
              {pagos.length > 0
                ? `Importe ${pagos[0].importe}€ · ${pagos[0].tipo_pago} · ${pagos[0].estado}`
                : "Aún no has registrado ningún pago."}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default InicioSeccion;
