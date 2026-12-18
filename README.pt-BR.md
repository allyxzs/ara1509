# ARA 1509 · Payslip Auditor

**English** · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1509 Payslip Auditor demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1509 logo" width="96" align="left">

**Uma mesa com lupa para o seu holerite: cada desconto explicado, cada estranheza sinalizada.**

O ARA 1509 audita o holerite item a item: salário-base mais proventos menos descontos, peso dos descontos sobre o bruto e explicações em linguagem simples dos códigos comuns (INSS, IRRF, FGTS, vale-transporte, plano de saúde…). Sinaliza FGTS lançado como desconto, vale-transporte acima do teto de 6%, códigos desconhecidos, descontos acima de 35% do bruto e líquido que não bate. Tudo roda na sua máquina: sem conta, sem telemetria, sem rede externa, zero dependências (só biblioteca padrão do Node 22+).

<br clear="left">

![ARA 1509 interface](assets/print.png)

## O que faz

- **Auditoria item a item** — bruto, total de descontos, líquido e taxa de desconto, com uma linha por item do holerite.
- **Explicações simples** — o que INSS, IRRF, FGTS, VT e outros códigos comuns realmente significam, em três idiomas.
- **Alertas de suspeita** — FGTS como desconto, VT acima do teto de 6%, códigos desconhecidos, descontos pesados, líquido divergente.
- **Mesa com lupa trilíngue** — interface completa em inglês (padrão), português e espanhol, com seletor EN/PT/ES visível e preferência salva em `localStorage`. O herói é a folha do holerite inclinada sob a lupa azul.

![Gráfico gerado pelo próprio agent a partir da demo](assets/grafico.svg)

## Exemplo real (demo determinística)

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

## Como rodar

```console
./bin/ara1509 demo                     # demo offline determinística (dados fictícios)
./bin/ara1509 audit exemplo/payslip.json       # analisa seu próprio arquivo JSON
./bin/ara1509 grafico assets/grafico.svg
./bin/ara1509 serve                    # http://127.0.0.1:15090
make check                           # testes + diff do gráfico + demo + exemplo
```
Requer Node 22+ (native type stripping). Zero dependências — só biblioteca padrão.

## API local

- `GET /api/health` → `{"ok":true,"agente":"ara1509","porta":15090}`
- `GET /api/demo` → o resultado da demo determinística em JSON
- `POST /api/audit` → envie o mesmo formato JSON de `exemplo/payslip.json` e receba a análise

## Testes

`make check` roda a suíte completa numa cópia limpa: cálculos do núcleo,
validação, demo determinística, diff byte a byte do gráfico, o arquivo de
exemplo e as checagens trilíngues (mesmo conjunto de chaves i18n em EN/PT/ES,
seletor visível, preferência salva, três READMEs linkados).

## Privacidade

Tudo roda na sua máquina. O servidor escuta só em
`127.0.0.1:15090`; não há conta, telemetria, CDN nem chamada de rede externa.
Seus números nunca saem do computador.

## Limites honestos

**Ressalva honesta: esta é uma ferramenta educacional de planejamento, não é aconselhamento jurídico e não substitui advogado, contador ou órgão oficial.** Não recalcula faixas de INSS/IRRF — confere estrutura e consistência dos itens informados. Se um alerta aparecer, peça o demonstrativo de cálculo ao RH e confirme com profissional qualificado.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
