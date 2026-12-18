# ARA 1509 · Payslip Auditor

**English** · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1509 Payslip Auditor demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1509 logo" width="96" align="left">

**Un escritorio con lupa para tu recibo de sueldo: cada descuento explicado, cada rareza marcada.**

ARA 1509 audita el recibo ítem por ítem: salario base más ingresos menos descuentos, peso de los descuentos sobre el bruto y explicaciones en lenguaje simple de los códigos comunes (INSS, IRRF, FGTS, vale de transporte, plan de salud…). Marca FGTS cargado como descuento, vale de transporte sobre el tope del 6%, códigos desconocidos, descuentos sobre el 35% del bruto y un neto que no coincide. Todo se ejecuta en tu máquina: sin cuenta, sin telemetría, sin red externa, cero dependencias (solo biblioteca estándar de Node 22+).

<br clear="left">

![ARA 1509 interface](assets/print.png)

## Qué hace

- **Auditoría ítem por ítem** — bruto, total de descuentos, neto y tasa de descuento, con una fila por ítem del recibo.
- **Explicaciones simples** — qué significan realmente INSS, IRRF, FGTS, VT y otros códigos comunes, en tres idiomas.
- **Alertas de sospecha** — FGTS como descuento, VT sobre el tope del 6%, códigos desconocidos, descuentos pesados, neto divergente.
- **Escritorio con lupa trilingüe** — interfaz completa en inglés (predeterminado), portugués y español, con selector EN/PT/ES visible y preferencia guardada en `localStorage`. El héroe es la hoja del recibo inclinada bajo la lupa azul.

![Gráfico generado por el propio agente desde la demo](assets/grafico.svg)

## Ejemplo real (demo determinista)

```console
$ ./bin/ara1509 demo
{
  "gross": 5340,
  "totalEarnings": 340,
  "totalDeductions": 1497.92,
  "net": 3842.08,
  "deductionRate": 28.05,
  "flagCount": 1,
  "itemCount": 6,
  "flags": [
    "fgts_as_deduction"
  ],
  "rows": [
    {
      "code": "OVERTIME",
      "label": "Overtime 50%",
      "kind": "earning",
      "amount": 340,
      "note": "overtime"
    },
    {
      "code": "INSS",
      "label": "INSS contribution",
      "kind": "deduction",
      "amount": 518.82,
      "note": "inss"
    },
    {
      "code": "IRRF",
      "label": "Income tax withheld",
      "kind": "deduction",
      "amount": 412.1,
      "note": "irrf"
    },
    {
      "code": "VT",
      "label": "Transport voucher",
      "kind": "deduction",
      "amount": 300,
      "note": "vt"
    },
    {
      "code": "HEALTH",
      "label": "Health plan copay",
      "kind": "deduction",
      "amount": 267,
      "note": "health"
    },
    {
      "code": "FGTS",
      "label": "FGTS (shown as deduction)",
      "kind": "deduction",
      "amount": 0,
      "note": "fgts"
    }
  ]
}
```

## Cómo ejecutar

```console
./bin/ara1509 demo                     # demo offline determinista (datos ficticios)
./bin/ara1509 audit exemplo/payslip.json       # analiza tu propio archivo JSON
./bin/ara1509 grafico assets/grafico.svg
./bin/ara1509 serve                    # http://127.0.0.1:15090
make check                           # pruebas + diff del gráfico + demo + ejemplo
```
Requiere Node 22+ (native type stripping). Cero dependencias — solo biblioteca estándar.

## API local

- `GET /api/health` → `{"ok":true,"agente":"ara1509","porta":15090}`
- `GET /api/demo` → el resultado de la demo determinista en JSON
- `POST /api/audit` → envía el mismo formato JSON de `exemplo/payslip.json` y recibe el análisis

## Pruebas

`make check` ejecuta la suite completa en una copia limpia: cálculos del
núcleo, validación, demo determinista, diff byte a byte del gráfico, el
archivo de ejemplo y las comprobaciones trilingües (mismo conjunto de claves
i18n en EN/PT/ES, selector visible, preferencia guardada, tres README enlazados).

## Privacidad

Todo se ejecuta en tu máquina. El servidor escucha solo en
`127.0.0.1:15090`; no hay cuenta, telemetría, CDN ni llamadas de red externa.
Tus números nunca salen de la computadora.

## Límites honestos

**Aviso honesto: esta es una herramienta educativa de planificación, no es asesoramiento legal y no sustituye a un abogado, contador u organismo oficial.** No recalcula tramos de INSS/IRRF — revisa estructura y consistencia de los ítems ingresados. Si aparece una alerta, pide la memoria de cálculo a nómina y confirma con un profesional cualificado.

## Licencia

MIT — Copyright (c) 2026 allyxzs. Ver [LICENSE](LICENSE).
