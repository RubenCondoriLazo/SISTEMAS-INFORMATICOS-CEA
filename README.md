# Academia Educativa «EduConnectRubén» — Portal de 16 Carreras Técnicas

Plataforma web (PWA) basada en el **Catálogo Oficial de 16 Carreras Técnicas — Edición Oficial 2026** del Prof. Rubén Condori Lazo (Bolivia).

- **Alcance:** 4 Áreas × 4 Carreras = **16 carreras** · 64 semestres · 320 módulos · 1,600 temas proyectados.
- **Educación 100% gratuita** hasta Nivel Técnico Medio II.
- **Estándar de código único:** `[CARRERA]-S[1..4]-M[1..5]-T[0..4]` (ej. `IA-S1-M1-T0`, `SIS-S1-M1-T1`).

## Estructura del proyecto (Fase 1)

| Ruta | Descripción |
|---|---|
| `index.html` | Portal principal con buscador, filtros por estado/área, 4 áreas temáticas, las 16 carreras y enlaces oficiales a Google Drive. |
| `carrera.html?c=CÓDIGO` | Vista reutilizable de detalle para cualquiera de las 16 carreras (ej. `carrera.html?c=IA`, `carrera.html?c=SIS`, `carrera.html?c=GAS`). |
| `data/catalogo.json` | Fuente única de datos: 4 áreas, 16 carreras, 5 colores estándar por módulo, 4 momentos y carpetas oficiales de Google Drive. |
| `data/carreras/SIS.json` | Malla migrada de Sistemas Informáticos (4 semestres, 20 módulos). |
| `css/styles.css` | Sistema de diseño responsivo de alto contraste (claro, nítido y optimizado para celular). |
| `js/icons.js` | Registro de iconos vectoriales SVG (estilo Lucide) para las 16 carreras, áreas y controles. |
| `js/catalogo.js` | Lógica de búsqueda sin tildes, filtros y carga dinámica de carreras. |
| `public.html`, `tercer_grupo.html` | Portales actuales de descargas PDF y explicación multimedia (conservados sin cambios). |
| `login.html`, `admin/`, `profesor/`, `student/` | Aulas virtuales privadas (previstas para actualización multi-carrera en Fase 2). |

## Cómo agregar la malla de una nueva carrera sin tocar HTML

1. Crea un archivo `data/carreras/<CÓDIGO>.json` (por ejemplo `data/carreras/IA.json`) siguiendo la estructura de `data/carreras/SIS.json`.
2. En `data/catalogo.json`, añade la propiedad `"dataArchivo": "data/carreras/<CÓDIGO>.json"` dentro del objeto de esa carrera.
3. Si la carrera ya tiene todos sus archivos publicados, cambia `"estado": "lista"` y `"estadoLabel": "LISTA"`.

## Colores oficiales por semestre (módulos I–V)

- **Módulo I:** Rojo (`#b91c1c`)
- **Módulo II:** Amarillo bronce (`#b45309`)
- **Módulo III:** Verde (`#15803d`)
- **Módulo IV:** Azul (`#1d4ed8`)
- **Módulo V:** Violeta (`#6d28d9`)

---

*Primera Edición — Diciembre de 2026 · Academia Educativa «EduConnectRubén» · Bolivia*
