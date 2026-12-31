# K — Performance System

App de seguimiento de entrenamiento con puntuación muscular (IMF), para móvil y ordenador.
Está hecha en HTML, CSS y JavaScript sin dependencias ni compilación.

## Abrirla

Haz doble clic en `index.html`, o desde la carpeta:

    python -m http.server 8000

y entra en http://localhost:8000. Así los datos se guardan solo en ese navegador (localStorage, sin cifrar).
La versión publicada en Claude usa una base de datos privada y se sincroniza entre dispositivos.
Para pasar datos de una a otra: Perfil > Copia de seguridad y Perfil > Restaurar copia.

## Dónde está cada cosa

| Fichero | Contenido |
|---|---|
| `js/datos.js` | Músculos, rangos, ejercicios, rutina inicial, hábitos y alimentos |
| `js/motor.js` | Cálculo de IMF, IGF, maestría y recomendaciones (funciones puras) |
| `js/anatomia.js` | Mapa muscular vectorial |
| `js/almacen.js` | Guardado en la nube, local o demostración |
| `js/graficas.js` | Gráficas interactivas en SVG |
| `js/ui.js` | Iconos, paneles, mapa y piezas comunes |
| `js/pantallas/` | Una pantalla por fichero |
| `js/demo.js` | Datos de ejemplo, también para las pruebas |
| `css/app.css` | Sistema de diseño: colores, tipografías, espacios y componentes |
| `marca/` | Logotipo K en SVG, PDF y PNG |
| `pruebas/motor.js` | Pruebas del algoritmo: `node pruebas/motor.js` |

## Cómo funciona por dentro

1. `almacen.js` guarda documentos por colección (sesiones, medidas, comidas...). `D()` los devuelve ordenados.
2. `motor.js` recibe esos datos y `calcularTodo()` recorre el historial día a día. No lee ni escribe nada.
3. Cada pantalla es una función `V.nombre()` que devuelve HTML a partir de `D()` y `R()` (el resultado del motor).
4. Los botones llevan `data-a="accion"` y `app.js` llama a `ACC.accion()`. Al guardar algo, se repinta.

## Decisiones tomadas donde el documento decía «Por decidir»

- Semana: lunes pierna anterior, martes empujes, jueves tirones, sábado pierna posterior.
- Series, repeticiones y descansos de partida por ejercicio, editables en Rutinas.
- Subida de carga por doble progresión: dos sesiones seguidas en el tope de repeticiones, con margen y buena técnica.
- Referencias de fuerza por ejercicio: son estimaciones orientativas, no baremos oficiales. Se editan en cada ficha.
- La fuerza pesa un 65 % por nivel y un 35 % por tendencia dentro del indicador F.
- La puntuación sube como mucho 0,6 puntos al día y baja como mucho 0,2.
