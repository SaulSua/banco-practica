// Hook PostToolUse: después de cada cambio que hace Claude, corre todas las pruebas.
// Si alguna falla, se lo devuelve a Claude (código de salida 2) para que lo vea y lo corrija.
// Si todas pasan, no dice nada y Claude sigue.
const { spawnSync } = require("child_process");

const r = spawnSync(process.execPath, ["--test"], { encoding: "utf8" });
const salida = (r.stdout || "") + (r.stderr || "");

if (r.status === 0) process.exit(0);

const fallas = salida
  .split("\n")
  .filter((l) => /^not ok|^# fail|^ℹ fail|✖/.test(l.trim()))
  .slice(0, 15)
  .join("\n");

process.stderr.write("Las pruebas fallan después de este cambio:\n" + (fallas || salida.slice(-1500)) + "\n");
process.exit(2);
