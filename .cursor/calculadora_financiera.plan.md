---
name: Calculadora financiera
overview: Crear desde cero una calculadora financiera personal en HTML/CSS/JS vanilla, con ingresos/gastos, balance y ahorro automático, validación visual, reset con modal propio y persistencia en localStorage, siguiendo al pie de la letra AGENTS.md.
todos:
  - id: scaffold
    content: Crear index.html semántico + carpetas assets/css, assets/js, assets/img
    status: pending
  - id: styles
    content: Implementar styles.css (rem base 10px, azules/blancos, responsive, modal)
    status: pending
  - id: logic
    content: "Implementar main.js: validación, CRUD movimientos, totales, localStorage, modal reset"
    status: pending
  - id: verify
    content: Revisar cumplimiento de AGENTS.md (español, sin alert/innerHTML/var, preventDefault)
    status: pending
isProject: true
---

# Calculadora financiera personal

Proyecto vacío (solo existe [AGENTS.md](./AGENTS.md)). Se construirá toda la app desde cero sin dependencias externas.

## Decisiones concretas

- **Estructura de carpetas** (alineada con el proyecto hermano y con AGENTS): `index.html`, `assets/css/`, `assets/js/`, `assets/img/`.
- **Modelo de datos**: lista de movimientos `{ id, tipo: 'ingreso'|'gasto', concepto, importe, fecha }`.
- **Balance** = suma de ingresos − suma de gastos (puede ser negativo).
- **Ahorro mensual** = el mismo resultado del balance, mostrado como “ahorro” si es ≥ 0 y como “déficit” si es < 0 (app básica de un único periodo, sin selector de meses).
- **Feedback**: sin `alert`/`confirm`/`prompt`; errores inline en el formulario; reset con modal custom con el mismo estilo de la app.
- **DOM**: sin `innerHTML`; solo `createElement` + `appendChild` / `textContent`.
- **Idioma**: todo el UI en español.

## Estructura de archivos

```
02-calculadora-financiera/
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── main.js
│   └── img/          (vacía o con favicon simple si se añade)
└── .cursor/
    ├── AGENTS.md
    └── calculadora_financiera.plan.md
```

## UI (`index.html`)

HTML semántico en español:

1. **Header** — título “Calculadora financiera” + subtítulo breve.
2. **Resumen** — cuatro métricas: total ingresos, total gastos, balance, ahorro mensual (valores actualizados por JS).
3. **Formulario** — campos: tipo (`select` ingreso/gasto), concepto (`text`), importe (`number`); mensajes de error por campo; botón “Añadir”.
4. **Listado** — movimientos recientes (concepto, tipo, importe); vacío con mensaje amigable.
5. **Acciones** — botón “Reiniciar datos”.
6. **Modal de confirmación** — oculto por defecto; texto de aviso + “Cancelar” / “Confirmar”.

Atributos de accesibilidad: `label` asociados, `aria-invalid`, `aria-describedby` para errores, `role="dialog"` y foco en el modal.

## Estilos (`assets/css/styles.css`)

- `html { font-size: 10px; }` y medidas en `rem`.
- Paleta azules y blancos (variables CSS: fondo, primario, texto, error, éxito).
- Layout con flexbox/grid; responsive (móvil primero, columnas en desktop).
- Diseño simple, usable, sin frameworks ni CDN externos (tipografía del sistema).
- Estados visuales: balance/ahorro positivos vs negativos; errores de validación; modal centrado con overlay.

## Lógica (`assets/js/main.js`)

Módulos claros en un solo archivo (funciones pequeñas, `let`/`const`):

| Función | Responsabilidad |
|---------|-----------------|
| `cargarDatos` / `guardarDatos` | Leer/escribir array en `localStorage` (clave p.ej. `finanzas-personales`) |
| `validarFormulario` | Concepto no vacío; importe > 0 y numérico; mensajes claros en el DOM |
| `añadirMovimiento` | Crear objeto, push, persistir, re-render; `preventDefault` en submit |
| `calcularTotales` | Ingresos, gastos, balance (= ahorro mensual) |
| `renderizarResumen` | Actualizar métricas |
| `renderizarLista` | Vaciar lista y reconstruir con `createElement` |
| `abrirModal` / `cerrarModal` | Confirmación de reset |
| `resetearDatos` | Vaciar array, limpiar storage, re-render |

Flujo:

```mermaid
flowchart LR
  form[Formulario] -->|submit| validar[Validar]
  validar -->|ok| add[Añadir movimiento]
  validar -->|error| msg[Mensajes en DOM]
  add --> store[localStorage]
  add --> ui[Actualizar resumen y lista]
  reset[Botón reset] --> modal[Modal confirmación]
  modal -->|confirmar| clear[Vaciar datos]
  clear --> store
  clear --> ui
```

## Criterios de aceptación (checklist)

- Introducir ingresos y gastos
- Balance y ahorro mensual automáticos al añadir/cargar/resetear
- Validación con mensajes claros (sin `alert`)
- Reset con modal estilizado (sin `confirm`)
- Persistencia al recargar la página (`localStorage`)
- Responsive, textos en español, sin dependencias externas
- Sin `var`, sin `innerHTML`, `preventDefault` en submit/click relevantes
