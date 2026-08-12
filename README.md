# Círculo de Mohr — Esfuerzo Plano Interactivo

Aplicación web interactiva para el análisis de transformación de esfuerzos en dos dimensiones utilizando el Círculo de Mohr.

## Acerca de

Esta herramienta permite visualizar y comprender el estado de esfuerzo plano de un elemento diferencial. Modificando los esfuerzos normales (σₓ, σᵧ), el esfuerzo cortante (τₓᵧ) y el ángulo de rotación (θ), la aplicación calcula y muestra en tiempo real:

- **Círculo de Mohr**: representación gráfica del estado de esfuerzo con los puntos de referencia X e Y, esfuerzos principales (σ₁, σ₂) y esfuerzo cortante máximo (τₘₐₓ).
- **Elemento diferencial**: vista del elemento cuadrado con flechas que indican la magnitud y dirección de los esfuerzos normales y cortantes en cada cara, rotando según θ.
- **Gráfico de esfuerzos vs. ángulo**: curvas de σₙ y τₙ en función del ángulo de rotación de 0° a 360°.
- **Panel de resultados**: valores numéricos de esfuerzos principales, esfuerzo cortante máximo, esfuerzo promedio y ángulos principales.

## Tecnologías

- [TypeScript](https://www.typescriptlang.org/)
- [D3.js](https://d3js.org/) — visualización de datos
- [Vite](https://vitejs.dev/) — bundler y servidor de desarrollo

## Requisitos

- [Node.js](https://nodejs.org/) (v18 o superior)
- npm

## Instalación

```bash
git clone https://github.com/tu-usuario/circulo-de-mohr.git
cd circulo-de-mohr
npm install
```

## Ejecución

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` (o el puerto que Vite asigne).

Para generar el build de producción:

```bash
npm run build
```

Los archivos se compilan en la carpeta `dist/`.

Para previsualizar el build de producción:

```bash
npm run preview
```
