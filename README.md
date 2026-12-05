# ☁️ Nubi Clima · by Dahi-rv

> Un proyecto de datos con estilo **rockstar + cute** 🤘💖: consulta el clima de cualquier ciudad del mundo, explóralo con gráficos interactivos y deja que los datos decidan tu plan del día, si es buen día para tatuarte… o para borrar a tu ex.

![HTML](https://img.shields.io/badge/HTML5-ff7eb6?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-9d8cff?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ffc94d?style=for-the-badge&logo=javascript&logoColor=3b2a4a)
![Chart.js](https://img.shields.io/badge/Chart.js-3fcfa5?style=for-the-badge&logo=chartdotjs&logoColor=white)

## ✨ ¿Qué hace?

| Funcionalidad | Descripción |
|---|---|
| 🔍 **Buscador con autocompletado** | Busca cualquier ciudad usando la API de geocodificación de Open-Meteo. |
| 🌡️ **Clima actual** | Temperatura, sensación térmica, humedad y viento en tiempo real. |
| 🎲 **¿Qué hacemos hoy?** | Plan sugerido al azar según el clima actual (lluvia, frío, calor, agradable o noche) y la compañía: soltero/a, en pareja o con amigos. |
| 🖋️ **Tattoo check** | *Solo para rockstars*: lanza los dados y descubre una de 60 ideas de tatuaje locas… o el "hoy no te tatúes", que sale más seguido si el UV, el calor o una tormenta no ayudan. |
| 🎸 **Rockola de Nubi** | Recomienda canciones de rock (clásico y en español) según el clima, con enlaces de búsqueda a Spotify y YouTube. |
| 🗑️ **Borra a tu ex** | Lista para "borrar" recuerdos con medidor de superación animado. Al terminar, Nubi rockera aparece con frases motivacionales. Nada se guarda ni se envía. |
| 🪙 **¿Necesitas una señal?** | Escribe tu duda, elige cara o sello y Nubi lanza una moneda 3D: si sale lo que elegiste, la señal es SÍ. |
| 📤 **Compartir** | Cada resultado se comparte con el menú nativo del celular o se copia para pegarlo en historias y chats. |
| 📊 **Insights automáticos** | Promedio semanal, día más cálido, día más lluvioso y amplitud térmica, calculados en el navegador. |
| 📈 **Gráfico de 24 horas** | Temperatura (línea) y probabilidad de lluvia (barras) combinadas en dos ejes. |
| 🎢 **Rango de temperatura** | Barras flotantes con la mínima y la máxima de cada día. |
| 🍩 **Mezcla del clima** | Gráfico de dona que agrupa los días de la semana por tipo de clima. |
| 💞 **Comparador de ciudades** | Compara la temperatura máxima diaria de hasta 4 ciudades. |
| ☁️ **Nubi, la mascota** | Nube con cresta punk: se pone gafas de sol, llueve, nieva o lanza rayos según el clima, y da consejos. |
| 🌙 **Modo oscuro y °C/°F** | Se recuerdan tus preferencias en el navegador. |

## 🧠 Lo que demuestra este proyecto

- Consumo de **APIs REST** con `fetch` y `async/await`.
- **Limpieza y transformación de datos**: ventanas de 24 h, agregaciones, máximos, promedios y agrupaciones.
- **Visualización de datos** con Chart.js (gráficos mixtos, barras flotantes, dona y series comparativas).
- Diseño **responsive**, accesible (respeta *reduced motion*) y con modo claro/oscuro.
- JavaScript puro, sin frameworks, organizado por responsabilidades.

## 🚀 Cómo ejecutarlo

1. Clona el repositorio:
   ```bash
   git clone https://github.com/Dahi-rv/nubi-clima.git
   cd nubi-clima
   ```
2. Ábrelo en **Visual Studio Code**:
   ```bash
   code .
   ```
3. Instala la extensión recomendada **Live Server**, haz clic derecho en `index.html` → **Open with Live Server**.

> También puedes abrir `index.html` directamente en el navegador. No necesita instalación ni claves de API.

## 📁 Estructura

```
nubi-clima/
├── index.html      # Estructura de la página
├── css/
│   └── styles.css  # Estilos, paleta pastel y animaciones
└── js/
    └── app.js      # API, análisis de datos y gráficos
```

## 📚 Fuente de datos

Datos meteorológicos de [Open-Meteo.com](https://open-meteo.com/), bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## 💖 Autora

Hecho por **[Dahi-rv](https://github.com/Dahi-rv)** como parte de mi portafolio.
