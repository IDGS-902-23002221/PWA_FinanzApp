# FinanzApp Web

Frontend de FinanzApp construido con React, Vite, JavaScript y MUI.

## Estructura

```text
src/
├── routes/       # Rutas y protección de sesión/rol
├── layouts/      # Estructuras compartidas de navegación
├── components/   # Componentes compartidos de interfaz
├── context/      # Estado transversal: autenticación y tema
├── hooks/        # Hooks globales compartidos
├── services/     # Cliente HTTP común
├── styles/       # Estilos y tema global
├── utils/        # Funciones puras compartidas
└── features/     # Código agrupado por funcionalidad
```

Cada carpeta dentro de `features/` puede contener `pages/`, `components/`, `hooks/`,
`services/`, `utils/` o `validaciones/` según lo que esa funcionalidad necesite.
Los componentes compartidos se mantienen en `src/components/`; pueden reutilizarse
entre features cuando eso reduce duplicación y mantiene una interfaz consistente.
Las funciones puras de una sola feature se quedan dentro de ella. Las reglas de negocio
no dependen de servicios HTTP.

Las llamadas HTTP pasan por `src/services/clienteHttp.js`, que adjunta el token y
maneja la renovación de sesión. Cada feature define sus operaciones de API en su propio
directorio `services/`.

## Comandos

- `npm run dev`: inicia Vite en modo desarrollo.
- `npm run build`: genera la versión de producción.
- `npm run lint`: ejecuta Oxlint.
- `npm run preview`: sirve localmente la versión generada.
