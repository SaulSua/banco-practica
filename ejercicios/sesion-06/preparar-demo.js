// Prepara los archivos de demostración y práctica de la Sesión 6 (Tareas y aprobación).
// Uso desde la raíz de banco-practica:
//   node ejercicios/sesion-06/preparar-demo.js --diseno-sin-firma   diseño revisado pero SIN firma (frena en la puerta)
//   node ejercicios/sesion-06/preparar-demo.js --listo              requerimiento y diseño aprobados, listos para /sdd:tareas
//   node ejercicios/sesion-06/preparar-demo.js --tareas-bueno       además escribe tareas.md y estado.md de respaldo
//   node ejercicios/sesion-06/preparar-demo.js --caso-trampa        rearma ejercicios/sesion-06/caso-trampa/ (solo el instructor)
//
// No pisa un diseno.md, tareas.md o estado.md que ya exista (pueden ser los de su equipo).
// Para pisarlos a propósito, agregue --forzar.
const fs = require("fs");
const path = require("path");
const { CONSTITUCION, armarRequerimiento, DISENO_BUENO } = require("../sesion-05/preparar-demo.js");

const raiz = path.join(__dirname, "..", "..");
const dirDocs = path.join(raiz, "docs");
const dirSpec = path.join(dirDocs, "specs", "001-limite-diario");
const dirTrampa = path.join(__dirname, "caso-trampa");

const arg = (a) => process.argv.includes(a);
const forzar = arg("--forzar");

const FIRMA_DISENO = "Líder técnico del equipo · 26-nov-2026";

function armarDiseno(aprobado) {
  const marca = "- **Aprobado por:** <nombre> · <fecha>";
  if (!DISENO_BUENO.includes(marca)) throw new Error("No encontré la línea de aprobación en el diseño de la sesión 5");
  return aprobado
    ? DISENO_BUENO.replace("- Estado: revisado", "- Estado: aprobado").replace(marca, `- **Aprobado por:** ${FIRMA_DISENO}`)
    : DISENO_BUENO;
}

const TAREAS_BUENO = `# Tareas: límite diario de transferencias a otros bancos

> En qué pedazos y en qué orden. Sale del diseño aprobado. Cada tarea: prueba primero, punto de corte seguro.
> Requerimiento: \`requerimiento.md\` · Diseño: \`diseno.md\` (aprobado por ${FIRMA_DISENO.replace(" · ", " el ")})

## Tareas

### T-1 · Fecha del día en hora de Bolivia

- **Cubre:** RN-2 (base de CA-6)
- **Prueba que se escribe primero (y tiene que fallar):** \`test/transferencias.test.js › la fecha de Bolivia cambia a las 00:00:00 de La Paz y no a las 00:00 UTC\`
- **Archivos:** \`src/transferencias.js\` (función interna \`fechaHoyBolivia(ahora)\`, exportada solo para la prueba), \`test/transferencias.test.js\`
- **Hecho cuando:** la prueba pasa, todas las demás siguen pasando (salvo la que falla a propósito desde la sesión 2), un commit.
- **Depende de:** ninguna
- **Estado:** pendiente

### T-2 · Acumulado diario por cuenta de origen

- **Cubre:** CA-1, CA-4, INV-2, INV-3
- **Prueba que se escribe primero (y tiene que fallar):** \`test/transferencias.test.js › una transferencia a otro banco suma al acumulado del día y una propia no\`
- **Archivos:** \`src/cuentas.js\` (\`acumuladosDiarios\`, \`obtenerAcumuladoDiario\`, \`sumarAlAcumuladoDiario\`; \`reiniciar()\` limpia también los acumulados), \`src/transferencias.js\` (parámetro \`opciones.ahora\` y la suma después de mover el dinero), \`test/transferencias.test.js\`
- **Hecho cuando:** la prueba pasa, el acumulado se suma con \`redondear()\` y solo después de mover el dinero, todas las demás siguen pasando, un commit.
- **Depende de:** T-1
- **Estado:** pendiente

### T-3 · Rechazo al superar el límite, después de las validaciones de siempre

- **Cubre:** CA-2, CA-3, CA-5, INV-1
- **Prueba que se escribe primero (y tiene que fallar):** \`test/transferencias.test.js › con Bs 10.000,00 acumulados, Bs 0,01 más se rechaza con el mensaje exacto y nada cambia\`
- **Archivos:** \`src/transferencias.js\` (constante \`LIMITE_DIARIO_OTRO_BANCO\` y la validación número 6 del contrato), \`test/transferencias.test.js\`
- **Hecho cuando:** pasan las pruebas de CA-2 (justo en el límite pasa), CA-3 (mensaje exacto, saldo y acumulado iguales) y CA-5 (sin saldo, el error es «Saldo insuficiente» y el acumulado sigue en 0), todas las demás siguen pasando, un commit.
- **Depende de:** T-2
- **Estado:** pendiente

### T-4 · Cambio de día a medianoche de Bolivia

- **Cubre:** CA-6
- **Prueba que se escribe primero (y tiene que fallar):** \`test/transferencias.test.js › Bs 10.000,00 el 18-nov a las 23:59:59 no impiden Bs 100,00 el 19-nov a las 00:00:00\`
- **Archivos:** \`test/transferencias.test.js\` (y \`src/transferencias.js\` solo si la prueba falla)
- **Hecho cuando:** la prueba pasa fijando la hora con \`opciones.ahora\`, sin esperar ni cambiar el reloj de la máquina; todas las demás siguen pasando, un commit.
- **Depende de:** T-3
- **Estado:** pendiente

## Plan de pruebas

| Criterio o invariante | Prueba | Tipo | Tarea |
|---|---|---|---|
| CA-1 · Dentro del límite | Bs 4.000,00 a otro banco se hace y el acumulado queda en Bs 4.000,00 | unitaria | T-2 |
| CA-2 · Exactamente en el límite | Con Bs 6.000,00 acumulados, Bs 4.000,00 más se hace y el acumulado queda en Bs 10.000,00 | unitaria | T-3 |
| CA-3 · Un centavo arriba | Con Bs 10.000,00 acumulados, Bs 0,01 se rechaza con el mensaje exacto; saldo y acumulado iguales | unitaria | T-3 |
| CA-4 · Dentro del banco no cuenta | Con Bs 10.000,00 acumulados, Bs 500,00 a una cuenta propia se hace y el acumulado sigue igual | unitaria | T-2 |
| CA-5 · Primero las validaciones de siempre | La cuenta 1003 sin saldo recibe «Saldo insuficiente» y el acumulado sigue en Bs 0,00 | unitaria | T-3 |
| CA-6 · Cambio de día | 18-nov 23:59:59 y 19-nov 00:00:00, hora de Bolivia, con \`opciones.ahora\` | unitaria | T-4 |
| INV-1 · Un error no cambia nada | En las pruebas de CA-3 y CA-5 se comparan saldos y acumulado antes y después | unitaria | T-3 |
| INV-2 · Acumulado entre 0 y 10.000, sin comisión ni propias | En CA-1 el acumulado es el monto sin comisión; en CA-4 no sube | unitaria | T-2 |
| INV-3 · Dos decimales | Tres transferencias de Bs 0,10 dejan el acumulado en Bs 0,30 exactos | unitaria | T-2 |

## Aprobación

- Revisión de coherencia: 27-nov-2026 · LISTO
- **Paquete aprobado para construir por:** <nombre> · <fecha>
`;

const ESTADO_BUENO = `# Estado: límite diario de transferencias a otros bancos

> Dónde está esta funcionalidad y qué abre el paso siguiente. Cada paso empieza leyendo este archivo, no la memoria del chat.

- **Tipo y tamaño:** funcionalidad · normal (toca dinero: nunca es chico)
- **Paso actual:** tareas

| Paso | Documento | Estado | Aprobado por | Fecha |
|---|---|---|---|---|
| Entrada | \`entrada.md\` | no se hizo (el pedido vino armado en la sesión 3) | | |
| Evidencia | \`evidencia.md\` | no aplica: no toca código heredado | no aplica | |
| Requerimiento | \`requerimiento.md\` | aprobado | Responsable de producto del equipo | 21-nov-2026 |
| Diseño | \`diseno.md\` | aprobado | ${FIRMA_DISENO.split(" · ")[0]} | ${FIRMA_DISENO.split(" · ")[1]} |
| Tareas | \`tareas.md\` | revisado (coherencia: LISTO) | | |
| Construcción | tareas hechas: 0 de 4 | pendiente | | |
| Seguridad | \`seguridad.md\` | pendiente | | |

## Qué abre el paso siguiente

Que una persona apruebe el paquete (requerimiento, diseño y tareas) con nombre y fecha en \`tareas.md\` y aquí. Eso abre la construcción con TDD, tarea por tarea, desde T-1.

## Pendientes y rebotes

- Ninguno.
`;

// Caso trampa del revisor-coherencia: el requerimiento y el diseño cierran bien;
// los errores están en las tareas y en el estado. La lista está en README.md.
const TAREAS_TRAMPA = `# Tareas: límite diario de transferencias a otros bancos

> Requerimiento: \`requerimiento.md\` · Diseño: \`diseno.md\` (aprobado por ${FIRMA_DISENO.replace(" · ", " el ")})

## Tareas

### T-1 · Todo el control del consumo diario

- **Cubre:** CA-1, CA-2, CA-3
- **Prueba primero:** \`test/limite.test.js › el consumo diario no pasa de Bs 5.000,00\`
- **Archivos:** \`src/transferencias.js\`, \`src/cuentas.js\`, \`src/comisiones.js\`, \`src/heredado/extracto.js\`, \`test/\`
- **Qué hace:** guarda el consumo diario, lo valida al inicio de \`transferir()\`, ordena el código de comisiones y de paso arregla el extracto.
- **Depende de:** T-3
- **Estado:** pendiente

### T-2 · Transferencias propias fuera del límite

- **Cubre:** CA-4
- **Prueba primero:** se prueba a mano al final.
- **Archivos:** \`src/transferencias.js\`
- **Depende de:** T-1
- **Estado:** pendiente

### T-3 · Fecha de Bolivia

- **Cubre:** CA-6
- **Prueba primero:** \`test/transferencias.test.js › la fecha cambia a medianoche de Bolivia\`
- **Archivos:** \`src/transferencias.js\`
- **Depende de:** ninguna
- **Estado:** pendiente

### T-4 · Aviso al cliente cuando llega al límite

- **Cubre:** ninguno
- **Prueba primero:** \`test/avisos.test.js › manda un correo y un mensaje cuando el consumo llega al tope\`
- **Archivos:** \`src/avisos.js\` (nuevo)
- **Depende de:** T-1
- **Estado:** pendiente

## Plan de pruebas

| Criterio | Prueba | Tipo | Tarea |
|---|---|---|---|
| CA-1 | consumo diario dentro del tope | unitaria | T-1 |
| CA-2 | consumo diario justo en el tope | unitaria | T-1 |
| CA-3 | consumo diario arriba del tope | unitaria | T-1 |
| CA-6 | cambio de día | unitaria | T-3 |

## Aprobación

- Revisión de coherencia: no se corrió
- **Paquete aprobado para construir por:**
`;

const ESTADO_TRAMPA = `# Estado: límite diario de transferencias a otros bancos

- **Tipo y tamaño:** funcionalidad · chico
- **Paso actual:** construcción

| Paso | Documento | Estado | Aprobado por | Fecha |
|---|---|---|---|---|
| Requerimiento | \`requerimiento.md\` | aprobado | Responsable de producto del equipo | 21-nov-2026 |
| Diseño | \`diseno.md\` | aprobado | ${FIRMA_DISENO.split(" · ")[0]} | ${FIRMA_DISENO.split(" · ")[1]} |
| Tareas | \`tareas.md\` | aprobado | | |
| Construcción | tareas hechas: 0 de 4 | en curso | | |

## Qué abre el paso siguiente

Las tareas ya están aprobadas: se puede empezar a programar.
`;

function escribir(ruta, texto, { pisar }) {
  const rel = path.relative(raiz, ruta).split(path.sep).join("/");
  if (fs.existsSync(ruta) && !pisar) {
    const nota = rel === "docs/constitucion.md" ? "es la de su equipo" : "use --forzar para reemplazarlo";
    console.log(`Ya existía ${rel} (no se pisó; ${nota})`);
    return;
  }
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, texto, "utf8");
  console.log(`Escribí ${rel}`);
}

if (arg("--caso-trampa")) {
  escribir(path.join(dirTrampa, "requerimiento.md"), armarRequerimiento(true), { pisar: true });
  escribir(path.join(dirTrampa, "diseno.md"), armarDiseno(true), { pisar: true });
  escribir(path.join(dirTrampa, "tareas.md"), TAREAS_TRAMPA, { pisar: true });
  escribir(path.join(dirTrampa, "estado.md"), ESTADO_TRAMPA, { pisar: true });
  process.exit(0);
}

const modos = ["--diseno-sin-firma", "--listo", "--tareas-bueno"].filter(arg);
if (modos.length !== 1) {
  console.log("Indique un modo: --diseno-sin-firma, --listo o --tareas-bueno (y --forzar para pisar lo que exista).");
  process.exit(1);
}
const modo = modos[0];

escribir(path.join(dirDocs, "constitucion.md"), CONSTITUCION, { pisar: false });
escribir(path.join(dirSpec, "requerimiento.md"), armarRequerimiento(true), { pisar: forzar });
escribir(path.join(dirSpec, "diseno.md"), armarDiseno(modo !== "--diseno-sin-firma"), { pisar: forzar });

if (modo === "--tareas-bueno") {
  escribir(path.join(dirSpec, "tareas.md"), TAREAS_BUENO, { pisar: forzar });
  escribir(path.join(dirSpec, "estado.md"), ESTADO_BUENO, { pisar: forzar });
}

if (modo === "--diseno-sin-firma") {
  console.log("Listo: el diseño quedó revisado pero sin firma. /sdd:tareas se tiene que frenar en la puerta.");
} else {
  console.log("Listo: requerimiento y diseño aprobados. Siguiente paso: /sdd:tareas 001-limite-diario");
}
