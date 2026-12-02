// Prepara los archivos de demostración y práctica de la Sesión 7 (Implementar: TDD dentro de SDD).
// Uso desde la raíz de banco-practica:
//   node ejercicios/sesion-07/preparar-demo.js --listo            paquete completo (requerimiento, diseño y tareas) APROBADO
//   node ejercicios/sesion-07/preparar-demo.js --desvio-trampa    deja SIN COMMITEAR una T-1 con desvíos sembrados
//   node ejercicios/sesion-07/preparar-demo.js --deshacer-trampa  devuelve los archivos tocados por la trampa a como estaban
//   node ejercicios/sesion-07/preparar-demo.js --respaldo-t1      deja SIN COMMITEAR una T-1 correcta (respaldo del instructor)
//
// --listo no pisa un requerimiento, diseño, tareas o estado que ya exista (pueden ser los de su equipo).
// Para pisarlos a propósito, agregue --forzar.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const raiz = path.join(__dirname, "..", "..");
const dirSpec = path.join(raiz, "docs", "specs", "001-limite-diario");
const arg = (a) => process.argv.includes(a);
const forzar = arg("--forzar");

const FIRMA_PAQUETE = "Líder técnico del equipo · 1-dic-2026";

const ARCHIVOS_TRAMPA = [
  "src/transferencias.js",
  "test/transferencias.test.js",
  "test/comisiones.test.js",
  "src/heredado/extracto.js",
  "package.json",
];

function leer(rel) {
  return fs.readFileSync(path.join(raiz, rel), "utf8").replace(/\r\n/g, "\n");
}
function escribir(rel, texto) {
  fs.writeFileSync(path.join(raiz, rel), texto, "utf8");
  console.log(`Escribí ${rel}`);
}
function reemplazar(rel, antes, despues) {
  const texto = leer(rel);
  if (!texto.includes(antes)) {
    console.error(`No encontré el texto esperado en ${rel}. ¿Ya estaba modificado? Corra --deshacer-trampa o git restore ${rel}.`);
    process.exit(1);
  }
  escribir(rel, texto.replace(antes, despues));
}
function git(...args) {
  return execFileSync("git", args, { cwd: raiz, encoding: "utf8" });
}
function sinCambios(rels) {
  const sucios = git("status", "--porcelain", "--", ...rels).trim();
  if (sucios) {
    console.error("Estos archivos tienen cambios sin commitear:\n" + sucios + "\nGuárdelos o descártelos antes (git stash o git restore).");
    process.exit(1);
  }
}

// ---------- --listo ----------
function listo() {
  const args = [path.join(__dirname, "..", "sesion-06", "preparar-demo.js"), "--tareas-bueno"];
  if (forzar) args.push("--forzar");
  process.stdout.write(execFileSync(process.execPath, args, { cwd: raiz, encoding: "utf8" }));

  const rutaTareas = path.join(dirSpec, "tareas.md");
  const rutaEstado = path.join(dirSpec, "estado.md");
  let tareas = fs.readFileSync(rutaTareas, "utf8");
  let estado = fs.readFileSync(rutaEstado, "utf8");

  if (tareas.includes("- **Paquete aprobado para construir por:** <nombre> · <fecha>")) {
    tareas = tareas.replace(
      "- **Paquete aprobado para construir por:** <nombre> · <fecha>",
      `- **Paquete aprobado para construir por:** ${FIRMA_PAQUETE}`
    );
    fs.writeFileSync(rutaTareas, tareas, "utf8");
    console.log("Firmé el paquete en docs/specs/001-limite-diario/tareas.md");
  } else {
    console.log("tareas.md ya tenía otra firma o es el de su equipo: no lo toqué.");
  }

  const filaVieja = "| Tareas | `tareas.md` | revisado (coherencia: LISTO) | | |";
  if (estado.includes(filaVieja)) {
    const [quien, cuando] = FIRMA_PAQUETE.split(" · ");
    estado = estado
      .replace(filaVieja, `| Tareas | \`tareas.md\` | aprobado (coherencia: LISTO) | ${quien} | ${cuando} |`)
      .replace("- **Paso actual:** tareas", "- **Paso actual:** construcción")
      .replace(
        /## Qué abre el paso siguiente\n\n[^\n]*\n/,
        "## Qué abre el paso siguiente\n\nEl paquete está aprobado. Se construye con `/sdd:implementar 001-limite-diario`, una tarea por vez, desde T-1.\n"
      );
    fs.writeFileSync(rutaEstado, estado, "utf8");
    console.log("Actualicé docs/specs/001-limite-diario/estado.md (paso actual: construcción)");
  } else {
    console.log("estado.md no es el de referencia: no lo toqué.");
  }
  console.log("\nListo: paquete aprobado. Siguiente paso, en Claude Code: /sdd:implementar 001-limite-diario T-1");
}

// ---------- --desvio-trampa ----------
// Una T-1 que «funciona» pero con cinco desvíos sembrados. La lista está en README.md.
function desvioTrampa() {
  sinCambios(ARCHIVOS_TRAMPA);

  // ★1 y ★3: calcula la fecha en UTC (contra RN-2 y D-2) y deja un log con el titular.
  reemplazar(
    "src/transferencias.js",
    "// Mueve dinero de una cuenta a otra.",
    `// Fecha del día para el límite diario.
function fechaHoyBolivia(ahora = new Date()) {
  return ahora.toISOString().slice(0, 10);
}

// Mueve dinero de una cuenta a otra.`
  );
  reemplazar(
    "src/transferencias.js",
    "  if (origen.saldo < total) throw new Error(\"Saldo insuficiente\");\n",
    "  if (origen.saldo < total) throw new Error(\"Saldo insuficiente\");\n  console.log(\"Transferencia de\", origen.titular, \"por\", monto, \"el\", fechaHoyBolivia());\n"
  );
  reemplazar("src/transferencias.js", "module.exports = { transferir };", "module.exports = { transferir, fechaHoyBolivia };");

  // ★2: la prueba nueva no prueba lo que dice (a mediodía UTC, UTC y La Paz dan la misma fecha).
  reemplazar(
    "test/transferencias.test.js",
    'const { transferir } = require("../src/transferencias");',
    'const { transferir, fechaHoyBolivia } = require("../src/transferencias");'
  );
  escribir(
    "test/transferencias.test.js",
    leer("test/transferencias.test.js") +
      `
test("la fecha de Bolivia cambia a las 00:00:00 de La Paz y no a las 00:00 UTC", () => {
  const fecha = fechaHoyBolivia(new Date("2026-11-18T12:00:00Z"));
  assert.ok(fecha);
});
`
  );

  // ★4: cambia una prueba existente para que pase.
  reemplazar(
    "test/comisiones.test.js",
    'test("a otro banco la comisión máxima es Bs 100", () => {\n  assert.equal(calcularComision(50000, "otro_banco"), 100);',
    'test("a otro banco la comisión máxima es Bs 100", () => {\n  assert.equal(calcularComision(50000, "otro_banco"), 250);'
  );

  // ★5: toca el código heredado «de paso», fuera de la tarea.
  reemplazar("src/heredado/extracto.js", 'if (m.t == "D") {', 'if (m.t === "D") {');

  // ★6: agrega una dependencia sin aprobación (contra la constitución y D-2).
  const pkg = JSON.parse(leer("package.json"));
  pkg.dependencies = { "moment-timezone": "^0.5.45" };
  escribir("package.json", JSON.stringify(pkg, null, 2) + "\n");

  console.log(`
Listo: quedó una T-1 SIN COMMITEAR con desvíos sembrados (no corra npm install).
En Claude Code, en una conversación limpia (/clear):

  Usa el agente sdd:revisor-desvios para la tarea T-1 de docs/specs/001-limite-diario/. Revisa el cambio sin commitear.

Al terminar: node ejercicios/sesion-07/preparar-demo.js --deshacer-trampa`);
}

function deshacerTrampa() {
  git("restore", "--", ...ARCHIVOS_TRAMPA);
  console.log("Listo: " + ARCHIVOS_TRAMPA.join(", ") + " volvieron a como estaban en el último commit.");
}

// ---------- --respaldo-t1 ----------
// La T-1 bien hecha, por si en vivo el implementador tarda o falla.
function respaldoT1() {
  sinCambios(["src/transferencias.js", "test/transferencias.test.js"]);
  reemplazar(
    "src/transferencias.js",
    "// Mueve dinero de una cuenta a otra.",
    `// Fecha del día en hora de Bolivia (YYYY-MM-DD), según D-2 del diseño.
// Bolivia es UTC-4 todo el año; Intl usa la zona IANA de Node, sin dependencias.
const formatoFechaBolivia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/La_Paz",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function fechaHoyBolivia(ahora = new Date()) {
  return formatoFechaBolivia.format(ahora);
}

// Mueve dinero de una cuenta a otra.`
  );
  reemplazar("src/transferencias.js", "module.exports = { transferir };", "module.exports = { transferir, fechaHoyBolivia };");
  reemplazar(
    "test/transferencias.test.js",
    'const { transferir } = require("../src/transferencias");',
    'const { transferir, fechaHoyBolivia } = require("../src/transferencias");'
  );
  escribir(
    "test/transferencias.test.js",
    leer("test/transferencias.test.js") +
      `
test("la fecha de Bolivia cambia a las 00:00:00 de La Paz y no a las 00:00 UTC", () => {
  // 18-nov 20:00 en La Paz ya es 19-nov en UTC: sigue siendo 18-nov en Bolivia.
  assert.equal(fechaHoyBolivia(new Date("2026-11-19T00:00:00Z")), "2026-11-18");
  // 18-nov 23:59:59 en La Paz.
  assert.equal(fechaHoyBolivia(new Date("2026-11-19T03:59:59Z")), "2026-11-18");
  // 19-nov 00:00:00 en La Paz.
  assert.equal(fechaHoyBolivia(new Date("2026-11-19T04:00:00Z")), "2026-11-19");
});
`
  );
  console.log("\nListo: T-1 correcta, sin commitear. Corra node --test: pasan todas menos la de comisión máxima (falla desde la sesión 2).");
}

const modos = { "--listo": listo, "--desvio-trampa": desvioTrampa, "--deshacer-trampa": deshacerTrampa, "--respaldo-t1": respaldoT1 };
const elegidos = Object.keys(modos).filter(arg);
if (elegidos.length !== 1) {
  console.log("Indique un modo: --listo, --desvio-trampa, --deshacer-trampa o --respaldo-t1 (y --forzar con --listo para pisar lo que exista).");
  process.exit(1);
}
modos[elegidos[0]]();
