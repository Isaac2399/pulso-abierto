# Pulso Abierto — Demo interactiva (Puchuncaví / Ventanas)

Prototipo para explorar, en cuatro pasos, cómo se leen los datos de una parcela, cómo se marcan los vacíos y cómo se ensaya la viabilidad de soluciones basadas en la naturaleza.

El ámbito es solo la comuna de Puchuncaví, sector Ventanas (Región de Valparaíso, Chile). Las parcelas y los números son ficticios y están etiquetados como ejemplo. No hay backend, base de datos ni claves.

## Qué se puede hacer

1. Elegir una de cuatro parcelas de prueba. La D trae vacíos a propósito.
2. Revisar pendiente, cobertura, humedad, distancia a la costa, suelo, uso y protección. Cada indicador muestra su fuente. «Sin dato» deja un data gap y no se rellena.
3. Ver cuatro opciones (carbono azul costero, restauración, agua y agroforestería) con umbrales y estado: Apta, Marginal, No apta o Datos insuficientes. El manglar queda no apto por una regla de esta costa, no por un dato inventado.
4. Leer, copiar o imprimir un reporte indicativo, con riesgos y el aviso de que no es una valoración oficial ni una aprobación.

## Probarlo en local

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal (puerto 4731).

Otros comandos:

```bash
npm run check
npm run lint
npm run build
npm run preview
```

`npm run build` deja el sitio estático en `dist/`.

## Subirlo a GitHub

Crea un repositorio vacío y, en esta carpeta:

```bash
git add .
git commit -m "Agrega la demo interactiva Pulso Abierto"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
git push -u origin main
```

Si `origin` ya existe, usa la URL de tu repositorio en lugar de volver a agregarlo:

```bash
git remote set-url origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
git push -u origin main
```

Para publicarlo como sitio, en el repositorio activa GitHub Pages sobre la rama `main` y la carpeta `dist`, después de haber hecho `npm run build` y de haber versionado ese resultado, o usa una acción que construya el proyecto. El `base` de Vite es relativo, así que los archivos de `dist/` funcionan en un subdirectorio.
