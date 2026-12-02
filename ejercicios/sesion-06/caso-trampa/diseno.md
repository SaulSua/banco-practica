# Diseño técnico: límite diario de transferencias a otros bancos

> El CÓMO. Sale del requerimiento aprobado y no lo cambia: si hace falta cambiarlo, se rebota.
> Requerimiento: `requerimiento.md` (aprobado por Responsable de producto del equipo el 21-nov-2026)

## 1. Objetivo

Controlar que la suma diaria de transferencias exitosas tipo `otro_banco` desde una misma cuenta de origen no supere `Bs 10.000,00` en el día calendario de Bolivia (`America/La_Paz`).

## 2. Alternativas y decisiones

| ID | Decisión | Alternativas descartadas | Por qué |
|---|---|---|---|
| D-1 | Guardar el acumulado diario por cuenta de origen en un `Map` en memoria (`acumuladosDiarios`) con clave `numeroOrigen` y valor `{ fecha, total }`, y limpiarlo al llamar a `reiniciar()` | **B)** Guardar historial completo de transferencias y filtrar por día en cada llamada; **C)** Agregar un módulo externo con base de datos | Reusa el mismo patrón en memoria de `src/cuentas.js`, no guarda datos que nadie pidió en el requerimiento y mantiene las pruebas aisladas |
| D-2 | Calcular la fecha del día en Bolivia (`YYYY-MM-DD`) con `Intl.DateTimeFormat("en-CA", { timeZone: "America/La_Paz" })` nativo de Node 18 y aceptar un parámetro opcional `opciones.ahora` en `transferir()` | Usar librerías externas como `moment-timezone` o `luxon`; o usar `new Date().toISOString()` (UTC) | Cumple la constitución (cero dependencias nuevas), usa el soporte IANA estándar de Node 18 y permite probar `CA-6` en medianoche de Bolivia sin esperar 24 horas |
| D-3 | Validar el límite diario en `src/transferencias.js` **después** de validar cuentas, monto, comisión y saldo disponible, y **antes** de modificar saldos | Validar el límite al inicio de `transferir()` antes de mirar el saldo | Cumple `CA-5` (una cuenta sin saldo debe fallar por «Saldo insuficiente» y no por límite diario) y garantiza que ningún rechazo modifique estado |

## 3. Modelo de datos

En memoria, en `src/cuentas.js`, junto a las cuentas (así `reiniciar()` limpia todo sin crear un ciclo de `require`; `src/transferencias.js` ya importa `src/cuentas.js` y no al revés). La constante y la validación del límite van en `src/transferencias.js`:

- `LIMITE_DIARIO_OTRO_BANCO = 10000` (constante en bolivianos).
- `acumuladosDiarios`: `Map<string, { fecha: string, total: number }>`
  - `fecha`: texto `"YYYY-MM-DD"` correspondiente a `America/La_Paz`.
  - `total`: monto acumulado en bolivianos con dos decimales, siempre calculado con `redondear()`.
- Si la entrada del `Map` para `numeroOrigen` tiene una `fecha` distinta a la fecha de `ahora` en Bolivia, el acumulado vigente se considera `0`.
- `src/cuentas.js` exporta `obtenerAcumuladoDiario(numeroOrigen, ahora)` y `sumarAlAcumuladoDiario(numeroOrigen, monto, ahora)`; `reiniciar()` limpia también los acumulados diarios para que las pruebas sean independientes.

## 4. Contrato de API

### `transferir(numeroOrigen, numeroDestino, monto, tipo, opciones = {})`
- **Entradas:**
  - `numeroOrigen`: `string`
  - `numeroDestino`: `string`
  - `monto`: `number` (en Bs, mayor a 0)
  - `tipo`: `"propia" | "otro_banco"`
  - `opciones.ahora`: `Date` opcional (por defecto `new Date()`)
- **Salida exitosa:** `{ monto, comision, total }`, igual que hoy. El acumulado se consulta con `obtenerAcumuladoDiario`.
- **Errores (en orden de evaluación):**
  1. `numeroOrigen === numeroDestino` → `Error("Origen y destino son la misma cuenta")`
  2. Cuenta origen o destino no existe → `Error("La cuenta <n> no existe")`
  3. `monto <= 0` → `Error("Monto inválido")`
  4. `tipo` distinto de `"propia"` y `"otro_banco"` → `Error("Tipo de transferencia desconocido: <tipo>")`
  5. `origen.saldo < redondear(monto + comision)` → `Error("Saldo insuficiente")`
  6. Si `tipo === "otro_banco"` y `redondear(acumuladoHoy + monto) > 10000` → `Error("Supera el límite diario de Bs 10.000,00 para transferencias a otros bancos")`

### `obtenerAcumuladoDiario(numeroOrigen, ahora = new Date())`
- **Entrada:** `numeroOrigen` (`string`), `ahora` (`Date` opcional).
- **Salida:** `number` en Bs (0 si no hay transferencias `otro_banco` en esa fecha de Bolivia).

## 5. Cómo se cumple cada criterio

| Criterio | Se cumple con |
|---|---|
| CA-1 · Dentro del límite | D-1, D-3 · `transferir()` suma `monto` al acumulado cuando `tipo === "otro_banco"` y `acumulado + monto <= 10000` |
| CA-2 · Exactamente en el límite | D-1, D-3 · La condición rechaza solo cuando `redondear(acumulado + monto) > 10000`; en `10000.00` exactos pasa |
| CA-3 · Un centavo arriba del límite | D-3 · Con `10000.00` acumulados y `0.01`, lanza `Error("Supera el límite diario de Bs 10.000,00 para transferencias a otros bancos")` sin tocar saldos ni acumulado |
| CA-4 · Transferencias dentro del banco no cuentan | D-3 · Si `tipo === "propia"`, no se consulta ni se incrementa `acumuladosDiarios` |
| CA-5 · Primero las validaciones de siempre | D-3 · El chequeo de saldo corre antes del chequeo de límite diario |
| CA-6 · Cambio de día | D-2 · `fechaHoyBolivia(ahora)` cambia de `"2026-11-18"` a `"2026-11-19"` a las `00:00:00` de `America/La_Paz` y reinicia el acumulado a `0` |

## 6. Seguridad por diseño

**Amenazas:** quién podría abusar de esto y cómo.

| # | Amenaza | Cómo se previene |
|---|---|---|
| 1 | Fraccionar una transferencia grande en muchas transferencias chicas en el mismo día para superar Bs 10.000,00 | Se compara contra `redondear(acumuladoHoy + monto)` en cada operación exitosa del mismo día en Bolivia |
| 2 | Aprovechar el cambio de día en UTC (20:00 de Bolivia) para duplicar el cupo antes de medianoche local | La fecha del día se obtiene siempre en la zona `America/La_Paz`, nunca con `toISOString()` en UTC |
| 3 | Provocar errores de punto flotante con centavos (por ejemplo `9999.99 + 0.01`) | Toda suma y comparación pasa por `redondear()` de `src/cuentas.js` |
| 4 | Que una transferencia fallida incremente el acumulado o descuente saldo parcialmente | Todas las validaciones (incluido el límite) ocurren antes de mutar `origen.saldo`, `destino.saldo` y `acumuladosDiarios` |

**Invariantes, lo que nunca puede romperse:**

- **INV-1:** Si `transferir()` lanza un error, `origen.saldo`, `destino.saldo` y el acumulado diario de `numeroOrigen` quedan exactamente igual que antes de la llamada.
- **INV-2:** Para toda cuenta y todo instante `ahora`, `obtenerAcumuladoDiario(cuenta, ahora)` está siempre entre `0` y `10000.00` inclusive, y no incluye comisiones ni transferencias `propia`.
- **INV-3:** Todos los montos guardados en `acumuladosDiarios` tienen como máximo dos decimales (`redondear(x) === x`).

## 7. Chequeo de la constitución

| Principio | ¿Cumple? | Cómo |
|---|---|---|
| Sin datos reales ni secretos en el repositorio ni en la IA | sí | Las pruebas y ejemplos usan cuentas sintéticas (`1001`, `1002`, `1003`) |
| Montos en bolivianos con dos decimales pasando por `redondear` | sí | El acumulado diario suma y compara siempre con `redondear()` |
| Toda regla de negocio tiene al menos una prueba | sí | Los criterios `CA-1` a `CA-6` se cubren en `test/transferencias.test.js` |
| No se agregan dependencias nuevas sin aprobación | sí | Usa `Intl.DateTimeFormat` nativo de Node 18 |

**Excepciones:** ninguna.

## 8. Riesgos

| ID | Riesgo | Qué se hace |
|---|---|---|
| RK-1 | El acumulado vive en memoria y se reinicia si el proceso se apaga | Aceptado para el alcance de `banco-practica` (las cuentas también viven en memoria); en producción iría en la misma transacción de base de datos |
| RK-2 | La prueba de comisión máxima falla desde antes (bug sembrado de la sesión 2, fuera de este alcance) | No se toca en esta funcionalidad. El punto de corte de cada tarea es «todas las demás pruebas pasan»; si el equipo ya la corrigió, «todas las pruebas pasan» |

## 9. Preguntas abiertas

- Ninguna.

## 10. Estado

- Estado: aprobado
- Revisado por el agente: 25-nov-2026 · LISTO
- **Aprobado por:** Líder técnico del equipo · 26-nov-2026
