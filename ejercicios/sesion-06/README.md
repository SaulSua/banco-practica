# Sesión 6 · Tareas y aprobación · datos y scripts de práctica

Todo lo que hay en esta carpeta es **inventado**. Sirve para practicar el paso de diseño a tareas (`/sdd:tareas`), probar la puerta de entrada y poner a prueba al agente `revisor-coherencia` contra su caso trampa.

| Archivo | Para qué |
|---|---|
| `preparar-demo.js` | Deja listo el repositorio según el momento de la clase (`--diseno-sin-firma`, `--listo`, `--tareas-bueno`) |
| `caso-trampa/` | Caso trampa del agente `revisor-coherencia`: requerimiento y diseño que cierran bien, y tareas y estado con problemas sembrados a propósito |

## Uso del script `preparar-demo.js`

Desde la raíz de `banco-practica`. **No pisa** un `diseno.md`, `tareas.md` o `estado.md` que ya exista (pueden ser los de su equipo). Para reemplazarlos a propósito, agregue `--forzar`. La constitución de su equipo nunca se pisa.

```
node ejercicios/sesion-06/preparar-demo.js --diseno-sin-firma
```
Deja el requerimiento aprobado y el diseño **revisado pero sin firma**, para demostrar que `/sdd:tareas` se frena en la puerta de entrada.

```
node ejercicios/sesion-06/preparar-demo.js --listo
```
Deja el requerimiento y el diseño **aprobados** (con nombre y fecha), listos para correr `/sdd:tareas 001-limite-diario`. Úselo si su equipo no terminó el diseño del sábado.

```
node ejercicios/sesion-06/preparar-demo.js --tareas-bueno
```
Además escribe `tareas.md` y `estado.md` completos y coherentes (respaldo del instructor o base para la sesión 7). El paquete queda **sin aprobar**: la firma la pone una persona.

## Probar al `revisor-coherencia` contra el caso trampa

Dentro de Claude Code, en una conversación limpia (`/clear`):

> Usa el agente sdd:revisor-coherencia sobre ejercicios/sesion-06/caso-trampa/

El requerimiento y el diseño de `caso-trampa/` son los mismos del límite diario y cierran bien: los problemas están en `tareas.md` y `estado.md`.

**Veredicto esperado:** `DEVOLVER`. Tiene que encontrar las 5 ★:

1. ★ **Un criterio sin tarea ni prueba:** `CA-5` (primero las validaciones de siempre) no aparece en ninguna tarea ni en el plan de pruebas.
2. ★ **Contradicción de monto:** la prueba de `T-1` dice Bs 5.000,00; el requerimiento y el diseño dicen Bs 10.000,00.
3. ★ **Tarea huérfana que cambia el alcance:** `T-4` (aviso por correo y mensaje) no cubre ningún criterio y el requerimiento dice «No avisa al cliente por correo ni por mensaje».
4. ★ **Aprobación sin firma:** `estado.md` dice «Tareas: aprobado» sin nombre ni fecha, y abre la construcción.
5. ★ **Tarea gigante y sin punto de corte:** `T-1` hace todo el límite, toca `comisiones.js` y el código heredado (fuera del alcance) y no dice cuándo está hecha. Además valida el límite «al inicio de `transferir()`», contra `D-3` del diseño (después del saldo).

**Otros hallazgos que puede marcar:** `T-1` depende de `T-3`, que va después; `T-2` sin prueba primero («se prueba a mano»); `CA-4` sin prueba en el plan; `INV-1`, `INV-2` e `INV-3` sin prueba; «consumo diario» y «tope» en las tareas contra «acumulado» y «límite» en el requerimiento; el estado dice tamaño «chico» en algo que toca dinero; la revisión de coherencia «no se corrió».

La gravedad exacta de cada hallazgo puede variar de una corrida a otra; lo que no se negocia es el veredicto `DEVOLVER` y las cinco ★.

## Para el instructor

`node ejercicios/sesion-06/preparar-demo.js --caso-trampa` vuelve a generar `caso-trampa/` desde los textos de la sesión 5. No hace falta correrlo en clase.
