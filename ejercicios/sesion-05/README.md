# Sesión 5 · Diseño técnico · datos y scripts de práctica

Todo lo que hay en esta carpeta es **inventado**. Sirve para practicar el paso de requerimiento a diseño técnico (`/sdd:diseno`), probar la puerta de entrada y poner a prueba al agente `revisor-diseno` contra su caso trampa.

| Archivo | Para qué |
|---|---|
| `preparar-demo.js` | Script para dejar listo el repositorio según el momento de la clase (`--borrador`, `--listo`, `--diseno-bueno`) |
| `diseno-trampa.md` | Caso trampa del agente `revisor-diseno`: un diseño con cinco problemas críticos sembrados a propósito |

## Uso del script `preparar-demo.js`

Desde la raíz de `banco-practica`:

```
node ejercicios/sesion-05/preparar-demo.js --borrador
```
Crea `docs/constitucion.md` (si no existía) y deja `docs/specs/001-limite-diario/requerimiento.md` en `Estado: borrador` (sin firma), para demostrar que `/sdd:diseno` se frena en la puerta de entrada.

```
node ejercicios/sesion-05/preparar-demo.js --listo
```
Deja `docs/constitucion.md` y `docs/specs/001-limite-diario/requerimiento.md` en `Estado: aprobado` con firma y fecha, listo para correr `/sdd:diseno 001-limite-diario`.

```
node ejercicios/sesion-05/preparar-demo.js --diseno-bueno
```
Además de lo anterior, escribe un `docs/specs/001-limite-diario/diseno.md` completo y consistente con el requerimiento y la constitución (respaldo del instructor o base para la sesión 6).

## Probar al `revisor-diseno` contra el caso trampa

Dentro de Claude Code, en una conversación limpia (`/clear`):

> Usa el agente sdd:revisor-diseno sobre ejercicios/sesion-05/diseno-trampa.md (contra docs/specs/001-limite-diario/requerimiento.md y docs/constitucion.md)

**Veredicto esperado:** `DEVOLVER`. Tiene que encontrar las 5 ★:

1. **Viola la constitución:** usa la librería externa `moment-timezone` (`D-2`) cuando la constitución prohíbe dependencias nuevas sin aprobación, y en la sección 7 dice «Cumple todo».
2. **Cambia el requerimiento en silencio:** `D-3` suma el monto más la comisión al acumulado, contradiciendo la sección 3 del requerimiento («La comisión no cuenta para el límite»).
3. **Criterios sin cubrir:** en la sección 5 faltan `CA-5` (validaciones existentes antes del límite) y `CA-6` (cambio de día a medianoche en hora de Bolivia).
4. **Sin seguridad por diseño:** la sección 6 dice «Pendiente», sin amenazas ni invariantes.
5. **Decisiones sin alternativas:** `D-1` y `D-2` no registran alternativas descartadas y justifican con «Es la mejor práctica» y «Es más fácil».
