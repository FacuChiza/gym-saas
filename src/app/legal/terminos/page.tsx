import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: "Términos y condiciones" };

// Borrador. Revisarlo con un abogado antes de vender, y completar los datos entre corchetes.
export default function TermsPage() {
  return (
    <LegalPage title="Términos y condiciones" updated="23 de diciembre de 2026">
      <section>
        <h2>El servicio</h2>
        <p>
          [NOMBRE O RAZÓN SOCIAL] ofrece un sistema online para que los
          gimnasios administren socios, cuotas, recibos internos, ingresos,
          clases y rutinas. Al crear una cuenta o usar la app aceptás estos
          términos.
        </p>
      </section>
      <section>
        <h2>Cuentas</h2>
        <ul>
          <li>
            El gimnasio es responsable de quién tiene acceso a su panel (dueños,
            entrenadores y recepción) y de los datos que carga.
          </li>
          <li>
            Cada persona cuida su contraseña. Si sospechás que alguien entró a
            tu cuenta, cambiala y avisanos.
          </li>
        </ul>
      </section>
      <section>
        <h2>Recibos</h2>
        <p>
          Los recibos que emite el sistema son comprobantes internos del
          gimnasio. No son facturas ni reemplazan los comprobantes fiscales que
          exige ARCA. Emitir la factura que corresponda es responsabilidad del
          gimnasio.
        </p>
      </section>
      <section>
        <h2>Abono y suspensión</h2>
        <p>
          El gimnasio paga un abono mensual según el plan acordado. Si el abono
          queda impago más de [CANTIDAD] días, el acceso puede suspenderse hasta
          regularizarlo. La suspensión no borra datos.
        </p>
      </section>
      <section>
        <h2>Uso aceptable</h2>
        <p>
          No se puede usar el sistema para cargar datos de personas sin su
          consentimiento, enviar mensajes no deseados ni intentar acceder a
          información de otros gimnasios.
        </p>
      </section>
      <section>
        <h2>Disponibilidad y responsabilidad</h2>
        <p>
          Hacemos lo posible para que el servicio funcione sin cortes y con
          copias de seguridad, pero puede haber interrupciones por mantenimiento
          o fallas de proveedores. La responsabilidad de la plataforma se limita
          al monto abonado por el gimnasio en los últimos tres meses.
        </p>
      </section>
      <section>
        <h2>Datos personales</h2>
        <p>
          El tratamiento de datos se rige por la{" "}
          <Link href="/legal/privacidad" className="underline">
            Política de privacidad
          </Link>
          .
        </p>
      </section>
      <section>
        <h2>Baja</h2>
        <p>
          El gimnasio puede dar de baja el servicio cuando quiera. Antes de
          cerrar la cuenta puede exportar sus socios y pagos a Excel.
        </p>
      </section>
      <section>
        <h2>Ley aplicable</h2>
        <p>
          Estos términos se rigen por las leyes de la República Argentina.
          Cualquier conflicto se resuelve ante los tribunales ordinarios de
          [JURISDICCIÓN].
        </p>
      </section>
    </LegalPage>
  );
}
