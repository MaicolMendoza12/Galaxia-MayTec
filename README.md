# ✨ May-Tec | Galaxia Romántica 3D

Una experiencia web inmersiva en 3D que representa una galaxia romántica interactiva, creada como dedicatoria especial. Construida con **Three.js**, HTML5 y CSS3.

![Status](https://img.shields.io/badge/Estado-Completo-brightgreen)
![Tech](https://img.shields.io/badge/Three.js-r128-blue)
![License](https://img.shields.io/badge/Licencia-MIT-yellow)

---

## 🎯 Descripción

Una galaxia espiral en 3D con temática romántica que incluye formación de figuras (corazones, texto con nombre), estrellas fugaces, nebulosas, anillos orbitales y música ambiental generativa. Todo ejecutándose directamente en el navegador sin dependencias de servidor.

---

## 🚀 Cómo Ejecutar

### Opción 1: Abrir directamente
1. Abre el archivo `index.html` en cualquier navegador moderno (Chrome, Firefox, Edge, Safari).

### Opción 2: Con servidor local (recomendado)
```bash
# Con Python
python -m http.server 8000

# Con Node.js (npx)
npx serve .

# Con VS Code
# Instala la extensión "Live Server" y haz clic en "Go Live"
```
Luego visita `http://localhost:8000` en tu navegador.

> **Nota:** Usar servidor local evita posibles restricciones de CORS con archivos locales.

---

## 🎨 Características

### Escenas Interactivas (5 escenas)
| # | Escena | Descripción |
|---|--------|-------------|
| 1 | **Galaxia Espiral** | 12,000 estrellas en 5 brazos espirales con gradiente rosa→púrpura |
| 2 | **Corazón Cósmico** | 3,000 partículas formando un corazón 3D paramétrico con latido |
| 3 | **Tu Nombre en Estrellas** | 4,000 partículas que forman el texto "May-Tec" en 3D |
| 4 | **Lluvia de Estrellas** | Ráfaga de estrellas fugaces atravesando la galaxia |
| 5 | **Universo Infinito** | Corazón + Nombre + Galaxia juntos |

### Efectos Visuales
- **Galaxia espiral** con 5 brazos y distribución gaussiana
- **Polvo cósmico** (6,000 partículas de fondo)
- **6 nebulosas** animadas con pulsación
- **3 anillos orbitales** luminosos
- **25 corazones flotantes** en 3D
- **Estrellas fugaces** con estela de partículas
- **Glow central** pulsante
- **Morphing de partículas** (transición suave entre formas)

### Interacción
- **Mouse/Touch**: Controla la perspectiva de la cámara
- **Órbita automática**: La cámara gira suavemente alrededor de la galaxia
- **Botones de control**: Música, Corazón, Nombre, Cambiar escena, Lluvia de estrellas
- **Indicador de escena**: Navegación por dots en la parte superior

### Audio
- **Música generativa**: Acordes románticos sintetizados con Web Audio API
- **Efecto de latido**: Al activar el corazón
- **Efecto sparkle**: Al mostrar el nombre

---

## 🛠️ Personalización

Edita el objeto `CONFIG` al inicio de `app.js`:

```javascript
const CONFIG = {
    // Nombre que se forma con estrellas
    partnerName: 'May-Tec',
    
    // Mensajes que aparecen en la galaxia
    messages: [
        '✨ Eres mi universo entero ✨',
        '💖 Te amo más allá de las estrellas 💖',
        // ... añade los tuyos
    ],
    
    // Texto de dedicatoria (parte inferior)
    dedication: 'Esta galaxia fue creada con todo mi amor, solo para ti 💖',
    
    // Colores (valores hexadecimales)
    colors: {
        primary: 0xff3d7f,    // Rosa fuerte
        secondary: 0xc44dff,  // Púrpura
        accent: 0xff6b9d,     // Rosa suave
        // ...
    },
    
    // Cantidades de partículas
    starCount: 12000,
    heartParticles: 3000,
    nameParticles: 4000,
};
```

---

## 📁 Estructura del Proyecto

```
galaxia/
├── index.html      # Estructura HTML con loader, welcome screen, canvas y controles
├── styles.css      # Estilos CSS con variables, animaciones y responsive design
├── app.js          # Motor Three.js completo (galaxia, figuras, audio, escenas)
└── README.md       # Este archivo
```

---

## 🎮 Controles

| Botón | Función |
|-------|---------|
| 🎵 | Activar/desactivar música ambiental |
| 💖 | Mostrar/ocultar corazón 3D de partículas |
| ✨ | Mostrar/ocultar nombre "May-Tec" en estrellas |
| 🌌 | Cambiar entre las 5 escenas |
| 🌠 | Lanzar lluvia de estrellas fugaces |

Los **dots** en la parte superior permiten navegar directamente a cualquier escena.

---

## 💻 Tecnologías

- **HTML5** — Estructura semántica
- **CSS3** — Variables CSS, backdrop-filter, animaciones, Google Fonts (Great Vibes, Poppins, Orbitron)
- **JavaScript ES6+** — Módulos, async, destructuring
- **Three.js r128** — Renderizado 3D (WebGL)
- **Web Audio API** — Música generativa sin archivos de audio
- **Canvas 2D API** — Generación procedural de texturas y texto→partículas

---

## 🌐 Compatibilidad

| Navegador | Soporte |
|-----------|---------|
| Chrome 80+ | ✅ Completo |
| Firefox 75+ | ✅ Completo |
| Edge 80+ | ✅ Completo |
| Safari 14+ | ✅ Completo |
| Chrome Mobile | ✅ Touch + Responsive |
| Safari iOS | ✅ Touch + Responsive |

> Requiere soporte de WebGL. La mayoría de dispositivos modernos lo tienen habilitado.

---

## ⚡ Rendimiento

- Pixel ratio limitado a 2x para evitar sobrecarga en pantallas HiDPI
- `depthWrite: false` y `AdditiveBlending` para partículas eficientes
- Texturas procedurales (sin archivos externos)
- Animación optimizada con `requestAnimationFrame`
- Soporte de `prefers-reduced-motion` para accesibilidad
- Fuentes precargadas con `preconnect`

---

## 📝 Licencia

Proyecto creado con ❤️ por **May-Tec**. Uso libre para fines personales.
