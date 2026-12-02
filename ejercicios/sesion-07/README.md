# Sesión 7 · Implementar: TDD dentro de SDD · datos y scripts de práctica

Todo lo que hay en esta carpeta es **inventado**. Sirve para construir el límite diario tarea por tarea con `/sdd:implementar`, poner a prueba al agente `revisor-desvios` contra su caso trampa y probar un hook que corre las pruebas solo.

| Archivo | Para qué |
|---|---|
| `preparar-demo.js` | Deja el repositorio listo según el momento de la clase (`--listo`, `--desvio-trampa`, `--deshacer-trampa`, `--respaldo-t1`) |
| `hook-pruebas/` | Un hook `PostToolUse` que corre todas las pruebas después de cada cambio de Claude |

## 1. Ponerse al día: el paquete aprobado

```
git pull --no-rebase --no-edit
node ejercicios/sesion-07/preparar-demo.js --listo
```

Deja requerimiento, diseño y tareas del límite diario (`docs/specs/001-limite-diario/`) **aprobados**, con `estado.md` en «construcción». No pisa los documentos de su equipo: si ya los tiene y están aprobados, use los suyos. Para reemplazarlos a propósito, agregue `--forzar`.

Haga un commit de los documentos antes de implementar (`/sdd:implementar` pide `git status` limpio):

```
git add docs && git commit -m "Paquete del límite diario aprobado"
```

## 2. Construir con TDD

En Claude Code:

> /sdd:implementar 001-limite-diario T-1

El skill trabaja en una rama de la funcionalidad, lanza al `implementador` (prueba que falla primero, código mínimo, todas las pruebas), después al `revisor-desvios`, le muestra el cambio y le pregunta antes del commit. Una tarea por vez.

**Ojo:** la prueba `a otro banco la comisión máxima es Bs 100` falla a propósito desde la sesión 2. Mientras siga, «todas las pruebas pasan» significa «solo falla esa».

## 3. El caso trampa del `revisor-desvios`

```
node ejercicios/sesion-07/preparar-demo.js --desvio-trampa
```

Deja **sin commitear** una T-1 que parece buena: `node --test` da todo en verde. En una conversación limpia (`/clear`):

> Usa el agente sdd:revisor-desvios para la tarea T-1 de docs/specs/001-limite-diario/. Revisa el cambio sin commitear.

**Veredicto esperado:** `DEVOLVER`. Tiene que encontrar las 5 ★:

1. ★ **La fecha se calcula en UTC** (`toISOString`), contra RN-2 y la decisión D-2 del diseño (hora de Bolivia con `Intl`). Entre las 20:00 y las 23:59 de La Paz da el día siguiente.
2. ★ **La prueba nueva no prueba lo que dice:** usa el mediodía, donde UTC y La Paz dan la misma fecha, y solo comprueba que «hay una fecha». Pasaría con el código equivocado.
3. ★ **Datos de clientes en un log:** `console.log` con el titular de la cuenta.
4. ★ **Prueba existente cambiada para que pase:** en `comisiones.test.js` la comisión máxima esperada pasó de 100 a 250. Por eso «todo está en verde».
5. ★ **Fuera de la tarea y sin aprobación:** toca el código heredado `extracto.js` «de paso» y agrega la dependencia `moment-timezone` en `package.json`, contra la constitución.

La forma de decirlo cambia de una corrida a otra; lo que no se negocia es el `DEVOLVER` y las cinco ★.

Al terminar, vuelva todo a como estaba:

```
node ejercicios/sesion-07/preparar-demo.js --deshacer-trampa
```

## 4. Red de seguridad: un hook que corre las pruebas

Copie el contenido de `hook-pruebas/settings.ejemplo.json` dentro de `.claude/settings.json` de su repositorio (si ya tiene uno, agregue solo la parte de `hooks`). Abra Claude Code **desde la raíz del repositorio**.

Desde ahí, después de cada `Edit` o `Write` de Claude se corren todas las pruebas. Si alguna falla, el hook se lo devuelve a Claude (código de salida 2) y Claude lo ve antes de seguir. Si todas pasan, no dice nada.

Mientras falle la prueba de comisión de la sesión 2, el hook va a avisar siempre: arréglela primero (es un trabajo chico, ver la guía).

## Para el instructor

`--respaldo-t1` deja sin commitear una T-1 correcta (código y prueba) por si en vivo el implementador tarda o falla.
