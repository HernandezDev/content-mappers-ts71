# # CSS Modules tipados con TypeScript 7.1

**TypeScript ahora entiende archivos que no son TypeScript.**

Este repo es un ejemplo mínimo de **content mappers**, la gran novedad de TypeScript 7.1, aplicada a CSS Modules con React y Vite.

![Hover sobre styles.buttonPrimary mostrando la regla CSS](docs/hover.png)

## Qué son los content mappers

Durante años, `tsc` solo entendió archivos `.ts`, `.js` y `.json`. Para todo lo demás (componentes de Vue o Svelte, CSS, MDX) el ecosistema dependía de soluciones externas:

- **Generar archivos `.d.ts`** con un proceso aparte, que había que mantener corriendo y sincronizado.
- **Plugins del editor**, que mostraban errores en VS Code pero no en `tsc` ni en CI.
- **Compiladores que envolvían a TypeScript**, como `vue-tsc` o `svelte-check`.

Un content mapper es un paquete que le enseña a TypeScript a leer otro formato de archivo. Lo traduce a una versión virtual que TypeScript puede chequear y mantiene la conexión con el archivo original, así que los errores, el autocompletado y la navegación del editor apuntan al lugar correcto. Se registra en el `tsconfig.json` y no genera archivos en el disco.

Ya hay mappers para Vue, Svelte, Astro, MDX y CSS Modules, entre otros. Este repo usa [`css-modules-content-mapper`](https://github.com/remcohaszing/css-modules-content-mapper).

## Qué resuelve en este ejemplo

Antes, Vite declaraba los `*.module.css` de forma genérica: cualquier propiedad era válida. Si escribías `styles.buttonPrimay` (mal escrito), el código compilaba sin errores y el botón terminaba sin estilos.

Con el mapper, TypeScript sabe exactamente qué clases existen en `App.module.css`:

```
src/App.tsx(8,49): error TS2551: Property 'buttonPrimay' does not exist on type
'{ readonly appContainer: string; readonly actions: string; readonly button: string;
readonly buttonPrimary: string; readonly buttonSecondary: string; }'.
Did you mean 'buttonPrimary'?
```

El error aparece en el editor y también en el build.

## Cómo está armado

### 1. CSS normal, en kebab-case

`src/App.module.css` es CSS estándar, con anidamiento nativo y `composes` de CSS Modules:

```css
.button-primary {
  composes: button;
  background: var(--accent);
  color: #fff;

  &:hover:not(:disabled) {
    box-shadow: var(--shadow);
  }
}
```

### 2. Uso en camelCase desde TypeScript

```tsx
import styles from './App.module.css'

<button type="button" className={styles.buttonPrimary}>
  Primario
</button>
```

Como `.button-primary` usa `composes: button`, `styles.buttonPrimary` ya incluye las dos clases. No hace falta concatenar `styles.button`.

### 3. El mapper registrado en `tsconfig.app.json`

Vite crea tres archivos tsconfig. El mapper va en `tsconfig.app.json`, que es el que incluye `src`:

```json
"contentMappers": [
  {
    "package": "css-modules-content-mapper",
    "options": { "localsConvention": "camelCaseOnly" }
  }
]
```

### 4. La misma convención en `vite.config.ts`

```ts
css: {
  modules: { localsConvention: 'camelCaseOnly' },
},
```

La opción `localsConvention` tiene que tener el mismo valor en los dos lugares:

- En `tsconfig.app.json` define los **tipos**: qué nombres cree TypeScript que existen.
- En `vite.config.ts` define el **runtime**: qué nombres exporta Vite de verdad.

Si no coinciden, TypeScript te deja usar `styles.buttonPrimary`, pero en el navegador vale `undefined`.

| Valor | `.button-primary` en TypeScript |
|---|---|
| `none` | `styles["button-primary"]` |
| `camelCase` | las dos formas |
| `camelCaseOnly` | `styles.buttonPrimary` (la que usa este repo) |
| `dashes` | las dos formas, pero no convierte los `_` |
| `dashesOnly` | `styles.buttonPrimary`, sin convertir los `_` |

### 5. El flag `--runExternalCode`

Los content mappers ejecutan código de terceros, así que TypeScript exige habilitarlos de forma explícita. Por eso el script de build es:

```json
"build": "tsc -b --runExternalCode && vite build"
```

Sin el flag, `tsc` responde con `Content mappers require the '--runExternalCode' command line flag to be enabled.`

## Probarlo

Requiere **Node.js 22 o superior**.

```sh
git clone https://github.com/HernandezDev/css-modules-ts71.git
cd css-modules-ts71
npm install
npm run dev
```

Para ver el chequeo de tipos:

```sh
npx tsc -b --runExternalCode
```

Después cambiá `styles.buttonPrimary` por `styles.buttonPrimay` en `src/App.tsx` y volvé a correrlo para ver el error.

## Verlo en VS Code (opcional)

El chequeo funciona con `tsc` sin necesidad del editor. Para verlo en tiempo real mientras escribís:

1. Instalá la extensión **TypeScript 7** (`TypeScriptTeam.native-preview`).
2. Abrí la paleta de comandos (`Ctrl+Shift+P`) y ejecutá **"TypeScript: Enable TypeScript 7"**.
3. Cuando te lo pida, confiá en el workspace y permití los content mappers.

Con eso tenés:

- Subrayado rojo en las clases que no existen.
- Autocompletado de los nombres de clase.
- **Hover** que muestra la regla CSS completa.
- **Ir a la definición** (`Ctrl+clic`), que te lleva a la clase en el archivo CSS.

## Desde un proyecto en blanco

```sh
npm create vite@latest mi-proyecto -- --template react-ts
cd mi-proyecto
npm install -D typescript@^7.1 css-modules-content-mapper
```

Después repetí los pasos 3, 4 y 5 de arriba.

## Qué hace y qué no hace el mapper

- Exporta clases, IDs, `@keyframes`, `@value` y las claves de `:export`, todas tipadas como `string`.
- Excluye las clases marcadas con `:global(...)`.
- **No valida el CSS en sí.** Una propiedad mal escrita como `colr: red` no da error. Para eso existe [Stylelint](https://stylelint.io).
- Para Sass y Less hay mappers propios: `sass-content-mapper` y `less-content-mapper`.

## Versiones

- TypeScript 7.1.2
- css-modules-content-mapper 1.0.1
- Vite 8 y React 19

## Referencias

- [Announcing TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
- [css-modules-content-mapper](https://github.com/remcohaszing/css-modules-content-mapper)
