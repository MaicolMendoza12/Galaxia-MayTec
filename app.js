/* ============================================
   MAY-TEC GALAXIA ROMÁNTICA 3D — v3.0 PRO
   Big Bang → Formación progresiva → Galaxia
   Nombre letra a letra · Corazón 3D · Estrellas fugaces
   Audio romántico · Config sin backend
   ============================================ */

// ============================================
// CONFIGURACIÓN POR DEFECTO (modificable por el usuario)
// ============================================
const DEFAULTS = {
    partnerName: 'Mi Amor',
    dedication: 'Esta galaxia fue creada con todo mi amor, solo para ti 💖',
    messages: [
        '✨ Eres mi universo entero ✨',
        '💖 Te amo más allá de las estrellas 💖',
        'Cada estrella brilla por ti ⭐',
        'Para siempre juntos, tú y yo ❤️',
        'Eres lo más hermoso del cosmos 🌌',
        'Mi corazón es tuyo por siempre 💕',
        'Contigo todo es magia infinita ✨',
        'Eres la luz que ilumina mi vida 🌟',
        'Nuestro amor es más grande que el universo 💫',
        'Escribí tu nombre en las estrellas 🌠',
        'Cada latido de mi corazón dice tu nombre 💓',
        'Eres mi sueño hecho realidad ✨',
        'El destino nos unió entre galaxias 🌌',
        'Mi mundo eres tú, solo tú 💖'
    ]
};

// Estado de configuración actual
let userConfig = {
    partnerName: DEFAULTS.partnerName,
    dedication: DEFAULTS.dedication,
    messages: [...DEFAULTS.messages]
};

// ============================================
// COLORES VIBRANTES Y VARIADOS
// ============================================
const COLORS = {
    pink:       0xff3d7f,
    hotPink:    0xff1493,
    purple:     0xc44dff,
    deepPurple: 0x7b2ff7,
    rose:       0xff6b9d,
    red:        0xff1744,
    lightPink:  0xffb6d9,
    gold:       0xffd700,
    cyan:       0x00e5ff,
    teal:       0x1de9b6,
    orange:     0xff9100,
    magenta:    0xff00ff,
    lavender:   0xb388ff,
    coral:      0xff6f61,
    sky:        0x82b1ff,
    background: 0x020005
};

// ============================================
// CONSTANTES DE PARTÍCULAS
// ============================================
const COUNTS = {
    explosionParticles: 5000,
    galaxyStars:  15000,
    cosmicDust:    8000,
    heartParticles: 3500,
    nameParticles:  5000,
    shootingStars:    10,
    floatingHearts:   30,
    sparkleParticles: 2000,
    ringOrbits: 4
};

// ============================================
// ESTADO GLOBAL
// ============================================
let scene, camera, renderer, clock;
let elapsedTime = 0;
let mouseX = 0, mouseY = 0, targetMX = 0, targetMY = 0;
let isStarted = false;

// Fases de la experiencia
const PHASES = ['darkness', 'explosion', 'forming', 'galaxy', 'complete'];
let currentPhase = 'darkness';
let phaseStartTime = 0;

// Objetos 3D
let explosionPoints, galaxyPoints, dustPoints, heartPoints, namePoints, sparklePoints;
let nebulaSprites = [];
let orbitalRings = [];
let shootingStars = [];
let floatingHearts = [];
let coreGlow, coreGlow2;

// Estado interacción
let heartVisible = false;
let nameVisible = false;
let currentMsgIndex = 0;
let msgTimer = null;
let audioCtx = null;
let musicPlaying = false;

// Morphing
let heartTargetPos = null, heartScatterPos = null;
let nameTargetPos = null, nameScatterPos = null;

// Explosión
let explosionVelocities = null;
let explosionActive = false;

// ============================================
// HELPERS
// ============================================
function gaussRand() {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * 0.5;
}

function lerp(a, b, t) { return a + (b - a) * t; }

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function sanitize(str) {
    const el = document.createElement('div');
    el.textContent = str;
    return el.innerHTML;
}

// ============================================
// TEXTURAS PROCEDURALES
// ============================================
function texStar() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.08, 'rgba(255,230,240,0.95)');
    g.addColorStop(0.25, 'rgba(255,107,157,0.5)');
    g.addColorStop(0.5, 'rgba(196,77,255,0.15)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c);
}

function texGlow(r, g, b) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.15, `rgba(${r},${g},${b},0.7)`);
    gr.addColorStop(0.4, `rgba(${r},${g},${b},0.2)`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(c);
}

function texSoft() {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.4)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0,0,32,32);
    return new THREE.CanvasTexture(c);
}

// ============================================
// INIT
// ============================================
function init() {
    clock = new THREE.Clock();

    scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.background);

    camera = new THREE.PerspectiveCamera(65, window.innerWidth/window.innerHeight, 0.1, 8000);
    camera.position.set(0, 0, 5); // Empieza muy cerca (oscuridad)
    camera.lookAt(0,0,0);

    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('galaxy-canvas'),
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.3; // Empieza oscuro

    // Pre-crear todos los objetos (invisibles)
    createExplosion();
    createGalaxy();
    createDust();
    createNebulae();
    createHeart();
    createSparkles();
    createOrbitalRings();
    createShootingStars();
    createFloatingHearts();
    createCoreGlow();
    createLights();

    // Ocultar todo al inicio
    hideAllObjects();

    setupEvents();
    animate();
}

function hideAllObjects() {
    if (galaxyPoints) { galaxyPoints.visible = false; galaxyPoints.material.opacity = 0; }
    if (dustPoints) { dustPoints.visible = false; dustPoints.material.opacity = 0; }
    if (heartPoints) { heartPoints.visible = false; heartPoints.material.opacity = 0; }
    if (namePoints) { namePoints.visible = false; namePoints.material.opacity = 0; }
    if (sparklePoints) { sparklePoints.visible = false; sparklePoints.material.opacity = 0; }
    if (explosionPoints) { explosionPoints.visible = false; explosionPoints.material.opacity = 0; }
    nebulaSprites.forEach(s => { s.visible = false; s.material.opacity = 0; });
    orbitalRings.forEach(r => { r.visible = false; r.material.opacity = 0; });
    floatingHearts.forEach(h => { h.visible = false; h.material.opacity = 0; });
    if (coreGlow) { coreGlow.visible = false; coreGlow.material.opacity = 0; }
    if (coreGlow2) { coreGlow2.visible = false; coreGlow2.material.opacity = 0; }
}

// ============================================
// EXPLOSIÓN / BIG BANG
// ============================================
function createExplosion() {
    const count = COUNTS.explosionParticles;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    const palette = [
        new THREE.Color(COLORS.pink),
        new THREE.Color(COLORS.cyan),
        new THREE.Color(COLORS.gold),
        new THREE.Color(COLORS.purple),
        new THREE.Color(COLORS.teal),
        new THREE.Color(COLORS.orange),
        new THREE.Color(COLORS.magenta),
        new THREE.Color(COLORS.coral),
        new THREE.Color(0xffffff),
    ];

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        // Todo empieza en el centro
        pos[i3] = 0; pos[i3+1] = 0; pos[i3+2] = 0;

        // Velocidad radial aleatoria (esférica)
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1 + Math.random() * 5;
        vel[i3]   = Math.sin(phi) * Math.cos(theta) * speed;
        vel[i3+1] = Math.sin(phi) * Math.sin(theta) * speed;
        vel[i3+2] = Math.cos(phi) * speed;

        // Color variado
        const c = palette[Math.floor(Math.random() * palette.length)];
        col[i3] = c.r; col[i3+1] = c.g; col[i3+2] = c.b;
    }

    explosionVelocities = vel;

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    explosionPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 3.5,
        sizeAttenuation: true,
        map: texStar(),
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));

    scene.add(explosionPoints);
}

// ============================================
// GALAXIA ESPIRAL (15K estrellas, más colorida)
// ============================================
function createGalaxy() {
    const count = COUNTS.galaxyStars;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const armColors = [
        new THREE.Color(COLORS.pink),
        new THREE.Color(COLORS.cyan),
        new THREE.Color(COLORS.gold),
        new THREE.Color(COLORS.purple),
        new THREE.Color(COLORS.teal),
    ];

    const arms = 5, spin = 3.2, maxR = 250;

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const r = Math.pow(Math.random(), 1.4) * maxR;
        const armIdx = i % arms;
        const armAngle = (armIdx / arms) * Math.PI * 2;
        const angle = armAngle + r * spin * 0.007;

        const spread = r * 0.3;
        pos[i3]   = Math.cos(angle) * r + gaussRand() * spread;
        pos[i3+1] = gaussRand() * r * 0.06;
        pos[i3+2] = Math.sin(angle) * r + gaussRand() * spread;

        // Color por brazo + variación
        const baseColor = armColors[armIdx].clone();
        const t = r / maxR;
        // Centro más blanco/brillante
        baseColor.lerp(new THREE.Color(0xffffff), (1 - t) * 0.3);

        // Estrellas especiales aleatorias
        if (Math.random() < 0.03) baseColor.copy(new THREE.Color(COLORS.gold));
        if (Math.random() < 0.02) baseColor.copy(new THREE.Color(COLORS.coral));

        col[i3] = baseColor.r; col[i3+1] = baseColor.g; col[i3+2] = baseColor.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    galaxyPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 2.5,
        sizeAttenuation: true,
        map: texStar(),
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));

    scene.add(galaxyPoints);
}

// ============================================
// POLVO CÓSMICO (multicolor)
// ============================================
function createDust() {
    const count = COUNTS.cosmicDust;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const dustColors = [
        [1.0, 0.4, 0.6],   // rosa
        [0.77, 0.3, 1.0],  // lila
        [0.0, 0.9, 1.0],   // cyan
        [1.0, 0.84, 0.0],  // oro
        [0.11, 0.91, 0.71],// teal
        [1.0, 0.57, 0.0],  // naranja
        [1.0, 0.7, 0.85],  // rosa claro
        [0.51, 0.71, 1.0], // cielo
    ];

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 60 + Math.random() * 700;

        pos[i3]   = r * Math.sin(phi) * Math.cos(theta);
        pos[i3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.2;
        pos[i3+2] = r * Math.cos(phi);

        const c = dustColors[Math.floor(Math.random() * dustColors.length)];
        col[i3] = c[0]; col[i3+1] = c[1]; col[i3+2] = c[2];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    dustPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 0.9,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));

    scene.add(dustPoints);
}

// ============================================
// NEBULOSAS (más colores, más grandes)
// ============================================
function createNebulae() {
    const configs = [
        { pos: [100, 30, -80],  scale: 160, color: COLORS.pink, op: 0.1 },
        { pos: [-110, -20, -100], scale: 190, color: COLORS.deepPurple, op: 0.08 },
        { pos: [50, -40, 70],   scale: 130, color: COLORS.cyan, op: 0.07 },
        { pos: [-70, 50, 50],   scale: 170, color: COLORS.rose, op: 0.06 },
        { pos: [0, 5, -40],     scale: 100, color: COLORS.gold, op: 0.09 },
        { pos: [-40, 25, -140], scale: 200, color: COLORS.teal, op: 0.05 },
        { pos: [80, -15, 100],  scale: 140, color: COLORS.magenta, op: 0.06 },
        { pos: [-90, 0, 30],    scale: 150, color: COLORS.orange, op: 0.04 },
    ];

    const tex = texGlow(255, 180, 220);

    configs.forEach(cfg => {
        const mat = new THREE.SpriteMaterial({
            map: tex, color: cfg.color,
            transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const s = new THREE.Sprite(mat);
        s.position.set(...cfg.pos);
        s.scale.set(cfg.scale, cfg.scale, 1);
        s.userData = { baseOp: cfg.op, baseY: cfg.pos[1] };
        s.visible = false;
        nebulaSprites.push(s);
        scene.add(s);
    });
}

// ============================================
// CORAZÓN 3D PARAMÉTRICO
// ============================================
function createHeart() {
    const count = COUNTS.heartParticles;
    const geo = new THREE.BufferGeometry();
    const target = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const heartColors = [
        new THREE.Color(COLORS.pink),
        new THREE.Color(COLORS.hotPink),
        new THREE.Color(COLORS.red),
        new THREE.Color(COLORS.rose),
        new THREE.Color(COLORS.coral),
        new THREE.Color(COLORS.gold),
    ];

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const t = (i / count) * Math.PI * 2;
        const sc = 2.6;

        let x = sc * 16 * Math.pow(Math.sin(t), 3);
        let y = sc * (13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
        let z = (Math.random() - 0.5) * 12;

        const sp = Math.random() * 4.5;
        x += (Math.random()-0.5)*sp;
        y += (Math.random()-0.5)*sp;
        z += (Math.random()-0.5)*sp*2;

        target[i3]=x; target[i3+1]=y; target[i3+2]=z;

        // Scatter esférico
        const a1 = Math.random()*Math.PI*2, a2 = Math.random()*Math.PI*2;
        const r = 40 + Math.random()*100;
        scatter[i3]=Math.cos(a1)*Math.sin(a2)*r;
        scatter[i3+1]=Math.sin(a1)*r*0.4;
        scatter[i3+2]=Math.cos(a2)*r;

        const c = heartColors[Math.floor(Math.random()*heartColors.length)];
        col[i3]=c.r; col[i3+1]=c.g; col[i3+2]=c.b;
    }

    heartTargetPos = target;
    heartScatterPos = scatter;

    geo.setAttribute('position', new THREE.BufferAttribute(scatter.slice(), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.userData = { targetPositions: target, scatterPositions: scatter };

    heartPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 2.5,
        sizeAttenuation: true,
        map: texStar(),
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    heartPoints.position.set(0, 15, 0);
    heartPoints.visible = false;
    scene.add(heartPoints);
}

// ============================================
// NOMBRE CON PARTÍCULAS (generado desde Canvas)
// ============================================
function createNameParticles(name) {
    // Limpiar anterior si existe
    if (namePoints) {
        scene.remove(namePoints);
        namePoints.geometry.dispose();
        namePoints.material.dispose();
    }

    const count = COUNTS.nameParticles;
    const geo = new THREE.BufferGeometry();
    const target = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const textPts = getTextPoints(name, count);

    const nameColors = [
        new THREE.Color(COLORS.cyan),
        new THREE.Color(COLORS.pink),
        new THREE.Color(COLORS.gold),
        new THREE.Color(COLORS.teal),
        new THREE.Color(COLORS.lavender),
        new THREE.Color(COLORS.orange),
        new THREE.Color(0xffffff),
    ];

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        if (i < textPts.length) {
            target[i3]  = textPts[i].x;
            target[i3+1]= textPts[i].y;
            target[i3+2]= (Math.random()-0.5)*8;
        } else {
            const idx = Math.floor(Math.random()*Math.max(1,textPts.length));
            if (textPts.length > 0) {
                target[i3]  = textPts[idx].x + (Math.random()-0.5)*10;
                target[i3+1]= textPts[idx].y + (Math.random()-0.5)*10;
            } else {
                target[i3]  = (Math.random()-0.5)*80;
                target[i3+1]= (Math.random()-0.5)*40;
            }
            target[i3+2]= (Math.random()-0.5)*20;
        }

        const a1=Math.random()*Math.PI*2, a2=Math.random()*Math.PI*2, r=50+Math.random()*120;
        scatter[i3]=Math.cos(a1)*r;
        scatter[i3+1]=Math.sin(a1)*r*0.35;
        scatter[i3+2]=Math.sin(a2)*r;

        const c = nameColors[Math.floor(Math.random()*nameColors.length)];
        col[i3]=c.r; col[i3+1]=c.g; col[i3+2]=c.b;
    }

    nameTargetPos = target;
    nameScatterPos = scatter;

    geo.setAttribute('position', new THREE.BufferAttribute(scatter.slice(), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.userData = { targetPositions: target, scatterPositions: scatter };

    namePoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 2.0,
        sizeAttenuation: true,
        map: texStar(),
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    namePoints.position.set(0, 15, 0);
    namePoints.visible = false;
    scene.add(namePoints);
}

function getTextPoints(text, maxPts) {
    const cvs = document.createElement('canvas');
    cvs.width = 512; cvs.height = 256;
    const ctx = cvs.getContext('2d');

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.fillStyle = '#fff';

    // Ajustar tamaño de fuente según largo del texto
    const fontSize = Math.max(40, Math.min(100, 500 / text.length));
    ctx.font = `bold ${fontSize}px Orbitron, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cvs.width/2, cvs.height/2);

    const data = ctx.getImageData(0,0,cvs.width,cvs.height).data;
    const whites = [];

    for (let y = 0; y < cvs.height; y += 2) {
        for (let x = 0; x < cvs.width; x += 2) {
            if (data[(y*cvs.width+x)*4] > 128) {
                whites.push({
                    x: (x/cvs.width - 0.5) * 130,
                    y: -(y/cvs.height - 0.5) * 65
                });
            }
        }
    }

    const pts = [];
    const need = Math.min(maxPts, whites.length * 4);
    for (let i = 0; i < need; i++) {
        const p = whites[Math.floor(Math.random()*whites.length)];
        if (p) {
            pts.push({
                x: p.x + (Math.random()-0.5)*2,
                y: p.y + (Math.random()-0.5)*2
            });
        }
    }
    return pts;
}

// ============================================
// SPARKLES (partículas de brillo ambiental)
// ============================================
function createSparkles() {
    const count = COUNTS.sparkleParticles;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const sparkColors = [
        [1,1,1], [1,0.84,0], [0,0.9,1], [1,0.42,0.62], [0.11,0.91,0.71]
    ];

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const theta = Math.random()*Math.PI*2;
        const phi = Math.acos(2*Math.random()-1);
        const r = 30 + Math.random()*400;
        pos[i3]   = r*Math.sin(phi)*Math.cos(theta);
        pos[i3+1] = r*Math.sin(phi)*Math.sin(theta)*0.3;
        pos[i3+2] = r*Math.cos(phi);

        const c = sparkColors[Math.floor(Math.random()*sparkColors.length)];
        col[i3]=c[0]; col[i3+1]=c[1]; col[i3+2]=c[2];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    sparklePoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 1.5,
        sizeAttenuation: true,
        map: texSoft(),
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    sparklePoints.visible = false;
    scene.add(sparklePoints);
}

// ============================================
// ANILLOS ORBITALES (colores variados)
// ============================================
function createOrbitalRings() {
    const cfgs = [
        { radius: 90,  color: COLORS.pink,   op: 0.14, tilt: 0.3 },
        { radius: 130, color: COLORS.cyan,   op: 0.10, tilt: -0.25 },
        { radius: 170, color: COLORS.gold,   op: 0.08, tilt: 0.45 },
        { radius: 210, color: COLORS.purple,  op: 0.06, tilt: -0.15 },
    ];

    cfgs.forEach(cfg => {
        const geo = new THREE.TorusGeometry(cfg.radius, 0.35, 8, 220);
        const mat = new THREE.MeshBasicMaterial({
            color: cfg.color, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(geo, mat);
        ring.rotation.x = Math.PI/2 + cfg.tilt;
        ring.userData = { baseOp: cfg.op, tilt: cfg.tilt };
        ring.visible = false;
        orbitalRings.push(ring);
        scene.add(ring);
    });
}

// ============================================
// ESTRELLAS FUGACES
// ============================================
function createShootingStars() {
    const tex = texSoft();
    for (let i = 0; i < COUNTS.shootingStars; i++) {
        const headGeo = new THREE.BufferGeometry();
        headGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0]), 3));
        const headMat = new THREE.PointsMaterial({
            size: 5, map: tex, color: 0xffffff,
            transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const head = new THREE.Points(headGeo, headMat);

        const trailN = 35;
        const tGeo = new THREE.BufferGeometry();
        const tPos = new Float32Array(trailN*3);
        const tCol = new Float32Array(trailN*3);

        // Trail multicolor
        const trailHues = [
            [1, 0.85, 0.95],  // blanco rosado
            [0, 0.9, 1],      // cyan
            [1, 0.84, 0],     // oro
        ];
        const trailHue = trailHues[i % trailHues.length];

        for (let t = 0; t < trailN; t++) {
            const f = 1 - t/trailN;
            tCol[t*3]   = trailHue[0]*f;
            tCol[t*3+1] = trailHue[1]*f;
            tCol[t*3+2] = trailHue[2]*f;
        }

        tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
        tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));

        const tMat = new THREE.PointsMaterial({
            size: 2.2, map: tex, vertexColors: true,
            transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const trail = new THREE.Points(tGeo, tMat);

        const grp = new THREE.Group();
        grp.add(head); grp.add(trail);
        grp.visible = false;

        shootingStars.push({
            group: grp, head, trail,
            trailHistory: [], active: false,
            pos: new THREE.Vector3(), dir: new THREE.Vector3(),
            life: 0, maxLife: 0
        });
        scene.add(grp);
    }
}

function launchStar() {
    const s = shootingStars.find(x => !x.active);
    if (!s) return;

    const a = Math.random()*Math.PI*2;
    const d = 220 + Math.random()*250;
    s.pos.set(Math.cos(a)*d, (Math.random()-0.2)*180, Math.sin(a)*d);
    s.dir.set(
        -s.pos.x + (Math.random()-0.5)*120,
        -s.pos.y + (Math.random()-0.5)*60,
        -s.pos.z + (Math.random()-0.5)*120
    ).normalize().multiplyScalar(3.5 + Math.random()*2);

    s.life = 0;
    s.maxLife = 70 + Math.random()*50;
    s.active = true;
    s.group.visible = true;
    s.trailHistory = [];
    s.head.material.opacity = 1;
    s.trail.material.opacity = 0.8;
}

// ============================================
// CORAZONES FLOTANTES
// ============================================
function createFloatingHearts() {
    const heartColors = [COLORS.pink, COLORS.hotPink, COLORS.rose, COLORS.coral, COLORS.red, COLORS.cyan, COLORS.gold, COLORS.teal];

    for (let i = 0; i < COUNTS.floatingHearts; i++) {
        const shape = new THREE.Shape();
        const s = 0.4 + Math.random()*1.2;
        shape.moveTo(0, s*0.7);
        shape.bezierCurveTo(0,s,-s,s,-s,s*0.5);
        shape.bezierCurveTo(-s,0,0,-s*0.2,0,-s*0.7);
        shape.bezierCurveTo(0,-s*0.2,s,0,s,s*0.5);
        shape.bezierCurveTo(s,s,0,s,0,s*0.7);

        const geo = new THREE.ShapeGeometry(shape);
        const color = new THREE.Color(heartColors[i % heartColors.length]);
        const mat = new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geo, mat);
        const theta = Math.random()*Math.PI*2;
        const phi = Math.random()*Math.PI;
        const r = 50 + Math.random()*200;
        mesh.position.set(
            r*Math.sin(phi)*Math.cos(theta),
            r*Math.sin(phi)*Math.sin(theta)*0.35,
            r*Math.cos(phi)
        );
        mesh.rotation.z = Math.random()*Math.PI;
        mesh.userData = {
            baseY: mesh.position.y,
            speed: 0.3+Math.random()*0.8,
            phase: Math.random()*Math.PI*2,
            targetOp: 0.1 + Math.random()*0.18,
            rotSpeed: (Math.random()-0.5)*0.025
        };
        mesh.visible = false;
        floatingHearts.push(mesh);
        scene.add(mesh);
    }
}

// ============================================
// GLOW CENTRAL
// ============================================
function createCoreGlow() {
    const t1 = texGlow(255, 100, 180);
    coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: t1, color: COLORS.pink,
        transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
    }));
    coreGlow.scale.set(70,70,1);
    coreGlow.visible = false;
    scene.add(coreGlow);

    const t2 = texGlow(100, 60, 200);
    coreGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({
        map: t2, color: COLORS.purple,
        transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
    }));
    coreGlow2.scale.set(140,140,1);
    coreGlow2.visible = false;
    scene.add(coreGlow2);
}

// ============================================
// LUCES
// ============================================
function createLights() {
    scene.add(new THREE.AmbientLight(0x220022, 0.4));
    const l1 = new THREE.PointLight(COLORS.pink, 2.5, 400);
    scene.add(l1);
    const l2 = new THREE.PointLight(COLORS.cyan, 1.5, 300);
    l2.position.set(70, 50, -70);
    scene.add(l2);
    const l3 = new THREE.PointLight(COLORS.gold, 1, 250);
    l3.position.set(-50, -30, 60);
    scene.add(l3);
}

// ============================================
// SISTEMA DE FASES (Big Bang progresivo)
// ============================================
function startPhase(name) {
    currentPhase = name;
    phaseStartTime = elapsedTime;

    const phaseEl = document.getElementById('phase-indicator');
    const fillEl = document.getElementById('phase-fill');
    const textEl = document.getElementById('phase-text');

    switch (name) {
        case 'explosion':
            phaseEl.classList.remove('hidden');
            phaseEl.classList.add('show');
            textEl.textContent = 'El Big Bang del amor...';
            fillEl.style.width = '0%';

            // Flash visual
            const flash = document.getElementById('explosion-flash');
            flash.classList.add('flash');
            setTimeout(() => flash.classList.remove('flash'), 3000);

            // Sonido de explosión
            playExplosionSfx();

            // Activar partículas de explosión
            explosionPoints.visible = true;
            explosionPoints.material.opacity = 1;
            explosionActive = true;

            // Core glow aparece inmediatamente
            coreGlow.visible = true;
            coreGlow2.visible = true;
            break;

        case 'forming':
            textEl.textContent = 'Formando las estrellas...';
            fillEl.style.width = '25%';

            // Galaxia empieza a aparecer gradualmente
            galaxyPoints.visible = true;
            dustPoints.visible = true;
            sparklePoints.visible = true;

            // Fade in galaxia
            animateVal(galaxyPoints.material, 'opacity', 0, 0.95, 6000);
            animateVal(dustPoints.material, 'opacity', 0, 0.35, 5000);
            animateVal(sparklePoints.material, 'opacity', 0, 0.5, 4000);

            // Nebulosas aparecen una a una
            nebulaSprites.forEach((s, i) => {
                setTimeout(() => {
                    s.visible = true;
                    animateVal(s.material, 'opacity', 0, s.userData.baseOp, 3000);
                }, i * 800);
            });

            // Anillos aparecen
            orbitalRings.forEach((r, i) => {
                setTimeout(() => {
                    r.visible = true;
                    animateVal(r.material, 'opacity', 0, r.userData.baseOp, 2500);
                }, 2000 + i * 600);
            });

            // Después pasar a fase galaxy
            setTimeout(() => startPhase('galaxy'), 8000);
            break;

        case 'galaxy':
            textEl.textContent = 'Tu galaxia está lista...';
            fillEl.style.width = '60%';

            // Corazones flotantes
            floatingHearts.forEach((h, i) => {
                setTimeout(() => {
                    h.visible = true;
                    animateVal(h.material, 'opacity', 0, h.userData.targetOp, 2000);
                }, i * 100);
            });

            // Estrellas fugaces automáticas
            setInterval(() => {
                if (isStarted && Math.random() < 0.4) launchStar();
            }, 1800);

            setTimeout(() => startPhase('complete'), 5000);
            break;

        case 'complete':
            fillEl.style.width = '100%';
            textEl.textContent = '💖 Galaxia completa 💖';

            // Ocultar indicador de fase
            setTimeout(() => {
                phaseEl.classList.remove('show');
                phaseEl.classList.add('hidden');
            }, 3000);

            // Mostrar controles y dedicatoria
            setTimeout(() => {
                ['controls', 'dedication', 'footer-credit'].forEach(id => {
                    const el = document.getElementById(id);
                    el.classList.remove('hidden');
                    el.classList.add('show');
                });
                document.querySelector('.dedication-text').textContent = userConfig.dedication;
            }, 1000);

            // Revelar nombre letra a letra
            setTimeout(() => {
                revealNameLetterByLetter(userConfig.partnerName);
            }, 2500);

            // Mensajes románticos
            setTimeout(startMessages, 10000);
            break;
    }
}

// ============================================
// NOMBRE LETRA A LETRA (DOM)
// ============================================
function revealNameLetterByLetter(name) {
    const container = document.getElementById('name-letters');
    const overlay = document.getElementById('name-reveal');

    container.innerHTML = '';
    overlay.classList.remove('hidden');
    overlay.classList.add('show');

    // Sanitizar: crear spans de texto
    const letters = name.split('');
    letters.forEach((char, i) => {
        const span = document.createElement('span');
        span.className = 'letter';
        span.textContent = char === ' ' ? '\u00A0' : char;
        container.appendChild(span);

        // Revelar con delay creciente
        setTimeout(() => {
            span.classList.add('visible');
            playLetterSfx(i);

            // El glow empieza después de que aparezca
            setTimeout(() => span.classList.add('glow'), 600);
        }, 400 + i * 350);
    });

    // Desaparecer el nombre del DOM después
    const totalTime = 400 + letters.length * 350 + 5000;
    setTimeout(() => {
        overlay.style.transition = 'opacity 3s ease';
        overlay.classList.remove('show');
        overlay.classList.add('hidden');
    }, totalTime);
}

// ============================================
// MORPHING DE PARTÍCULAS
// ============================================
function morphTo(points, toTarget, duration) {
    if (!points || !points.geometry.userData.targetPositions) return;
    const arr = points.geometry.attributes.position.array;
    const dest = toTarget
        ? points.geometry.userData.targetPositions
        : points.geometry.userData.scatterPositions;
    const start = new Float32Array(arr);
    const t0 = performance.now();

    function step() {
        const t = Math.min((performance.now() - t0) / duration, 1);
        const e = easeInOutQuart(t);
        for (let i = 0; i < arr.length; i++) {
            arr[i] = start[i] + (dest[i] - start[i]) * e;
        }
        points.geometry.attributes.position.needsUpdate = true;
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateVal(obj, prop, from, to, dur, cb) {
    const t0 = performance.now();
    function step() {
        const t = Math.min((performance.now()-t0)/dur, 1);
        obj[prop] = from + (to-from)*easeOutCubic(t);
        if (t < 1) requestAnimationFrame(step);
        else if (cb) cb();
    }
    requestAnimationFrame(step);
}

// ============================================
// CONTROLES DE FIGURAS
// ============================================
function toggleHeart() {
    heartVisible = !heartVisible;
    const btn = document.getElementById('heart-btn');
    if (heartVisible) {
        heartPoints.visible = true;
        btn.classList.add('active');
        playHeartbeatSfx();
        animateVal(heartPoints.material, 'opacity', 0, 0.95, 1800);
        morphTo(heartPoints, true, 3000);
    } else {
        btn.classList.remove('active');
        morphTo(heartPoints, false, 1500);
        animateVal(heartPoints.material, 'opacity', heartPoints.material.opacity, 0, 1500, () => {
            heartPoints.visible = false;
        });
    }
}

function toggleName3D() {
    nameVisible = !nameVisible;
    const btn = document.getElementById('name-btn');
    if (nameVisible) {
        namePoints.visible = true;
        btn.classList.add('active');
        playSparkle();
        animateVal(namePoints.material, 'opacity', 0, 0.9, 1800);
        morphTo(namePoints, true, 3000);
    } else {
        btn.classList.remove('active');
        morphTo(namePoints, false, 1500);
        animateVal(namePoints.material, 'opacity', namePoints.material.opacity, 0, 1500, () => {
            namePoints.visible = false;
        });
    }
}

// ============================================
// AUDIO ROMÁNTICO MEJORADO
// ============================================
function getAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function playRomanticMusic() {
    getAudio();
    musicPlaying = true;
    scheduleProgression();
}

function scheduleProgression() {
    if (!musicPlaying || !audioCtx) return;

    // Progresiones más románticas (piano-like con arpegio)
    const progressions = [
        [261.63, 329.63, 392.00, 523.25],  // C maj7
        [220.00, 261.63, 329.63, 440.00],  // Am
        [174.61, 220.00, 261.63, 349.23],  // F maj7
        [196.00, 246.94, 293.66, 392.00],  // G
        [233.08, 293.66, 349.23, 466.16],  // Bb
        [261.63, 311.13, 392.00, 523.25],  // Cm (mi menor feeling)
    ];

    const prog = progressions[Math.floor(Math.random()*progressions.length)];
    const now = audioCtx.currentTime;

    // Arpegio (notas escalonadas como un piano)
    prog.forEach((freq, i) => {
        // Oscilador principal
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i*0.2);
        osc.detune.setValueAtTime((Math.random()-0.5)*6, now); // sutil desafinación

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(500 + Math.random()*300, now);

        gain.gain.setValueAtTime(0, now + i*0.2);
        gain.gain.linearRampToValueAtTime(0.022, now + i*0.2 + 0.8);
        gain.gain.linearRampToValueAtTime(0.015, now + i*0.2 + 3);
        gain.gain.linearRampToValueAtTime(0, now + i*0.2 + 5.5);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now + i*0.2);
        osc.stop(now + i*0.2 + 6);

        // Sub-octava muy suave para profundidad
        if (i === 0) {
            const sub = audioCtx.createOscillator();
            const subG = audioCtx.createGain();
            sub.type = 'sine';
            sub.frequency.setValueAtTime(freq / 2, now);
            subG.gain.setValueAtTime(0, now);
            subG.gain.linearRampToValueAtTime(0.008, now + 1);
            subG.gain.linearRampToValueAtTime(0, now + 5);
            sub.connect(subG);
            subG.connect(audioCtx.destination);
            sub.start(now);
            sub.stop(now + 5.5);
        }
    });

    setTimeout(() => { if (musicPlaying) scheduleProgression(); }, 4800);
}

function stopMusic() { musicPlaying = false; }

function playExplosionSfx() {
    const ctx = getAudio();
    const now = ctx.currentTime;

    // Noise burst
    const bufSize = ctx.sampleRate * 1.5;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random()*2-1) * Math.exp(-i/(ctx.sampleRate*0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const noiseGain = ctx.createGain();
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(2000, now);
    noiseFilter.frequency.linearRampToValueAtTime(100, now+1.5);

    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.linearRampToValueAtTime(0, now+1.5);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // Low boom
    const boom = ctx.createOscillator();
    const boomG = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(80, now);
    boom.frequency.exponentialRampToValueAtTime(20, now+1);
    boomG.gain.setValueAtTime(0.2, now);
    boomG.gain.linearRampToValueAtTime(0, now+1.2);
    boom.connect(boomG);
    boomG.connect(ctx.destination);
    boom.start(now);
    boom.stop(now+1.5);
}

function playHeartbeatSfx() {
    const ctx = getAudio();
    const now = ctx.currentTime;
    [0, 0.25].forEach(d => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(50, now+d);
        g.gain.setValueAtTime(0, now+d);
        g.gain.linearRampToValueAtTime(0.1, now+d+0.06);
        g.gain.linearRampToValueAtTime(0, now+d+0.2);
        o.connect(g); g.connect(ctx.destination);
        o.start(now+d); o.stop(now+d+0.3);
    });
}

function playSparkle() {
    const ctx = getAudio();
    const now = ctx.currentTime;
    [660, 988, 1320, 1760].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now+i*0.06);
        g.gain.setValueAtTime(0, now+i*0.06);
        g.gain.linearRampToValueAtTime(0.035, now+i*0.06+0.04);
        g.gain.linearRampToValueAtTime(0, now+i*0.06+0.5);
        o.connect(g); g.connect(ctx.destination);
        o.start(now+i*0.06); o.stop(now+i*0.06+0.6);
    });
}

function playLetterSfx(index) {
    const ctx = getAudio();
    const now = ctx.currentTime;
    const baseFreq = 400 + index * 60; // Nota asciende por letra
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(baseFreq, now);
    o.frequency.linearRampToValueAtTime(baseFreq * 1.5, now + 0.15);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.04, now+0.03);
    g.gain.linearRampToValueAtTime(0, now+0.4);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now+0.5);
}

// ============================================
// MENSAJES ROMÁNTICOS
// ============================================
function startMessages() {
    showNextMsg();
}

function showNextMsg() {
    const msgs = userConfig.messages;
    if (currentMsgIndex >= msgs.length) { currentMsgIndex = 0; }

    const el = document.getElementById('romantic-message');
    const ov = document.getElementById('message-overlay');

    ov.classList.remove('hidden');
    ov.classList.add('show');

    // Reemplazar {nombre} con el nombre configurado
    let text = msgs[currentMsgIndex];
    el.textContent = text;
    el.classList.add('visible');

    setTimeout(() => {
        el.classList.remove('visible');
        setTimeout(() => {
            ov.classList.remove('show');
            ov.classList.add('hidden');
            currentMsgIndex++;
            msgTimer = setTimeout(showNextMsg, 6000);
        }, 2000);
    }, 5000);
}

// ============================================
// MODAL DE CONFIGURACIÓN
// ============================================
function openConfigModal() {
    const modal = document.getElementById('config-modal');
    document.getElementById('cfg-name').value = userConfig.partnerName;
    document.getElementById('cfg-dedication').value = userConfig.dedication;
    document.getElementById('cfg-messages').value = userConfig.messages.join('\n');
    modal.classList.remove('hidden');
    modal.classList.add('show');
}

function closeConfigModal() {
    const modal = document.getElementById('config-modal');
    modal.classList.remove('show');
    modal.classList.add('hidden');
}

function saveConfig() {
    const nameVal = document.getElementById('cfg-name').value.trim();
    const dedVal = document.getElementById('cfg-dedication').value.trim();
    const msgsVal = document.getElementById('cfg-messages').value.trim();

    if (nameVal) userConfig.partnerName = nameVal.substring(0, 20);
    if (dedVal) userConfig.dedication = dedVal.substring(0, 120);
    if (msgsVal) {
        userConfig.messages = msgsVal.split('\n')
            .map(m => m.trim())
            .filter(m => m.length > 0)
            .slice(0, 20); // máx 20 mensajes
    }

    // Actualizar dedicatoria visible
    const dedText = document.querySelector('.dedication-text');
    if (dedText) dedText.textContent = userConfig.dedication;

    // Recrear partículas del nombre
    createNameParticles(userConfig.partnerName);
    nameVisible = false;
    document.getElementById('name-btn').classList.remove('active');

    // Efecto visual de confirmación
    playSparkle();
    closeConfigModal();
}

// ============================================
// EVENTOS
// ============================================
function setupEvents() {
    document.addEventListener('mousemove', e => {
        targetMX = (e.clientX/window.innerWidth - 0.5)*2;
        targetMY = (e.clientY/window.innerHeight - 0.5)*2;
    });

    document.addEventListener('touchmove', e => {
        if (e.touches.length) {
            targetMX = (e.touches[0].clientX/window.innerWidth - 0.5)*2;
            targetMY = (e.touches[0].clientY/window.innerHeight - 0.5)*2;
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth/window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.getElementById('start-btn').addEventListener('click', startExperience);

    document.getElementById('music-toggle').addEventListener('click', () => {
        const btn = document.getElementById('music-toggle');
        if (musicPlaying) {
            stopMusic();
            btn.classList.remove('active');
            btn.querySelector('.ctrl-icon').textContent = '🔇';
        } else {
            playRomanticMusic();
            btn.classList.add('active');
            btn.querySelector('.ctrl-icon').textContent = '🎵';
        }
    });

    document.getElementById('heart-btn').addEventListener('click', toggleHeart);
    document.getElementById('name-btn').addEventListener('click', toggleName3D);
    document.getElementById('shooting-btn').addEventListener('click', () => {
        for (let i = 0; i < 6; i++) setTimeout(() => launchStar(), i*200);
        playSparkle();
    });
    document.getElementById('config-btn').addEventListener('click', openConfigModal);
    document.getElementById('modal-close').addEventListener('click', closeConfigModal);
    document.getElementById('cfg-save').addEventListener('click', saveConfig);

    // Cerrar modal al hacer clic fuera
    document.getElementById('config-modal').addEventListener('click', e => {
        if (e.target.id === 'config-modal') closeConfigModal();
    });
}

// ============================================
// INICIO DE EXPERIENCIA
// ============================================
function startExperience() {
    if (isStarted) return;
    isStarted = true;

    // Leer nombre del input
    const inputName = document.getElementById('input-name').value.trim();
    if (inputName) {
        userConfig.partnerName = inputName.substring(0, 20);
        // Actualizar mensajes que usan el nombre
        userConfig.dedication = `Esta galaxia fue creada con todo mi amor, solo para ti, ${sanitize(userConfig.partnerName)} 💖`;
    }

    // Crear partículas del nombre
    createNameParticles(userConfig.partnerName);

    // Fade out welcome
    const welcome = document.getElementById('welcome-screen');
    welcome.classList.add('fade-out');

    // Música automática
    setTimeout(() => {
        playRomanticMusic();
        document.getElementById('music-toggle').classList.add('active');
    }, 1000);

    // FASE 1: Explosión (2s después del fade)
    setTimeout(() => {
        welcome.style.display = 'none';
        startPhase('explosion');
    }, 2000);

    // FASE 2: Formándose (5s después)
    setTimeout(() => startPhase('forming'), 5500);
}

// ============================================
// LOOP DE ANIMACIÓN
// ============================================
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    elapsedTime = clock.getElapsedTime();

    mouseX += (targetMX - mouseX) * 0.035;
    mouseY += (targetMY - mouseY) * 0.035;

    // --- EXPLOSIÓN ---
    if (explosionActive && explosionPoints && explosionPoints.visible) {
        const pos = explosionPoints.geometry.attributes.position.array;
        const vel = explosionVelocities;
        const timeSinceExplosion = elapsedTime - phaseStartTime;

        if (timeSinceExplosion < 5) {
            const drag = Math.max(0.95, 1 - timeSinceExplosion * 0.08);
            for (let i = 0; i < pos.length; i += 3) {
                vel[i]   *= drag;
                vel[i+1] *= drag;
                vel[i+2] *= drag;
                pos[i]   += vel[i];
                pos[i+1] += vel[i+1];
                pos[i+2] += vel[i+2];
            }
            explosionPoints.geometry.attributes.position.needsUpdate = true;

            // Fade out progresivo de las partículas de explosión
            if (timeSinceExplosion > 2) {
                explosionPoints.material.opacity = Math.max(0, 1 - (timeSinceExplosion-2)/3);
            }
        } else {
            explosionActive = false;
            explosionPoints.visible = false;
        }
    }

    // --- GALAXIA ---
    if (galaxyPoints && galaxyPoints.visible) {
        galaxyPoints.rotation.y += 0.0004;
    }

    // --- POLVO ---
    if (dustPoints && dustPoints.visible) {
        dustPoints.rotation.y -= 0.0002;
        dustPoints.rotation.x = Math.sin(elapsedTime*0.06)*0.01;
    }

    // --- SPARKLES ---
    if (sparklePoints && sparklePoints.visible) {
        sparklePoints.rotation.y += 0.0001;
        // Twinkling
        const sArr = sparklePoints.geometry.attributes.position.array;
        for (let i = 0; i < Math.min(200, COUNTS.sparkleParticles); i++) {
            sArr[i*3+1] += Math.sin(elapsedTime*3 + i*0.5)*0.008;
        }
        sparklePoints.geometry.attributes.position.needsUpdate = true;
    }

    // --- NEBULOSAS ---
    nebulaSprites.forEach((s, i) => {
        if (!s.visible) return;
        const pulse = Math.sin(elapsedTime*0.2 + i*2)*0.35 + 1;
        s.material.opacity = Math.min(s.userData.baseOp * pulse, 0.2);
        s.position.y = s.userData.baseY + Math.sin(elapsedTime*0.12 + i*2.5)*4;
    });

    // --- ANILLOS ---
    orbitalRings.forEach((r, i) => {
        if (!r.visible) return;
        r.rotation.z += 0.0008*(i+1)*(i%2===0?1:-1);
        r.material.opacity = r.userData.baseOp + Math.sin(elapsedTime*0.4+i)*0.04;
    });

    // --- CORAZÓN ---
    if (heartPoints && heartPoints.visible) {
        const beat = 1 + Math.sin(elapsedTime*3.5)*0.12 + Math.sin(elapsedTime*7)*0.04;
        heartPoints.scale.set(beat, beat, beat);
        heartPoints.rotation.y = Math.sin(elapsedTime*0.5)*0.35;
        heartPoints.position.y = 15 + Math.sin(elapsedTime*0.8)*6;
    }

    // --- NOMBRE 3D ---
    if (namePoints && namePoints.visible) {
        namePoints.rotation.y = Math.sin(elapsedTime*0.4)*0.2;
        namePoints.position.y = 15 + Math.sin(elapsedTime*0.6)*4;
    }

    // --- ESTRELLAS FUGACES ---
    shootingStars.forEach(s => {
        if (!s.active) return;
        s.pos.add(s.dir);
        s.life++;

        const hP = s.head.geometry.attributes.position.array;
        hP[0]=s.pos.x; hP[1]=s.pos.y; hP[2]=s.pos.z;
        s.head.geometry.attributes.position.needsUpdate = true;

        s.trailHistory.unshift(s.pos.clone());
        if (s.trailHistory.length > 35) s.trailHistory.pop();

        const tA = s.trail.geometry.attributes.position.array;
        for (let t = 0; t < 35; t++) {
            const p = s.trailHistory[Math.min(t, s.trailHistory.length-1)];
            tA[t*3]=p.x; tA[t*3+1]=p.y; tA[t*3+2]=p.z;
        }
        s.trail.geometry.attributes.position.needsUpdate = true;

        const lifeR = s.life/s.maxLife;
        if (lifeR > 0.65) {
            const f = 1 - (lifeR-0.65)/0.35;
            s.head.material.opacity = f;
            s.trail.material.opacity = f*0.7;
        }

        if (s.life >= s.maxLife) {
            s.active = false;
            s.group.visible = false;
        }
    });

    // --- CORAZONES FLOTANTES ---
    floatingHearts.forEach(h => {
        if (!h.visible) return;
        const u = h.userData;
        h.position.y = u.baseY + Math.sin(elapsedTime*u.speed + u.phase)*6;
        h.rotation.z += u.rotSpeed;
        h.rotation.y = Math.sin(elapsedTime*0.25 + u.phase)*0.6;
    });

    // --- CORE GLOW ---
    if (coreGlow && coreGlow.visible) {
        const p = 1 + Math.sin(elapsedTime*1.2)*0.2;
        coreGlow.scale.set(70*p, 70*p, 1);
        animateGlowOpacity(coreGlow, 0.28);
    }
    if (coreGlow2 && coreGlow2.visible) {
        const p = 1 + Math.sin(elapsedTime*0.8)*0.15;
        coreGlow2.scale.set(140*p, 140*p, 1);
        animateGlowOpacity(coreGlow2, 0.12);
    }

    // --- CÁMARA ---
    if (isStarted) {
        const timeSinceStart = elapsedTime;

        if (currentPhase === 'explosion') {
            // Zoom out progresivo desde la explosión
            const zoomProgress = Math.min((elapsedTime - phaseStartTime) / 3.5, 1);
            const targetZ = 5 + easeOutCubic(zoomProgress) * 275;
            camera.position.z += (targetZ - camera.position.z)*0.04;
            camera.position.y += (50 - camera.position.y)*0.02;
            renderer.toneMappingExposure += (1.4 - renderer.toneMappingExposure)*0.03;
        } else {
            // Órbita suave
            const orbit = timeSinceStart * 0.00015;
            const dist = 280 + Math.sin(timeSinceStart*0.04)*35;
            const bx = Math.sin(orbit)*dist;
            const bz = Math.cos(orbit)*dist;
            const by = 95 + Math.sin(timeSinceStart*0.07)*30;

            camera.position.x += (bx + mouseX*80 - camera.position.x)*0.015;
            camera.position.y += (by - mouseY*40 - camera.position.y)*0.015;
            camera.position.z += (bz - camera.position.z)*0.015;
        }

        camera.lookAt(0, 5, 0);
    }

    renderer.render(scene, camera);
}

function animateGlowOpacity(sprite, target) {
    const diff = target - sprite.material.opacity;
    sprite.material.opacity += diff * 0.02;
}

// ============================================
// ARRANQUE
// ============================================
document.addEventListener('DOMContentLoaded', init);
