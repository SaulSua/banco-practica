// Prepara los archivos de demostración y práctica de la Sesión 5 (Diseño técnico).
// Uso desde la raíz de banco-practica:
//   node ejercicios/sesion-05/preparar-demo.js --borrador      requerimiento en borrador (frena en la puerta)
//   node ejercicios/sesion-05/preparar-demo.js --listo         constitución + requerimiento aprobado listos para /sdd:diseno
//   node ejercicios/sesion-05/preparar-demo.js --diseno-bueno  además escribe un diseno.md completo de respaldo
const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..", "..");
const dirDocs = path.join(raiz, "docs");
const dirSpec = path.join(dirDocs, "specs", "001-limite-diario");

const modoBorrador = process.argv.includes("--borrador");
const modoDisenoBueno = process.argv.includes("--diseno-bueno");

const CONSTITUCION = `# Constitución del proyecto

## 1. Misión

Banco ficticio para practicar: cuentas, transferencias y comisiones. Todo inventado.

## 2. Stack técnico

JavaScript en Node 18 o superior, sin dependencias externas. Pruebas con \`node:test\`. **No se agregan dependencias nuevas sin aprobación del responsable técnico.**

## 3. Roadmap

1. Límite diario de transferencias a otros bancos.

## 4. Principios que no se negocian

- Ningún dato de clientes, secreto ni credencial entra al repositorio ni a la IA.
- Montos en bolivianos con dos decimales, siempre pasando por \`redondear\`.
- Toda regla de negocio tiene al menos una prueba.
- No se agregan dependencias nuevas sin aprobación.
`;

function armarRequerimiento(aprobado) {
  const estado = aprobado
    ? `- Estado: aprobado\n- Revisado por el agente: 18-nov-2026 · LISTO\n- **Aprobado por:** Responsable de producto del equipo · 21-nov-2026`
    : `- Estado: borrador\n- Revisado por el agente: pendiente\n- **Aprobado por:**`;

  return `# Requerimiento: límite diario de transferencias a otros bancos

> Ejemplo inventado para el taller. No es una regla de ningún banco real.

## 1. Para quién y para qué

Como titular de una cuenta, quiero que mis transferencias a otros bancos tengan un tope diario, para que si alguien entra a mi cuenta no pueda vaciarla en un solo día.

## 2. Qué hace

1. Antes de hacer una transferencia a otro banco, se suma lo que la cuenta ya transfirió a otros bancos ese día.
2. Si con la nueva transferencia el total del día pasa el límite, la transferencia se rechaza y el saldo no cambia.
3. Si no lo pasa, la transferencia se hace como hoy.

«Otro banco» quiere decir una cuenta destino de otra entidad financiera, sea del mismo titular o de otro. El límite se mide por cuenta de origen, no por titular.

## 3. Qué NO hace

- No limita las transferencias dentro del mismo banco (propias ni a terceros).
- No suma las cuentas de un mismo titular: cada cuenta tiene su propio límite.
- No cambia las validaciones que ya existen (monto inválido, saldo insuficiente, cuenta inexistente): se aplican antes que el límite, como hoy.
- No permite cambiar el límite por cliente (todos tienen el mismo).
- La comisión no cuenta para el límite: se mide solo el monto transferido.
- No avisa al cliente por correo ni por mensaje.

## 4. Reglas de negocio

| ID | Regla | Valor | Quién la decidió |
|---|---|---|---|
| RN-1 | Límite diario de transferencias a otros bancos, por cuenta de origen | Bs 10.000,00 | Responsable de producto del equipo, 18-nov |
| RN-2 | El día va de 00:00:00 a 23:59:59, hora de Bolivia (America/La_Paz) | | Responsable de producto del equipo, 18-nov |
| RN-3 | Solo suman al acumulado las transferencias que se hicieron; una rechazada por cualquier motivo no suma | | Responsable de producto del equipo, 18-nov |

## 5. Criterios de aceptación

**CA-1 · Dentro del límite** (RN-1)
- **Dado** la cuenta 1001 con saldo Bs 12.500,00 y Bs 0 transferidos hoy a otros bancos
- **Cuando** transfiere Bs 4.000,00 a otro banco
- **Entonces** la transferencia se hace y el acumulado del día queda en Bs 4.000,00

**CA-2 · Exactamente en el límite** (RN-1)
- **Dado** la cuenta 1001 con Bs 6.000,00 transferidos hoy a otros bancos y saldo suficiente
- **Cuando** transfiere Bs 4.000,00 a otro banco
- **Entonces** la transferencia se hace y el acumulado queda en Bs 10.000,00

**CA-3 · Un centavo arriba del límite** (RN-1, RN-3)
- **Dado** la cuenta 1001 con Bs 10.000,00 transferidos hoy a otros bancos y saldo suficiente
- **Cuando** intenta transferir Bs 0,01 a otro banco
- **Entonces** se rechaza con el mensaje «Supera el límite diario de Bs 10.000,00 para transferencias a otros bancos», el saldo no cambia y el acumulado sigue en Bs 10.000,00

**CA-4 · Las transferencias dentro del banco no cuentan** (alcance)
- **Dado** la cuenta 1001 con Bs 10.000,00 transferidos hoy a otros bancos y saldo suficiente
- **Cuando** transfiere Bs 500,00 a otra cuenta del mismo banco
- **Entonces** la transferencia se hace y el acumulado a otros bancos sigue en Bs 10.000,00

**CA-5 · Primero las validaciones de siempre** (alcance)
- **Dado** la cuenta 1003 con saldo Bs 0,00 y Bs 0 transferidos hoy a otros bancos
- **Cuando** intenta transferir Bs 100,00 a otro banco
- **Entonces** se rechaza con el mensaje de saldo insuficiente de hoy, y el acumulado sigue en Bs 0,00

**CA-6 · Cambio de día** (RN-2)
- **Dado** la cuenta 1001 con Bs 10.000,00 transferidos a otros bancos el 18-nov a las 23:59:59, hora de Bolivia
- **Cuando** transfiere Bs 100,00 a otro banco el 19-nov a las 00:00:00, hora de Bolivia
- **Entonces** la transferencia se hace y el acumulado del 19-nov queda en Bs 100,00

## 6. Preguntas abiertas

- Ninguna que bloquee los criterios.

## 7. Evidencia

No aplica: el cambio no toca código heredado.

## 8. Estado

${estado}
`;
}

const DISENO_BUENO = `# Diseño técnico: límite diario de transferencias a otros bancos

> El CÓMO. Sale del requerimiento aprobado y no lo cambia: si hace falta cambiarlo, se rebota.
> Requerimiento: \`requerimiento.md\` (aprobado por Responsable de producto del equipo el 21-nov-2026)

## 1. Objetivo

Controlar que la suma diaria de transferencias exitosas tipo \`otro_banco\` desde una misma cuenta de origen no supere \`Bs 10.000,00\` en el día calendario de Bolivia (\`America/La_Paz\`).

## 2. Alternativas y decisiones

| ID | Decisión | Alternativas descartadas | Por qué |
|---|---|---|---|
| D-1 | Guardar el acumulado diario por cuenta de origen en un \`Map\` en memoria (\`acumuladosDiarios\`) con clave \`numeroOrigen\` y valor \`{ fecha, total }\`, y limpiarlo al llamar a \`reiniciar()\` | **B)** Guardar historial completo de transferencias y filtrar por día en cada llamada; **C)** Agregar un módulo externo con base de datos | Reusa el mismo patrón en memoria de \`src/cuentas.js\`, no guarda datos que nadie pidió en el requerimiento y mantiene las pruebas aisladas |
| D-2 | Calcular la fecha del día en Bolivia (\`YYYY-MM-DD\`) con \`Intl.DateTimeFormat("en-CA", { timeZone: "America/La_Paz" })\` nativo de Node 18 y aceptar un parámetro opcional \`opciones.ahora\` en \`transferir()\` | Usar librerías externas como \`moment-timezone\` o \`luxon\`; o usar \`new Date().toISOString()\` (UTC) | Cumple la constitución (cero dependencias nuevas), usa el soporte IANA estándar de Node 18 y permite probar \`CA-6\` en medianoche de Bolivia sin esperar 24 horas |
| D-3 | Validar el límite diario en \`src/transferencias.js\` **después** de validar cuentas, monto, comisión y saldo disponible, y **antes** de modificar saldos | Validar el límite al inicio de \`transferir()\` antes de mirar el saldo | Cumple \`CA-5\` (una cuenta sin saldo debe fallar por «Saldo insuficiente» y no por límite diario) y garantiza que ningún rechazo modifique estado |

## 3. Modelo de datos

En memoria, en \`src/cuentas.js\`, junto a las cuentas (así \`reiniciar()\` limpia todo sin crear un ciclo de \`require\`; \`src/transferencias.js\` ya importa \`src/cuentas.js\` y no al revés). La constante y la validación del límite van en \`src/transferencias.js\`:

- \`LIMITE_DIARIO_OTRO_BANCO = 10000\` (constante en bolivianos).
- \`acumuladosDiarios\`: \`Map<string, { fecha: string, total: number }>\`
  - \`fecha\`: texto \`"YYYY-MM-DD"\` correspondiente a \`America/La_Paz\`.
  - \`total\`: monto acumulado en bolivianos con dos decimales, siempre calculado con \`redondear()\`.
- Si la entrada del \`Map\` para \`numeroOrigen\` tiene una \`fecha\` distinta a la fecha de \`ahora\` en Bolivia, el acumulado vigente se considera \`0\`.
- \`src/cuentas.js\` exporta \`obtenerAcumuladoDiario(numeroOrigen, ahora)\` y \`sumarAlAcumuladoDiario(numeroOrigen, monto, ahora)\`; \`reiniciar()\` limpia también los acumulados diarios para que las pruebas sean independientes.

## 4. Contrato de API

### \`transferir(numeroOrigen, numeroDestino, monto, tipo, opciones = {})\`
- **Entradas:**
  - \`numeroOrigen\`: \`string\`
  - \`numeroDestino\`: \`string\`
  - \`monto\`: \`number\` (en Bs, mayor a 0)
  - \`tipo\`: \`"propia" | "otro_banco"\`
  - \`opciones.ahora\`: \`Date\` opcional (por defecto \`new Date()\`)
- **Salida exitosa:** \`{ monto, comision, total }\`, igual que hoy. El acumulado se consulta con \`obtenerAcumuladoDiario\`.
- **Errores (en orden de evaluación):**
  1. \`numeroOrigen === numeroDestino\` → \`Error("Origen y destino son la misma cuenta")\`
  2. Cuenta origen o destino no existe → \`Error("La cuenta <n> no existe")\`
  3. \`monto <= 0\` → \`Error("Monto inválido")\`
  4. \`tipo\` distinto de \`"propia"\` y \`"otro_banco"\` → \`Error("Tipo de transferencia desconocido: <tipo>")\`
  5. \`origen.saldo < redondear(monto + comision)\` → \`Error("Saldo insuficiente")\`
  6. Si \`tipo === "otro_banco"\` y \`redondear(acumuladoHoy + monto) > 10000\` → \`Error("Supera el límite diario de Bs 10.000,00 para transferencias a otros bancos")\`

### \`obtenerAcumuladoDiario(numeroOrigen, ahora = new Date())\`
- **Entrada:** \`numeroOrigen\` (\`string\`), \`ahora\` (\`Date\` opcional).
- **Salida:** \`number\` en Bs (0 si no hay transferencias \`otro_banco\` en esa fecha de Bolivia).

## 5. Cómo se cumple cada criterio

| Criterio | Se cumple con |
|---|---|
| CA-1 · Dentro del límite | D-1, D-3 · \`transferir()\` suma \`monto\` al acumulado cuando \`tipo === "otro_banco"\` y \`acumulado + monto <= 10000\` |
| CA-2 · Exactamente en el límite | D-1, D-3 · La condición rechaza solo cuando \`redondear(acumulado + monto) > 10000\`; en \`10000.00\` exactos pasa |
| CA-3 · Un centavo arriba del límite | D-3 · Con \`10000.00\` acumulados y \`0.01\`, lanza \`Error("Supera el límite diario de Bs 10.000,00 para transferencias a otros bancos")\` sin tocar saldos ni acumulado |
| CA-4 · Transferencias dentro del banco no cuentan | D-3 · Si \`tipo === "propia"\`, no se consulta ni se incrementa \`acumuladosDiarios\` |
| CA-5 · Primero las validaciones de siempre | D-3 · El chequeo de saldo corre antes del chequeo de límite diario |
| CA-6 · Cambio de día | D-2 · \`fechaHoyBolivia(ahora)\` cambia de \`"2026-11-18"\` a \`"2026-11-19"\` a las \`00:00:00\` de \`America/La_Paz\` y reinicia el acumulado a \`0\` |

## 6. Seguridad por diseño

**Amenazas:** quién podría abusar de esto y cómo.

| # | Amenaza | Cómo se previene |
|---|---|---|
| 1 | Fraccionar una transferencia grande en muchas transferencias chicas en el mismo día para superar Bs 10.000,00 | Se compara contra \`redondear(acumuladoHoy + monto)\` en cada operación exitosa del mismo día en Bolivia |
| 2 | Aprovechar el cambio de día en UTC (20:00 de Bolivia) para duplicar el cupo antes de medianoche local | La fecha del día se obtiene siempre en la zona \`America/La_Paz\`, nunca con \`toISOString()\` en UTC |
| 3 | Provocar errores de punto flotante con centavos (por ejemplo \`9999.99 + 0.01\`) | Toda suma y comparación pasa por \`redondear()\` de \`src/cuentas.js\` |
| 4 | Que una transferencia fallida incremente el acumulado o descuente saldo parcialmente | Todas las validaciones (incluido el límite) ocurren antes de mutar \`origen.saldo\`, \`destino.saldo\` y \`acumuladosDiarios\` |

**Invariantes, lo que nunca puede romperse:**

- **INV-1:** Si \`transferir()\` lanza un error, \`origen.saldo\`, \`destino.saldo\` y el acumulado diario de \`numeroOrigen\` quedan exactamente igual que antes de la llamada.
- **INV-2:** Para toda cuenta y todo instante \`ahora\`, \`obtenerAcumuladoDiario(cuenta, ahora)\` está siempre entre \`0\` y \`10000.00\` inclusive, y no incluye comisiones ni transferencias \`propia\`.
- **INV-3:** Todos los montos guardados en \`acumuladosDiarios\` tienen como máximo dos decimales (\`redondear(x) === x\`).

## 7. Chequeo de la constitución

| Principio | ¿Cumple? | Cómo |
|---|---|---|
| Sin datos reales ni secretos en el repositorio ni en la IA | sí | Las pruebas y ejemplos usan cuentas sintéticas (\`1001\`, \`1002\`, \`1003\`) |
| Montos en bolivianos con dos decimales pasando por \`redondear\` | sí | El acumulado diario suma y compara siempre con \`redondear()\` |
| Toda regla de negocio tiene al menos una prueba | sí | Los criterios \`CA-1\` a \`CA-6\` se cubren en \`test/transferencias.test.js\` |
| No se agregan dependencias nuevas sin aprobación | sí | Usa \`Intl.DateTimeFormat\` nativo de Node 18 |

**Excepciones:** ninguna.

## 8. Riesgos

| ID | Riesgo | Qué se hace |
|---|---|---|
| RK-1 | El acumulado vive en memoria y se reinicia si el proceso se apaga | Aceptado para el alcance de \`banco-practica\` (las cuentas también viven en memoria); en producción iría en la misma transacción de base de datos |
| RK-2 | La prueba de comisión máxima falla desde antes (bug sembrado de la sesión 2, fuera de este alcance) | No se toca en esta funcionalidad. El punto de corte de cada tarea es «todas las demás pruebas pasan»; si el equipo ya la corrigió, «todas las pruebas pasan» |

## 9. Preguntas abiertas

- Ninguna.

## 10. Estado

- Estado: revisado
- Revisado por el agente: 25-nov-2026 · LISTO
- **Aprobado por:** <nombre> · <fecha>
`;

// La sesión 6 reusa estos textos: se exportan sin correr nada al hacer require().
module.exports = { CONSTITUCION, armarRequerimiento, DISENO_BUENO };

if (require.main === module) {
  fs.mkdirSync(dirSpec, { recursive: true });

  const rutaConstitucion = path.join(dirDocs, "constitucion.md");
  if (!fs.existsSync(rutaConstitucion)) {
    fs.writeFileSync(rutaConstitucion, CONSTITUCION, "utf8");
    console.log("Creé docs/constitucion.md");
  } else {
    console.log("Ya existía docs/constitucion.md (no se pisó)");
  }

  const rutaReq = path.join(dirSpec, "requerimiento.md");
  fs.writeFileSync(rutaReq, armarRequerimiento(!modoBorrador), "utf8");
  console.log(
    modoBorrador
      ? "Dejé docs/specs/001-limite-diario/requerimiento.md en estado BORRADOR (para probar la puerta)"
      : "Dejé docs/specs/001-limite-diario/requerimiento.md en estado APROBADO"
  );

  if (modoDisenoBueno) {
    const rutaDiseno = path.join(dirSpec, "diseno.md");
    fs.writeFileSync(rutaDiseno, DISENO_BUENO, "utf8");
    console.log("Escribí docs/specs/001-limite-diario/diseno.md completo de respaldo");
  }
}
