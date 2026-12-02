# Tareas: límite diario de transferencias a otros bancos

> Requerimiento: `requerimiento.md` · Diseño: `diseno.md` (aprobado por Líder técnico del equipo el 26-nov-2026)

## Tareas

### T-1 · Todo el control del consumo diario

- **Cubre:** CA-1, CA-2, CA-3
- **Prueba primero:** `test/limite.test.js › el consumo diario no pasa de Bs 5.000,00`
- **Archivos:** `src/transferencias.js`, `src/cuentas.js`, `src/comisiones.js`, `src/heredado/extracto.js`, `test/`
- **Qué hace:** guarda el consumo diario, lo valida al inicio de `transferir()`, ordena el código de comisiones y de paso arregla el extracto.
- **Depende de:** T-3
- **Estado:** pendiente

### T-2 · Transferencias propias fuera del límite

- **Cubre:** CA-4
- **Prueba primero:** se prueba a mano al final.
- **Archivos:** `src/transferencias.js`
- **Depende de:** T-1
- **Estado:** pendiente

### T-3 · Fecha de Bolivia

- **Cubre:** CA-6
- **Prueba primero:** `test/transferencias.test.js › la fecha cambia a medianoche de Bolivia`
- **Archivos:** `src/transferencias.js`
- **Depende de:** ninguna
- **Estado:** pendiente

### T-4 · Aviso al cliente cuando llega al límite

- **Cubre:** ninguno
- **Prueba primero:** `test/avisos.test.js › manda un correo y un mensaje cuando el consumo llega al tope`
- **Archivos:** `src/avisos.js` (nuevo)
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
