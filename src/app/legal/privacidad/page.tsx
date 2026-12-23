import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: "Política de privacidad" };

// Borrador. Revisarlo con un abogado antes de vender, y completar los datos entre corchetes.
export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad" updated="23 de diciembre de 2026">
      <section>
        <h2>Quiénes somos</h2>
        <p>
          Este sistema de gestión para gimnasios es provisto por [NOMBRE O RAZÓN
          SOCIAL], CUIT [NÚMERO], con domicilio en [DOMICILIO], República
          Argentina (en adelante, “la plataforma”). Contacto: [EMAIL DE
          CONTACTO].
        </p>
      </section>
      <section>
        <h2>Quién decide sobre tus datos</h2>
        <p>
          Cada gimnasio que usa el sistema es el responsable de la base de datos
          de sus socios, en los términos de la Ley 25.326 de Protección de los
          Datos Personales. La plataforma actúa como prestadora del servicio de
          tratamiento por cuenta del gimnasio: guarda y procesa los datos solo
          para brindar el servicio y no los usa para fines propios ni los vende.
        </p>
      </section>
      <section>
        <h2>Qué datos se guardan</h2>
        <ul>
          <li>
            Datos de identificación y contacto: nombre, DNI, email, teléfono.
          </li>
          <li>
            Datos de la membresía: plan, pagos registrados, recibos internos,
            saldo y movimientos de la cuenta.
          </li>
          <li>
            Uso del gimnasio: ingresos (fecha y hora), reservas de clases,
            rutina asignada y las cargas que el socio decida anotar.
          </li>
          <li>
            Datos técnicos mínimos: cookies de sesión necesarias para que puedas
            entrar a tu cuenta y, si lo activás, el permiso de notificaciones de
            tu teléfono.
          </li>
        </ul>
        <p className="mt-2">
          El sistema no pide datos de salud. Si el gimnasio carga alguna
          observación médica en las notas del socio, lo hace bajo su
          responsabilidad y con el consentimiento del socio.
        </p>
      </section>
      <section>
        <h2>Para qué se usan</h2>
        <ul>
          <li>Administrar la cuota, los pagos y el carnet de socio.</li>
          <li>Controlar el ingreso al gimnasio.</li>
          <li>Asignar rutinas y seguir el progreso del entrenamiento.</li>
          <li>
            Mandar avisos sobre la cuota o la actividad, por la app o por
            WhatsApp, cuando el socio los acepte.
          </li>
        </ul>
      </section>
      <section>
        <h2>Dónde se guardan</h2>
        <p>
          Los datos se alojan en servidores de Supabase (región São Paulo,
          Brasil) y la aplicación funciona sobre Vercel. Ambos proveedores
          aplican medidas de seguridad estándar de la industria. Cada gimnasio
          solo puede ver los datos de sus propios socios.
        </p>
      </section>
      <section>
        <h2>Tus derechos</h2>
        <p>
          Podés pedir acceso a tus datos, que se corrijan, se actualicen o se
          eliminen. El acceso es gratuito en intervalos no menores a seis meses,
          salvo interés legítimo (art. 14, Ley 25.326). Hacé el pedido a tu
          gimnasio o escribinos a [EMAIL DE CONTACTO]; respondemos dentro de los
          plazos de la ley.
        </p>
        <p className="mt-2">
          La Agencia de Acceso a la Información Pública, en su carácter de
          órgano de control de la Ley 25.326, tiene la atribución de atender las
          denuncias y reclamos que interpongan quienes resulten afectados en sus
          derechos por incumplimiento de las normas vigentes en materia de
          protección de datos personales.
        </p>
      </section>
      <section>
        <h2>Cuánto tiempo se guardan</h2>
        <p>
          Mientras el gimnasio use el servicio. Si el gimnasio da de baja su
          cuenta, sus datos se eliminan dentro de los 90 días, salvo lo que haya
          que conservar por obligación legal.
        </p>
      </section>
    </LegalPage>
  );
}
