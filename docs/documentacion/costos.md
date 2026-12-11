# Cálculo de costos de desarrollo

Documento académico (SAB-51, referencia B-050). Estima cuánto costaría desarrollar y operar **Sabor al Instante** si el trabajo se contratara a tarifas de mercado. Todas las cifras están en pesos colombianos (COP) y las horas salen del backlog de Linear.

> **Estado:** borrador para revisar con el equipo (paso 4 de la issue). Las horas son las estimaciones de cada issue; las tarifas por hora y el dominio son supuestos del equipo y están marcados como tales.

## 1. Resumen

| Escenario | Qué incluye | Total |
| -- | -- | --: |
| **Mínimo** | Solo mano de obra de las 285 h planificadas; infraestructura en planes gratuitos | **$11.240.000** |
| **Completo** | Mano de obra + 20 % de contingencia y gestión + 6 meses de mantenimiento + 12 meses de infraestructura paga | **$17.350.500** |

Referencia en dólares (TRM de 3.500 COP/USD): mínimo US$ 3.211 · completo US$ 4.957.

## 2. Supuestos

- **Alcance:** las 58 issues con estimación del proyecto, de S0 a S5 (10 oct – 16 dic 2026). Los planes de sprint (SAB-58, SAB-59 y SAB-60) no llevan horas.
- **Horas:** la «Estimación» de cada issue en Linear, sumada por el rol de quien la tiene asignada. Son horas planificadas, no horas registradas.
- **Roles:** los de SAB-58 (Roles del equipo): Product Owner / Líder técnico, Backend / RLS, Base de datos / Migraciones, Frontend / Diseño y QA / Validaciones.
- **Tarifas por hora (supuesto):** perfil junior en Colombia, a validar con el equipo antes de la sustentación.
- **Cambio:** 3.500 COP por dólar, redondeado de la TRM de los primeros días de diciembre de 2026 (entre 3.468 y 3.517).
- **Impuestos, seguridad social y margen comercial:** no incluidos.
- **Dominio .com:** US$ 15 al año, estimado sin cotizar.

## 3. Horas por rol y sprint

| Rol | S0 | S1 | S2 | S3 | S4 | S5 | Total h |
| -- | --: | --: | --: | --: | --: | --: | --: |
| Product Owner / Líder técnico | 20 | 18 | 7 | 17 | 4 | 4 | **70** |
| Backend / RLS | – | 6 | 20 | 19 | 26 | 5 | **76** |
| Base de datos / Migraciones | – | 8 | 10 | 8 | 17 | 5 | **48** |
| Frontend / Diseño | – | 6 | 12 | 12 | 13 | 7 | **50** |
| QA / Validaciones | – | 8 | 4 | 5 | 13 | 11 | **41** |
| **Total** | **20** | **46** | **53** | **61** | **73** | **32** | **285** |

## 4. Mano de obra

| Rol | Horas | Costo por hora | Subtotal |
| -- | --: | --: | --: |
| Product Owner / Líder técnico | 70 | $45.000 | $3.150.000 |
| Backend / RLS | 76 | $40.000 | $3.040.000 |
| Base de datos / Migraciones | 48 | $40.000 | $1.920.000 |
| Frontend / Diseño | 50 | $38.000 | $1.900.000 |
| QA / Validaciones | 41 | $30.000 | $1.230.000 |
| **Total** | **285** | | **$11.240.000** |

## 5. Infraestructura y herramientas

| Servicio | Escenario mínimo | Escenario completo (12 meses) | Nota |
| -- | --: | --: | -- |
| Supabase | Free: US$ 0 | Pro: US$ 25 × 12 = US$ 300 | Free pausa el proyecto tras una semana sin actividad; Pro incluye copias diarias por 7 días |
| Vercel | Hobby: US$ 0 | Pro: US$ 20 × 12 = US$ 240 | Pro incluye 1 puesto de despliegue y US$ 20 de crédito de uso al mes |
| Dominio .com | no (dirección `.vercel.app`) | US$ 15 | Estimado |
| GitHub y Linear | US$ 0 | US$ 0 | Se asume que el equipo usa los planes gratuitos |
| **Total** | **US$ 0** | **US$ 555 = $1.942.500** | |

## 6. Escenarios

### Mínimo

| Concepto | Valor |
| -- | --: |
| Mano de obra (285 h) | $11.240.000 |
| Infraestructura | $0 |
| **Total** | **$11.240.000** |

Sirve para la entrega académica: el sitio funciona en planes gratuitos, pero sin copias de seguridad garantizadas ni soporte, y el proyecto de Supabase puede pausarse por inactividad.

### Completo

| Concepto | Valor |
| -- | --: |
| Mano de obra (285 h) | $11.240.000 |
| Contingencia y gestión (20 % de la mano de obra) | $2.248.000 |
| Mantenimiento: 6 meses × 8 h/mes (48 h) a tarifa de Backend | $1.920.000 |
| Infraestructura, 12 meses | $1.942.500 |
| **Total** | **$17.350.500** |

Pensado para operar el restaurante en producción durante un año: base de datos sin pausas, copias diarias, dominio propio y un margen para imprevistos.

## 7. Cómo leer las cifras

- El rol con más horas es **Backend / RLS** con 76 h (27 % del total).
- La infraestructura completa cuesta $1.942.500 al año, apenas 11 % del escenario completo: el costo del proyecto es casi todo trabajo humano.
- Si las horas reales superan a las estimadas, la contingencia del 20 % del escenario completo cubre la desviación.

## 8. Pendientes de revisión con el equipo

- Confirmar las tarifas por hora de cada rol.
- Reemplazar las horas planificadas por las registradas cuando cierre el sprint S5.
- Cotizar el dominio si se elige el escenario completo.

## Fuentes

- Supabase, precios: https://supabase.com/pricing
- Vercel, plan Pro: https://vercel.com/docs/plans/pro-plan
- TRM de diciembre de 2026 (Superfinanciera): https://dolar.wilkinsonpc.com.co/2026-12
- Horas por issue y roles del equipo: Linear, equipo «Sabor al instante» (SAB-1 a SAB-61, SAB-58).
