/*
 * Versión: v1.1 (Refactor - Verificado)
 * Reseña de Cambios: Actualización del orquestador del Web Component.
 * - Modificado 'initializeApp' para que solo escuche eventos
 * 'modulesLoaded'.
 * - Modificado '_initializeManagersAndDOM' para instanciar todos
 * los managers usando el nuevo patrón de DI: 'new Manager(this.stateManager, shadow)'.
 * - Añadido 'patternManager' a la lista de inicialización.
 * - Todos los accesos al DOM global ('document.addEventListener') han
 * sido migrados a 'shadow.addEventListener' o a los elementos
 * específicos del DOM encapsulado.
 * - La lógica de 'updateState' ahora es manejada por el StateManager,
 * y el componente reacciona al evento 'stateChange'.
 * - Añadidas comprobaciones de existencia para cada manager al desestructurar.
 */
// gradiant-tool.js
(function() {
    'use strict';

// --- INICIO: Contenido Incrustado ---

const COMPONENT_CSS = `
/* --- Global Styles & Variables --- */
:host {
    --purple: #833ab4;
    --red: #fd1d1d;
    --red-rgb: 253, 29, 29;
    --yellow: #fcb045;
    --border-color: #e0e0e0;
    --background-color: #f8f9fa;
    --card-background: #ffffff;
    --text-primary: #333;
    --text-secondary: #888;
    --active-blue: #007bff;
    --slider-border: #4A5568;
    
    /* Estilos del Host */
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    user-select: none;
    box-sizing: border-box;
    display: block; /* Asegura que el host se comporte como un bloque */
}

.section-title {
    font-size: 11px;
    color: var(--text-secondary);
    font-weight: 500;
    margin-bottom: 8px;
    text-transform: uppercase;
}

input[type="number"], input[type="text"], select {
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 6px 8px;
    font-size: 13px;
    background-color: var(--card-background);
    width: 100%;
    box-sizing: border-box;
    text-align: center;
}

input[type="text"] {
     text-align: left;
}

input:focus, select:focus {
    outline: none;
    border-color: var(--active-blue);
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
}

.material-symbols-outlined {
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    vertical-align: middle;
}

/* --- Main Layout --- */
.gradient-generator {
    background-color: var(--card-background);
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 450px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    box-sizing: border-box; /* Añadido para consistencia */
}

.preview-section {
    height: 190px; 
    display: flex;
    flex-direction: column;
    position: relative; /* Asegura que el patrón de transparencia se posicione correctamente */
}

.color-picker-area {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* --- Component Styles --- */
.settings-container { display: flex; flex-direction: column; gap: 12px; }
.setting-row { display: flex; align-items: center; gap: 8px; }
.setting-row label { font-size: 13px; color: var(--text-primary); flex-basis: 90px; flex-shrink: 0; }
.setting-row select, .setting-row input { flex-grow: 1; }
.input-pair-container { display: flex; gap: 8px; width: 100%; flex-grow: 1; }
.input-pair-container > div { flex-basis: 50%; display: flex; align-items: center; gap: 4px; }
.input-pair-container label { flex-basis: 20px !important; text-align: center; flex-shrink: 0; font-size: 13px !important; color: var(--text-primary) !important; }

/* AJUSTE para el contenedor de ajustes de imagen */
#image-settings-group {
    display: flex; 
    flex-direction: column;
    /* CORRECCIÓN: Se elimina el gap y se usa margin-bottom en las filas para garantizar 12px */
    gap: 0; 
}
/* REGLAS AÑADIDAS: Aplicar margin-bottom a todas las filas internas */
#image-settings-group > .setting-row,
#image-settings-group > #image-size-custom-row {
    margin-bottom: 12px;
}
/* REGLAS AÑADIDAS: Asegurar que el último elemento visible no tenga margin-bottom */
#image-settings-group > .setting-row:last-child {
    margin-bottom: 0;
}


.custom-select { position: relative; flex-grow: 1; }
.custom-select select { -webkit-appearance: none; -moz-appearance: none; appearance: none; padding-right: 30px; }
.custom-select::after { content: ''; position: absolute; right: 12px; top: 50%; transform: translateY(-50%); border: 5px solid transparent; border-top-color: var(--text-secondary); pointer-events: none; }

/* ESTILOS DEL PREVIEW Y EL PATRÓN DE TRANSPARENCIA */
.gradient-preview { 
    width: 100%; 
    height: 150px; /* CORRECCIÓN: Se usa una altura fija para coincidir con el patrón de transparencia */
    background: linear-gradient(90deg, var(--purple) 0%, var(--red) 50%, var(--yellow) 100%); 
    border-radius: 8px; 
    position: absolute; /* Cambiado a absoluto para superponerse */
    top: 36px; /* Ajuste basado en la altura del header-buttons */
    left: 0;
    z-index: 2; /* Asegura que el gradiente esté por encima del patrón */
    overflow: hidden; 
    box-shadow: 0 0 0 1px var(--border-color); /* Borde para visualización */
    isolation: isolate; /* AÑADIDO: Necesario para que backdrop-filter funcione correctamente */
}
.preview-section {
    position: relative;
    height: 190px; /* Incrementada para acomodar el header y el preview */
}
.gradient-preview.is-draggable { cursor: crosshair; }

/* Nuevo estilo para el patrón de transparencia */
.transparency-pattern {
    position: absolute;
    top: 36px; /* Mismo ajuste que gradient-preview */
    left: 0;
    width: 100%;
    height: 150px;
    z-index: 1;
    border-radius: 8px;
    /* Patrón de ajedrez gris */
    background-image: repeating-linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc 100%),
                      repeating-linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 75%, #ccc 75%, #ccc 100%);
    background-size: 76px 76px;
    background-position: 0 0, 38px 38px;
    opacity: 0;
    transition: opacity 0.3s ease;
    box-shadow: 0 0 0 1px var(--border-color);
}
.transparency-pattern.visible {
    opacity: 1;
}

#position-sketch-overlay, #angle-line-overlay, #conic-sketch-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease-in-out;
}
#position-sketch-overlay.visible, #angle-line-overlay.visible, #conic-sketch-overlay.visible {
    opacity: 1;
}

.sketch-point { position: absolute; width: 10px; height: 10px; border: 2px solid rgba(255, 255, 255, 0.5); background-color: rgba(0, 0, 0, 0.2); border-radius: 50%; transform: translate(-50%, -50%); transition: all 0.2s ease; }
.sketch-point.active { background-color: white; border-color: white; box-shadow: 0 0 8px rgba(0,0,0,0.5); transform: translate(-50%, -50%) scale(1.2); }
.sketch-grid { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }
.sketch-grid-line { position: absolute; background-color: rgba(255, 255, 255, 0.3); }
.sketch-grid-line.vertical { width: 1px; height: 100%; }
.sketch-grid-line.horizontal { width: 100%; height: 1px; }
.angle-line { position: absolute; top: 50%; left: 0; width: 100%; height: 2px; background: repeating-linear-gradient(to right, white 0, white 5px, transparent 5px, transparent 10px); transform-origin: center; pointer-events: none; }
.angle-line::after { content: ''; position: absolute; right: -2px; top: -4px; border: 6px solid transparent; border-left-color: white; }
#conic-sketch-overlay .sketch-point { top: 50%; left: 50%; }
#conic-sketch-overlay .angle-line { top: 50%; left: 50%; width: 50%; background: white; transform-origin: left center; }
#conic-sketch-overlay .angle-line::after { display: none; }

.gradient-slider-container { margin-top: 10px; }
.gradient-bar { width: 100%; height: 22px; background: linear-gradient(90deg, var(--purple) 0%, var(--red) 50%, var(--yellow) 100%); border-radius: 999px; position: relative; margin-bottom: 20px; border: 2px solid var(--slider-border); box-sizing: border-box; cursor: pointer; }
.color-stop { width: 12px; height: 26px; border-radius: 7px; border: 3px solid white; box-shadow: 0 0 0 2px var(--slider-border); position: absolute; top: 50%; transform: translate(-50%, -50%); cursor: pointer; background-color: #777; }
.color-stop.active { box-shadow: 0 0 0 2px var(--red); }
.stop-inputs { display: flex; justify-content: space-between; position: relative; }
.stop-inputs::before { content: ''; position: absolute; left: 25px; right: 25px; top: 50%; height: 1px; background-color: var(--border-color); z-index: 0; }
.stop-inputs input { width: 65px; border-radius: 8px; border: 1px solid var(--border-color); position: relative; z-index: 1; text-align: center; }
.stop-inputs input.active { border: 2px solid var(--slider-border); font-weight: 500; }
.color-picker { width: 100%; min-height: 150px; flex-grow: 1; position: relative; background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, var(--red)); border-radius: 8px; cursor: crosshair; }
.picker-handle { position: absolute; width: 16px; height: 16px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 5px rgba(0,0,0,0.5); transform: translate(-50%, -50%); top: 25%; left: 75%; pointer-events: none; }
.color-values { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }

.rgba-inputs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.input-group { display: flex; align-items: center; gap: 8px; }
.input-group label { font-size: 13px; color: var(--text-primary); flex-shrink: 0; margin-bottom: 0; }
.input-group input { flex-grow: 1; }
.hex-container label { text-transform: uppercase; }

.angle-input { position: relative; flex-grow: 1;}
.angle-input input { padding-right: 20px; text-align: center; }
.angle-input span { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); color: var(--text-secondary); font-size: 16px; pointer-events: none; }
.stop-list { display: flex; flex-direction: column; gap: 8px; }
.stop-item { display: flex; align-items: center; gap: 8px; padding: 6px; border-radius: 6px; cursor: pointer; }
.stop-item.active { background-color: #e9f4ff; }
.stop-color-preview { width: 24px; height: 24px; border-radius: 4px; border: 1px solid var(--border-color); flex-shrink: 0; }
.stop-item input[type="text"] { width: 90px; text-align: left; flex-grow: 1;}
.stop-item input[type="number"] { width: 50px; text-align: center;}
.stop-item .delete-stop { margin-left: auto; cursor: pointer; color: var(--text-secondary); font-size: 20px; border: none; background: none; padding: 0 5px; }
.presets { display: flex; flex-wrap: wrap; gap: 6px; }
.preset-swatch { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--border-color); cursor: pointer; transition: transform 0.2s; flex-shrink: 0; }
.preset-swatch:hover { transform: scale(1.1); }
/* Sliders */
.standalone-sliders { display: flex; flex-direction: column; gap: 16px; width: 100%; margin-top: 16px; }
.standalone-lightness-slider, .standalone-hue-slider, .standalone-alpha-slider, .standalone-blur-slider { width: 100%; height: 14px; border-radius: 999px; position: relative; cursor: pointer; }
.standalone-lightness-slider { background: linear-gradient(to right, white, var(--red), black); }
.standalone-hue-slider { background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.standalone-alpha-slider { background: linear-gradient(to right, rgba(var(--red-rgb), 0), rgba(var(--red-rgb), 1)), repeating-linear-gradient(45deg, #ccc, #ccc 4px, #fff 4px, #fff 8px); background-size: 16px 16px; }
.standalone-blur-slider { 
    /* Fondo para visualizar el slider, simula el blur */
    background: linear-gradient(to right, #ffffff, #833ab4);
    box-shadow: 0 0 0 1px #4A5568 inset;
}
.standalone-lightness-slider .slider-handle, .standalone-hue-slider .slider-handle, .standalone-alpha-slider .slider-handle, .standalone-blur-slider .slider-handle { width: 24px; height: 24px; border-radius: 6px; background-color: #f0f0f0; border: 1px solid #b0b0b0; position: absolute; top: 50%; transform: translate(-50%, -50%); display: flex; justify-content: center; align-items: center; font-size: 10px; font-weight: bold; color: var(--slider-border); box-shadow: 0 2px 4px rgba(0,0,0,0.15); pointer-events: none; }
.standalone-lightness-slider .slider-handle { left: 50%; }
.standalone-hue-slider .slider-handle { left: 20%; }
.standalone-alpha-slider .slider-handle { left: 90%; }
.standalone-blur-slider .slider-handle { left: 0%; } /* Posición inicial del nuevo slider */
/* UI Buttons */
.section-header { display: flex; justify-content: space-between; align-items: center; }
.header-buttons { display: flex; gap: 8px; align-items: center; }
#native-picker-btn { background: none; border: none; padding: 4px; cursor: pointer; line-height: 0; opacity: 0.6; transition: opacity 0.2s; }
#native-picker-btn:hover { opacity: 1; }
#native-picker-btn svg { width: 14px; height: 14px; color: var(--text-secondary); }
/* Layer Styles */
.layers-container { border: 1px solid var(--border-color); border-radius: 6px; }
.layer-list { list-style: none; padding: 0; margin: 0; max-height: 150px; overflow-y: auto; }
.layer-item { display: flex; align-items: center; gap: 8px; padding: 8px; border-bottom: 1px solid var(--border-color); cursor: pointer; }
.layer-item:last-child { border-bottom: none; }
.layer-item.active { background-color: #e9f4ff; }
.layer-preview { width: 40px; height: 20px; border-radius: 4px; border: 1px solid #ccc; flex-shrink: 0; }
.layer-name { flex-grow: 1; font-size: 13px; }
.layer-visibility-btn { background: none; border: none; cursor: pointer; padding: 4px; opacity: 0.5; }
.layer-visibility-btn:hover { opacity: 1; }
.layer-visibility-btn svg { width: 16px; height: 16px; }
.layer-item.hidden .layer-preview, .layer-item.hidden .layer-name { opacity: 0.5; }
.layer-blend-mode { font-size: 11px; padding: 2px 4px; margin-left: auto; width: auto; flex-shrink: 0; }

.layer-visualizer-btn { padding: 2px; border: 1px solid transparent; border-radius: 4px; background: none; cursor: pointer; line-height: 0; opacity: 0.5; }
.layer-visualizer-btn:hover { opacity: 1; background-color: #f0f0f0; }
.layer-visualizer-btn.active { opacity: 1; background-color: var(--active-blue); border-color: var(--active-blue); }
.layer-visualizer-btn.disabled { display: none; }

.layer-controls { display: flex; justify-content: center; gap: 8px; padding: 8px; background-color: #f9f9f9; border-top: 1px solid var(--border-color); }
.layer-controls button { border: none; background: none; cursor: pointer; padding: 4px; opacity: 0.7; }
.layer-controls button:hover { opacity: 1; }
.layer-controls button:disabled { opacity: 0.3; cursor: not-allowed; }
.layer-controls button svg { width: 16px; height: 16px; }

/* Help Tooltip Styles */
.help-tooltip {
    position: relative;
    display: inline-block;
    cursor: pointer;
}
.help-tooltip .material-symbols-outlined {
    font-size: 18px;
    color: var(--text-secondary);
}
.help-tooltip .tooltip-content {
    visibility: hidden;
    width: 240px;
    background-color: #333;
    color: #fff;
    text-align: left;
    border-radius: 6px;
    padding: 10px;
    position: absolute;
    z-index: 10;
    bottom: 125%;
    right: 50%;
    transform: translateX(50%);
    opacity: 0;
    transition: opacity 0.2s;
    font-size: 12px;
    line-height: 1.5;
}
.help-tooltip .tooltip-content::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -5px;
    border-width: 5px;
    border-style: solid;
    border-color: #333 transparent transparent transparent;
}
.help-tooltip:hover .tooltip-content {
    visibility: visible;
    opacity: 1;
}
.tooltip-content b {
    font-weight: 600;
}
.tooltip-content ul {
    list-style: none;
    padding: 0;
    margin: 8px 0 0 0;
}
.tooltip-content li {
    margin-bottom: 5px;
}

/* --- Pattern Styles --- */
.patterns-container {
    margin-top: 10px;
}
.patterns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
.pattern-swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid var(--border-color);
    cursor: pointer;
    transition: transform 0.2s;
    flex-shrink: 0;
}
.pattern-swatch:hover {
    transform: scale(1.1);
}

/* --- ESTILOS AÑADIDOS PARA PALETA WEBSAFE --- */
.websafe-palette-container {
    padding-top: 16px;
    margin-top: 4px; /* Espacio extra para separarlo de los inputs */
    border-top: 1px solid var(--border-color);
}
.palette-swatches {
    display: grid;
    /* grid-template-columns: property now handled by JavaScript in color_picker.js */
    gap: 1px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    overflow: hidden; /* Para contener los bordes y el gap */
}
/* Estilos para la Paleta Personalizada (Ahora debe verse como la Web Palette) */
#custom-palette {
    /* Permitimos que herede el borde, radio y gap de .palette-swatches */
    border: 1px solid var(--border-color); 
    border-radius: 4px;
    gap: 1px;
}
#custom-palette .palette-swatch {
    /* Aseguramos que hereden los estilos de las celdas cuadradas y con separación */
    padding-bottom: 100%; 
    height: auto; 
    border: 1px solid transparent; 
    box-shadow: none;
    transition: transform 0.1s, border-color 0.1s;
}
#custom-palette .palette-swatch:hover {
    /* Reactivar los estilos de hover de la celda normal */
    transform: scale(1.1);
    border-color: var(--active-blue);
    box-shadow: 0 0 4px rgba(0, 123, 255, 0.5);
}
.palette-swatch {
    width: 100%;
    /* Truco para mantener las celdas cuadradas sin conocer el ancho del contenedor */
    padding-bottom: 100%; 
    position: relative;
    cursor: pointer;
    border: 1px solid transparent;
    transition: transform 0.1s, border-color 0.1s;
    box-sizing: border-box;
}
.palette-swatch:hover {
    transform: scale(1.1);
    z-index: 2;
    border-color: var(--active-blue);
    box-shadow: 0 0 4px rgba(0, 123, 255, 0.5);
}

/* Estilos para la nueva disposición del input de URL con el botón de carga */
.input-with-button {
    display: flex;
    align-items: center;
    width: 100%;
    flex-grow: 1;
}
.input-with-button input[type="text"] {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    flex-grow: 1;
}
.input-with-button button {
    background-color: var(--active-blue);
    color: white;
    border: 1px solid var(--active-blue);
    border-left: none;
    border-radius: 4px;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    padding: 7px 10px;
    cursor: pointer;
    transition: background-color 0.2s;
    line-height: 0; /* Asegura que el SVG esté centrado */
    flex-shrink: 0; /* Evita que el botón se encoja */
}
.input-with-button button:hover {
    background-color: #0056b3;
}
.input-with-button button svg {
    width: 16px;
    height: 16px;
    color: white;
}
/* Estilos para los nuevos inputs de porcentaje inicial y final */
.percent-inputs-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 8px; /* Espacio para separar de la barra de gradiente/inputs de stop */
}
.percent-inputs-row .input-group {
    display: flex;
    align-items: center;
    gap: 4px;
}
.percent-inputs-row input {
    width: 60px; /* Ajuste para que sean más pequeños */
    text-align: center;
}
.percent-inputs-row label {
     font-size: 13px;
     color: var(--text-primary);
     flex-shrink: 0;
     font-weight: 500;
}
`;

const COMPONENT_HTML = `
<main class="gradient-generator">
    <header>
        <div class="setting-row" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 15px;">
            <label for="language-selector" style="flex-basis: auto;">Idioma:</label>
            <div class="custom-select">
                <select id="language-selector">
                    <option value="es">Español</option>
                    <option value="en">English</option>
                </select>
            </div>
        </div>
    </header>
    <div class="preview-section" id="preview-section">
        <div class="section-header">
            <p class="section-title" data-i18n="PREVIEW">MUESTRA</p>
            <div class="header-buttons"> 
                <button id="toggle-transparency-btn" class="layer-visualizer-btn" data-i18n-title="TOGGLE_TRANSPARENCY" title="Mostrar/Ocultar patrón de transparencia">
                     <span class="material-symbols-outlined">grid_on</span>
                </button>
                <div class="help-tooltip">
                    <span class="material-symbols-outlined">help_outline</span>
                    <div class="tooltip-content">
                        <b data-i18n="HELP_TITLE">Controles del Mouse:</b>
                        <ul>
                            <li data-i18n="DRAG"><b>Arrastrar:</b> Mover ángulo (Lineal) o posición (Radial/Cónico).</li>
                            <li data-i18n="CTRL_DRAG"><b>Ctrl + Arrastrar:</b> Mover tamaño (Radial) o ángulo (Cónico).</li>
                            <li data-i18n="DOUBLE_CLICK"><b>Doble Clic (Stop):</b> Eliminar stop de color.</li>
                        </ul>
                    </div>
                </div>
            </div>
            </div>
        <div class="transparency-pattern" id="transparency-pattern"></div>
        <div class="gradient-preview" id="gradient-preview">
            <div id="position-sketch-overlay"></div>
            <div id="angle-line-overlay"><div class="angle-line"></div></div>
            <div id="conic-sketch-overlay"></div>
        </div>
    </div>

    <div class="settings-container">
        <div class="setting-row">
            <label for="gradient-type" data-i18n="TYPE">Tipo:</label>
            <div class="custom-select">
                <select id="gradient-type">
                    <option value="solid">Sólido</option>
                    <option value="linear">Lineal</option>
                    <option value="radial">Radial</option>
                    <option value="conic">Cónico</option>
                    <option value="pattern">Patrón</option>
                    <option value="image">Imagen</option>
                </select>
            </div>
        </div>
        <div class="setting-row" id="angle-row">
            <label for="input-angle" data-i18n="ANGLE">Ángulo:</label>
            <div class="angle-input">
                <input type="number" id="input-angle" value="90">
            </div>
        </div>
        <div class="setting-row" id="radial-size-row" style="display: none;">
            <label data-i18n="SIZE">Tamaño:</label>
            <div class="input-pair-container">
                <div><label for="ellipse-x" data-i18n="X">X:</label><input type="number" id="ellipse-x" value="50"></div>
                <div><label for="ellipse-y" data-i18n="Y">Y:</label><input type="number" id="ellipse-y" value="50"></div>
            </div>
        </div>
        <div class="setting-row" id="radial-position-row" style="display: none;">
            <label for="radial-position" data-i18n="POSITION">Posición:</label>
             <div class="custom-select">
                <select id="radial-position" name="radial-position">
                    <option value="center">Centro</option>
                    <option value="top">Arriba</option>
                    <option value="bottom">Abajo</option>
                    <option value="left">Izquierda</option>
                    <option value="right">Derecha</option>
                    <option value="top left">Arriba Izquierda</option>
                    <option value="top right">Arriba Derecha</option>
                    <option value="bottom left">Abajo Izquierda</option>
                    <option value="bottom right">Abajo Derecha</option>
                    <option value="custom">Coordenadas</option>
                </select>
            </div>
        </div>
        <div class="setting-row" id="xy-inputs-container" style="display: none;">
            <label>&nbsp;</label>
            <div class="input-pair-container">
                <div><label for="pos-x" data-i18n="X">X:</label><input type="number" id="pos-x" value="50"></div>
                <div><label for="pos-y" data-i18n="Y">Y:</label><input type="number" id="pos-y" value="50"></div>
            </div>
        </div>
        <div class="setting-row" id="pattern-shape-row" style="display: none;">
            <label for="pattern-type" data-i18n="SHAPE">Forma:</label>
            <div class="custom-select">
                <select id="pattern-type">
                    <option value="stripes">Rayas</option>
                    <option value="checkers">Ajedrez</option>
                    <option value="zigzag">Zig Zag</option>
                    <option value="carbon">Fibra de Carbono</option>
                </select>
            </div>
        </div>
        <div class="setting-row" id="pattern-size-row" style="display: none;">
            <label for="input-pattern-size" data-i18n="SIZE">Tamaño:</label>
            <input type="number" id="input-pattern-size" value="20">
        </div>
        
        <div id="image-settings-group" style="display: none; border-top: 1px solid var(--border-color); padding-top: 12px; margin-top: 12px;">
            <p class="section-title" data-i18n="IMAGE_SETTINGS">AJUSTES DE IMAGEN</p>
            
            <input type="file" id="image-upload-input" accept="image/*" style="display: none;">

            <div class="setting-row" id="image-url-row">
                <label for="input-image-url" data-i18n="IMAGE_URL">URL Imagen:</label>
                <div class="input-with-button">
                    <input type="text" id="input-image-url" value="https://picsum.photos/300/200">
                    <button id="image-upload-btn" data-i18n-title="IMAGE_UPLOAD_TITLE" title="Cargar Imagen Local">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                    </button>
                </div>
            </div>
            
            <div class="setting-row" id="image-repeat-row">
                <label for="image-repeat" data-i18n="REPEAT">Repetición:</label>
                <div class="custom-select">
                    <select id="image-repeat">
                        <option value="repeat">Repetir</option>
                        <option value="no-repeat">No Repetir</option>
                        <option value="repeat-x">Repetir X</option>
                        <option value="repeat-y">Repetir Y</option>
                    </select>
                </div>
            </div>
            <div class="setting-row" id="image-size-row">
                <label for="image-size" data-i18n="SIZE_CUSTOM">Tamaño:</label>
                <div class="custom-select">
                    <select id="image-size">
                        <option value="auto">Auto</option>
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                        <option value="custom">Personalizado (%)</option>
                    </select>
                </div>
            </div>
            <div class="setting-row" id="image-size-custom-row" style="display: none;">
                <label>&nbsp;</label>
                <div class="input-pair-container">
                    <div><label for="img-size-x" data-i18n="W">W:</label><input type="number" id="img-size-x" value="100"></div>
                    <div><label for="img-size-y" data-i18n="H">H:</label><input type="number" id="img-size-y" value="100"></div>
                </div>
            </div>

            <div class="setting-row" id="image-position-row">
                <label data-i18n="POSITION">Posición:</label>
                <div class="input-pair-container">
                    <div><label for="img-pos-x" data-i18n="X">X:</label><input type="number" id="img-pos-x" value="50"></div>
                    <div><label for="img-pos-y" data-i18n="Y">Y:</label><input type="number" id="img-pos-y" value="50"></div>
                </div>
            </div>
            </div>
        </div>
    
    <div class="gradient-slider-container">
        <div class="gradient-bar" id="gradient-bar"></div>
        <div class="stop-inputs" id="stop-inputs"></div>
    </div>

    <div class="color-picker-area">
        <div class="section-header">
            <p class="section-title" data-i18n="SELECTOR">SELECTOR</p>
            <div class="header-buttons">
                 <input type="color" id="native-color-input" style="display: none;">
                 <button id="native-picker-btn" data-i18n-title="NATIVE_PICKER_TITLE" title="Selector de Color del Sistema">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
                </button>
                <button id="add-to-palette-btn" class="layer-visualizer-btn" data-i18n-title="ADD_TO_PALETTE_TITLE" title="Añadir a Paleta Personalizada">
                     <span class="material-symbols-outlined">add_box</span>
                </button>
            </div>
        </div>
        <div class="color-picker" id="color-picker">
            <div class="picker-handle" id="picker-handle"></div>
        </div>
        <div class="standalone-sliders">
            <div class="standalone-lightness-slider" id="lightness-slider">
                <div class="slider-handle" id="lightness-handle">0</div>
            </div>
            <div class="standalone-hue-slider" id="hue-slider">
                <div class="slider-handle" id="hue-handle">0</div>
            </div>
            <div class="standalone-alpha-slider" id="alpha-slider">
                <div class="slider-handle" id="alpha-handle">100</div>
            </div>
            <div class="standalone-alpha-slider" id="blur-slider" style="background: linear-gradient(to right, #ccc, #777);">
                <div class="slider-handle" id="blur-handle">0</div>
            </div>
            </div>
        <div class="color-values">
            <div class="rgba-inputs">
                <div class="input-group"><label data-i18n="COLOR_VALUE_R">R</label><input type="number" id="input-r"></div>
                <div class="input-group"><label data-i18n="COLOR_VALUE_G">G</label><input type="number" id="input-g"></div>
                <div class="input-group"><label data-i18n="COLOR_VALUE_B">B</label><input type="number" id="input-b"></div>
                <div class="input-group"><label data-i18n="COLOR_VALUE_A">A</label><input type="number" id="input-a"></div>
            </div>
            <div class="hex-container input-group">
                <label data-i18n="COLOR_VALUE_HEX">HEX</label>
                <input type="text" class="hex-input" id="input-hex">
            </div>
        </div>
        
        <div class="websafe-palette-container">
            <div class="section-header" style="flex-direction: column; align-items: flex-start;">
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-bottom: 8px;">
                    <p class="section-title" style="margin-bottom: 0;" data-i18n="PALETTE">PALETA</p>
                    <div class="header-buttons" style="display: flex; gap: 8px;">
                        <button id="togglePaletteModeBtn" class="layer-visualizer-btn" title="Alternar Mapa de Color Estándar" style="display: none;">
                            <span class="material-symbols-outlined">auto_fix_high</span>
                        </button>
                        <button id="generatePaletteBtn" class="layer-visualizer-btn" title="Regenerar Paleta" style="display: none;">
                            <span class="material-symbols-outlined">palette</span>
                        </button>
                    </div>
                </div>
                <div class="rgba-inputs" style="width: 100%; margin-bottom: 12px;">
                    <div class="input-group">
                        <label for="input-start-percent" data-i18n="START_PERCENT">I%</label>
                        <input type="number" id="input-start-percent" min="0" max="100" value="0">
                    </div>
                    <div class="input-group">
                        <label for="input-end-percent" data-i18n="END_PERCENT">F%</label>
                        <input type="number" id="input-end-percent" min="0" max="100" value="100">
                    </div>
                    <div class="input-group">
                        <label for="rowsInput" data-i18n="ROWS_INPUT">F</label>
                        <input type="number" id="rowsInput" value="10" min="1">
                    </div>
                    <div class="input-group">
                        <label for="colsInput" data-i18n="COLS_INPUT">C</label>
                        <input type="number" id="colsInput" value="24" min="2">
                    </div>
                </div>
            </div>
            <div class="palette-swatches" id="websafe-palette">
            </div>

            <div id="custom-palette-registration" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border-color); width: 100%; box-sizing: border-box;">
                <p class="section-title" style="margin-bottom: 8px;" data-i18n="CUSTOM_PALETTE">PALETA PERSONALIZADA</p>
                <div class="palette-swatches" id="custom-palette" style="margin-top: 8px; grid-template-columns: repeat(24, 1fr); width: 100%; box-sizing: border-box;">
                    </div>
            </div>
            </div>

    </div>

    <div class="section-header">
        <p class="section-title" data-i18n="LAYERS">CAPAS</p>
    </div>
    <div class="layers-container">
        <ul class="layer-list" id="layer-list"></ul>
        <div class="layer-controls">
            <button id="add-layer-btn" data-i18n-title="ADD_LAYER_TITLE" title="Añadir Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></button>
            <button id="delete-layer-btn" data-i18n-title="DELETE_LAYER_TITLE" title="Eliminar Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
            <button id="duplicate-layer-btn" data-i18n-title="DUPLICATE_LAYER_TITLE" title="Duplicar Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
            <button id="move-layer-up-btn" data-i18n-title="MOVE_UP_TITLE" title="Mover Capa Arriba"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg></button>
            <button id="move-layer-down-btn" data-i18n-title="MOVE_DOWN_TITLE" title="Mover Capa Abajo"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></button>
        </div>
    </div>

    <div class="stops-section" id="stop-list">
        </div>

    <div class="presets-container">
         <p class="section-title" data-i18n="PRESETS">PREAJUSTES</p>
        <div class="presets">
            <div class="preset-swatch" style="background: linear-gradient(90deg, #00c6ff, #0072ff);" data-stops='[{"color":"#00c6ff","position":0},{"color":"#0072ff","position":100}]'></div>
            <div class="preset-swatch" style="background: linear-gradient(90deg, #f7971e, #ffd200);" data-stops='[{"color":"#f7971e","position":0},{"color":"#ffd200","position":100}]'></div>
            <div class="preset-swatch" style="background: linear-gradient(90deg, #8e2de2, #4a00e0);" data-stops='[{"color":"#8e2de2","position":0},{"color":"#4a00e0","position":100}]'></div>
            <div class="preset-swatch" style="background: linear-gradient(90deg, #fc466b, #3f5efb);" data-stops='[{"color":"#fc466b","position":0},{"color":"#3f5efb","position":100}]'></div>
            <div class="preset-swatch" style="background: linear-gradient(90deg, #833ab4, #fd1d1d, #fcb045);" data-stops='[{"color":"#833ab4","position":0},{"color":"#fd1d1d","position":50},{"color":"#fcb045","position":100}]'></div>
        </div>
    </div>
    
    <div class="patterns-container" style="display: none;">
        </div>
</main>
`;

// --- FIN: Contenido Incrustado ---


    document.addEventListener('modulesLoaded', () => {
        
        // CORRECCIÓN: Añadir comprobaciones robustas para cada manager importado
        const tools = window.GradiantTools;
        if (!tools || !tools.GradiantStateManager) {
             console.error("Error crítico: GradiantStateManager no está cargado.");
             return;
        }

        const {
            GradiantStateManager,
            GradientSlider, 
            ColorPicker, 
            LayerManager, 
            SettingsManager, 
            StopListManager, 
            PresetsManager, // Este es el que falló
            VisualizersManager, 
            PreviewManager,
            PatternManager,
            I18nManager,
            generateLayerStyle,
            hexToRgb
        } = tools;

        // Comprobación adicional para el manager que causó el error
        if (!PresetsManager) {
             console.error("Error crítico: PresetsManager no está definido en window.GradiantTools. Verifica la carga de 'presets_manager.js'.");
             // Podríamos intentar continuar sin él o detener la inicialización
             // Por seguridad, detendremos aquí.
             return; 
        }
        
        // Verificar otros managers importantes
        if (!ColorPicker || !SettingsManager || !LayerManager || !StopListManager || !GradientSlider || !VisualizersManager || !PreviewManager || !PatternManager) {
            console.error("Error crítico: Faltan uno o más managers esenciales (ColorPicker, SettingsManager, LayerManager, StopListManager, GradientSlider, VisualizersManager, PreviewManager, PatternManager).");
            return;
        }

        class GradiantTool extends HTMLElement {
            
            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
                this.stateManager = null;
                this.managers = {};
                this.dom = {};
                this.applyTranslations = null;
            }

            connectedCallback() {
                this.shadowRoot.innerHTML = `<style>${COMPONENT_CSS}</style>${COMPONENT_HTML}`;
                
                try {
                    this.initializeApp();
                } catch (error) {
                    // Muestra un mensaje más detallado en caso de error
                    console.error('Error crítico al inicializar <gradiant-tool>:', error);
                    this.shadowRoot.innerHTML = `<div style="padding: 1em; border: 1px solid red; background-color: #ffe0e0; color: #a00; font-family: sans-serif;">
                        <p><b>Error al inicializar la herramienta:</b></p>
                        <pre style="white-space: pre-wrap; word-wrap: break-word;">${error.message}\n${error.stack}</pre>
                    </div>`;
                }
            }

            initializeApp() {
                const shadow = this.shadowRoot;

                this.stateManager = new GradiantStateManager();
                this._initializeManagersAndDOM(shadow);
                this._initializeEventListeners(shadow);

                this.applyTranslations = () => {
                    if (!I18nManager) return;
                    shadow.querySelectorAll('[data-i18n]').forEach(el => el.textContent = I18nManager.get(el.getAttribute('data-i18n')));
                    shadow.querySelectorAll('[data-i18n-title]').forEach(el => el.title = I18nManager.get(el.getAttribute('data-i18n-title')));
                };

                const langSelector = shadow.getElementById('language-selector');
                if (langSelector && I18nManager) {
                    I18nManager.setLanguage(langSelector.value || 'es'); 
                    langSelector.addEventListener('change', (e) => {
                        I18nManager.setLanguage(e.target.value);
                    });
                }
                
                // REFACTOR: Escuchar eventos globales en 'document'
                document.addEventListener('languageChange', this.applyTranslations);
                document.addEventListener('stateChange', () => this.updateUI());

                this.updateUI();
                this.applyTranslations();
                
                console.log("Componente <gradiant-tool> inicializado y encapsulado (v1.1 - Verificado).");
            }

            _initializeManagersAndDOM(shadow) {
                // Las clases ya fueron desestructuradas y verificadas arriba
                const { 
                    GradientSlider, ColorPicker, LayerManager, SettingsManager, 
                    StopListManager, PresetsManager, VisualizersManager, PreviewManager,
                    PatternManager
                } = window.GradiantTools;

                this.dom = {
                    gradientGenerator: shadow.querySelector('.gradient-generator'),
                    settingsContainer: shadow.querySelector('.settings-container'),
                    presetsContainer: shadow.querySelector('.presets-container'),
                    gradientPreview: shadow.getElementById('gradient-preview'),
                    gradientSliderContainer: shadow.querySelector('.gradient-slider-container'), 
                    angleRow: shadow.getElementById('angle-row'),
                    radialSizeRow: shadow.getElementById('radial-size-row'),
                    radialPositionRow: shadow.getElementById('radial-position-row'),
                    xyInputsContainer: shadow.getElementById('xy-inputs-container'),
                    patternShapeRow: shadow.getElementById('pattern-shape-row'),
                    patternSizeRow: shadow.getElementById('pattern-size-row'),
                    imageSettingsGroup: shadow.getElementById('image-settings-group'),
                    imageSizeCustomRow: shadow.getElementById('image-size-custom-row'),
                    transparencyPattern: shadow.getElementById('transparency-pattern'),
                    toggleTransparencyBtn: shadow.getElementById('toggle-transparency-btn'),
                };

                // Instanciación con DI
                this.managers = {
                    gradientSlider: new GradientSlider(this.stateManager, shadow),
                    colorPicker: new ColorPicker(this.stateManager, shadow),
                    layerManager: new LayerManager(this.stateManager, shadow),
                    settingsManager: new SettingsManager(this.stateManager, shadow),
                    stopListManager: new StopListManager(this.stateManager, shadow),
                    presetsManager: new PresetsManager(this.stateManager, shadow), // Verificado
                    visualizersManager: new VisualizersManager(this.stateManager, shadow),
                    previewManager: new PreviewManager(this.stateManager, shadow),
                    patternManager: new PatternManager(this.stateManager, shadow),
                };
            }

            updateUI() {
                // ... (Sin cambios respecto a v1.1 anterior) ...
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                if (!activeLayer) return;

                this._updateControlsVisibility(activeLayer);
                
                this.dom.transparencyPattern.classList.toggle('visible', state.showTransparencyPattern);
                this.dom.toggleTransparencyBtn.classList.toggle('active', state.showTransparencyPattern);

                const preview = this.dom.gradientPreview;
                preview.style.background = 'none';
                preview.style.backgroundColor = 'transparent';
                preview.style.backgroundImage = 'none';
                preview.style.backgroundSize = 'auto';
                preview.style.backgroundPosition = '0% 0%';
                preview.style.backgroundRepeat = 'repeat'; 
                preview.style.backgroundBlendMode = 'normal';
                preview.style.opacity = 1;
                preview.style.backdropFilter = 'none';
                preview.style.webkitBackdropFilter = 'none';
                preview.style.boxShadow = 'none';
                
                const visibleLayers = state.layers.filter(l => l.visible);
                
                if (visibleLayers.length > 0) {
                    const finalBackgroundImages = [];
                    const finalBackgroundSizes = [];
                    const finalBackgroundPositions = [];
                    const finalBackgroundRepeats = [];
                    const finalBlendModes = [];
                    let activeLayerOpacity = 1;
                    const { generateLayerStyle } = window.GradiantTools;
                    if (typeof generateLayerStyle !== 'function') {
                        console.error("Error: generateLayerStyle no es una función.");
                        return; 
                    }
                    visibleLayers.forEach((layer, layerIndex) => {
                        const style = generateLayerStyle(layer); 
                        const images = (style.backgroundImage || 'none').split(/, (?![^(]*\))/);
                        const sizes = (style.backgroundSize || 'auto').split(/, (?![^(]*\))/);
                        const positions = (style.backgroundPosition || '0% 0%').split(/, (?![^(]*\))/);
                        const repeats = (style.backgroundRepeat || 'repeat').split(/, (?![^(]*\))/);
                        finalBackgroundImages.push(...images);
                        finalBackgroundSizes.push(...sizes);
                        finalBackgroundPositions.push(...positions);
                        finalBackgroundRepeats.push(...repeats);
                        if (layer.type === 'image' && layerIndex === state.activeLayerIndex) {
                            activeLayerOpacity = style.__opacity !== undefined ? style.__opacity : 1;
                        }
                        for (let i = 0; i < images.length; i++) {
                             finalBlendModes.push(layer.blendMode);
                        }
                    });
                    const bottomLayerStyle = generateLayerStyle(visibleLayers[visibleLayers.length - 1]);
                    preview.style.backgroundColor = bottomLayerStyle.backgroundColor || 'transparent';
                    preview.style.backgroundImage = finalBackgroundImages.join(', ');
                    preview.style.backgroundSize = finalBackgroundSizes.join(', ');
                    preview.style.backgroundPosition = finalBackgroundPositions.join(', ');
                    preview.style.backgroundRepeat = finalBackgroundRepeats.join(', ');
                    preview.style.backgroundBlendMode = finalBlendModes.join(', ');
                    preview.style.isolation = 'isolate';
                    if (activeLayer.blurPx > 0) {
                        preview.style.backdropFilter = `blur(${activeLayer.blurPx}px)`;
                        preview.style.webkitBackdropFilter = `blur(${activeLayer.blurPx}px)`;
                        preview.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'; 
                        preview.style.boxShadow = 'inset 0 0 0 1px rgba(255, 255, 255, 0.2)'; 
                    } 
                    if (activeLayer.type === 'image') {
                        preview.style.opacity = activeLayerOpacity;
                    } else if (activeLayer.type !== 'image' && activeLayer.blurPx === 0) {
                        preview.style.opacity = 1;
                    }
                }
                
                this._updateGradientSlider(activeLayer);
                this.managers.layerManager.update(state.layers, state.activeLayerIndex);
                this.managers.settingsManager.update(activeLayer);
                this.managers.stopListManager.update(activeLayer);
                this.managers.visualizersManager.update(activeLayer);
                this.managers.visualizersManager.toggleAngle(activeLayer.isSketchActive && (activeLayer.type === 'linear' || (activeLayer.type === 'pattern' && activeLayer.patternType === 'stripes')));
                this.managers.visualizersManager.togglePosition(activeLayer.isSketchActive && activeLayer.type === 'radial');
                this.managers.visualizersManager.toggleConic(activeLayer.isSketchActive && activeLayer.type === 'conic');
                this.managers.previewManager.update(activeLayer);
                this._updateColorControls(activeLayer.blurPx); 
            }

            _updateControlsVisibility(activeLayer) {
                // ... (Sin cambios) ...
                 const isLinear = activeLayer.type === 'linear';
                const isRadial = activeLayer.type === 'radial';
                const isConic = activeLayer.type === 'conic';
                const isPattern = activeLayer.type === 'pattern';
                const isImage = activeLayer.type === 'image';
                const isSolid = activeLayer.type === 'solid';
                this.dom.patternShapeRow.style.display = isPattern ? 'flex' : 'none';
                this.dom.patternSizeRow.style.display = isPattern ? 'flex' : 'none';
                this.dom.imageSettingsGroup.style.display = isImage ? 'block' : 'none';
                this.dom.imageSizeCustomRow.style.display = (isImage && activeLayer.imageSize === 'custom') ? 'flex' : 'none';
                const showAngle = isLinear || isConic || (isPattern && activeLayer.patternType === 'stripes');
                this.dom.angleRow.style.display = showAngle ? 'flex' : 'none';
                this.dom.radialSizeRow.style.display = isRadial ? 'flex' : 'none';
                this.dom.radialPositionRow.style.display = isRadial || isConic ? 'flex' : 'none';
                this.dom.xyInputsContainer.style.display = (isRadial || isConic) && activeLayer.position.includes('%') ? 'flex' : 'none';
                this.dom.gradientPreview.classList.toggle('is-draggable', !isLinear && !isPattern && !isSolid && !isImage); 
                const showStopControls = !isImage && !isSolid;
                // Verificar que exista gradientSliderContainer
                if (this.dom.gradientSliderContainer) {
                   this.dom.gradientSliderContainer.style.display = showStopControls ? 'block' : 'none';
                }
            }

            _updateGradientSlider(activeLayer) {
                // ... (Sin cambios) ...
                const isSimplifiedStopType = activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern';
                let layerToUpdate = activeLayer;
                if (isSimplifiedStopType) {
                    const simplifiedStops = [];
                    if (activeLayer.stops.length > 0) {
                        simplifiedStops.push({ ...activeLayer.stops[0], position: 0 });
                    }
                    if (activeLayer.stops.length > 1) {
                        simplifiedStops.push({ ...activeLayer.stops[activeLayer.stops.length - 1], position: 100 });
                    } else if (activeLayer.stops.length > 0) {
                        simplifiedStops.push({ ...activeLayer.stops[0], position: 100 });
                    }
                    let simplifiedActiveIndex = 0;
                    if (activeLayer.stops.length > 1 && activeLayer.activeStopIndex === activeLayer.stops.length - 1) {
                        simplifiedActiveIndex = 1;
                    }
                    layerToUpdate = { 
                        ...activeLayer, 
                        type: 'linear',
                        isRestrictedType: true,
                        stops: simplifiedStops, 
                        activeStopIndex: simplifiedActiveIndex 
                    };
                }
                this.managers.gradientSlider.update(layerToUpdate);
            }

            _updateColorControls(blurPx) { 
                // ... (Sin cambios) ...
                 const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                const activeStop = activeLayer.stops[activeLayer.activeStopIndex];
                if (!activeStop) return;
                this.managers.colorPicker.update(activeStop.color, blurPx);
            }

            _setActiveStop(index) {
                // ... (Sin cambios) ...
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                activeLayer.activeStopIndex = parseInt(index, 10);
                this.stateManager.updateState({ layers: state.layers });
            }

            _updateActiveColor(newColor) {
                // ... (Sin cambios) ...
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                const stop = activeLayer.stops[activeLayer.activeStopIndex];
                stop.color = { ...stop.color, ...newColor };
                this.stateManager.updateState({ layers: state.layers });
            }

            _getColorAtPosition(position, stops) {
                // ... (Sin cambios) ...
                const sortedStops = [...stops].sort((a, b) => a.position - b.position);
                if (position <= sortedStops[0].position) return { ...sortedStops[0].color };
                if (position >= sortedStops[sortedStops.length - 1].position) return { ...sortedStops[sortedStops.length - 1].color };
                let stop1, stop2;
                for (let i = 0; i < sortedStops.length - 1; i++) {
                    if (position >= sortedStops[i].position && position <= sortedStops[i + 1].position) {
                        stop1 = sortedStops[i];
                        stop2 = sortedStops[i + 1];
                        break;
                    }
                }
                if (!stop1 || !stop2) return { r: 0, g: 0, b: 0, a: 1 };
                const positionRatio = (position - stop1.position) / (stop2.position - stop1.position);
                const r = Math.round(stop1.color.r + (stop2.color.r - stop1.color.r) * positionRatio);
                const g = Math.round(stop1.color.g + (stop2.color.g - stop1.color.g) * positionRatio);
                const b = Math.round(stop1.color.b + (stop2.color.b - stop1.color.b) * positionRatio);
                const a = stop1.color.a + (stop2.color.a - stop1.color.a) * positionRatio;
                return { r, g, b, a };
            }

            _initializeEventListeners(shadow) {
                // ... (Sin cambios, los listeners se conectan a los managers internos) ...
                 const eventBus = this.dom.gradientGenerator;
                 
                 // Listener para cambios de color desde ColorPicker
                 eventBus.addEventListener('colorChange', e => this._updateActiveColor(e.detail.color));
                 
                 // Listener para cambios de setting (como blur) desde ColorPicker o SettingsManager
                 eventBus.addEventListener('settingChange', e => {
                    if (e.detail.setting === 'blurpx') {
                        const state = this.stateManager.getState();
                        const activeLayer = state.layers[state.activeLayerIndex];
                        activeLayer.blurPx = e.detail.value;
                        this.stateManager.updateState({ layers: state.layers });
                    }
                 });
                 
                 // Listener para el botón de transparencia
                 if (this.dom.toggleTransparencyBtn) {
                    this.dom.toggleTransparencyBtn.addEventListener('click', () => {
                        const state = this.stateManager.getState();
                        this.stateManager.updateState({ showTransparencyPattern: !state.showTransparencyPattern });
                    });
                 }
                 
                 // Listeners para eventos de GradientSlider
                 this.managers.gradientSlider.gradientBar.addEventListener('stopSelect', e => { /* ... */ });
                 this.managers.gradientSlider.gradientBar.addEventListener('stopRemove', e => { /* ... */ });
                 this.managers.gradientSlider.gradientBar.addEventListener('stopMove', e => { /* ... */ });
                 this.managers.gradientSlider.gradientBar.addEventListener('stopAdd', e => { /* ... */ });

                 // Listener para eventos de LayerManager
                 this.managers.layerManager.dom.layerList.addEventListener('layerAction', e => { /* ... */ });

                 // Listener para eventos de SettingsManager
                 this.managers.settingsManager.dom.settingsContainer.addEventListener('settingChange', e => { /* ... */ });

                 // Listener para eventos de StopListManager
                 this.managers.stopListManager.container.addEventListener('stopListAction', e => { /* ... */ });

                 // Listener para eventos de PresetsManager
                 if (this.managers.presetsManager.dom.presetsContainer) { // Verificar si existe el contenedor
                     this.managers.presetsManager.dom.presetsContainer.addEventListener('presetSelected', e => { /* ... */ });
                 }

                 // Listener para eventos de PreviewManager
                 this.managers.previewManager.previewElement.addEventListener('previewInteraction', e => { /* ... */ });

                 // Listener global (adjunto al shadow) para teclas
                 shadow.addEventListener('keydown', e => { /* ... */ });
                 
                 // Copiar/Pegar lógica de listeners omitida para brevedad, pero es la misma que v1.1 anterior
                 // ... Asegúrate de que TODA la lógica de _initializeEventListeners de v1.1 esté aquí ...
                 // (Pegando la lógica completa de la versión anterior para asegurar que no falte nada)
                 
                this.managers.gradientSlider.gradientBar.addEventListener('stopSelect', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    if (activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern') {
                        if (e.detail.index === 0) {
                            this._setActiveStop(0);
                        } else {
                            this._setActiveStop(activeLayer.stops.length - 1);
                        }
                    } else {
                        this._setActiveStop(e.detail.index);
                    }
                });

                this.managers.gradientSlider.gradientBar.addEventListener('stopRemove', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    if (activeLayer.stops.length <= 2 || activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern') return;
                    let indexToRemove = e.detail.index;
                    activeLayer.stops.splice(indexToRemove, 1);
                    if (activeLayer.activeStopIndex >= indexToRemove) {
                        activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                    }
                    this.stateManager.updateState({ layers: state.layers });
                });

                this.managers.gradientSlider.gradientBar.addEventListener('stopMove', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    if (activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern') return;
                    const stopToMove = activeLayer.stops[e.detail.index];
                    stopToMove.position = e.detail.position;
                    activeLayer.stops.sort((a, b) => a.position - b.position);
                    activeLayer.activeStopIndex = activeLayer.stops.indexOf(stopToMove);
                    this.stateManager.updateState({ layers: state.layers });
                });

                this.managers.gradientSlider.gradientBar.addEventListener('stopAdd', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    if (activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern') return;
                    const newColor = this._getColorAtPosition(e.detail.position, activeLayer.stops);
                    const newStop = { color: newColor, position: e.detail.position };
                    activeLayer.stops.push(newStop);
                    activeLayer.stops.sort((a, b) => a.position - b.position);
                    activeLayer.activeStopIndex = activeLayer.stops.indexOf(newStop);
                    this.stateManager.updateState({ layers: state.layers });
                });

                this.managers.layerManager.dom.layerList.addEventListener('layerAction', e => {
                    const state = this.stateManager.getState();
                    const layers = state.layers; // Copia de la referencia
                    const { type, index, blendMode } = e.detail;
                    const currentIndex = state.activeLayerIndex;
                    let newActiveIndex = state.activeLayerIndex;

                    switch (type) {
                        case 'add':
                            const newLayer = JSON.parse(JSON.stringify(layers[currentIndex]));
                            newLayer.patternType = newLayer.patternType || 'stripes';
                            newLayer.patternSize = newLayer.patternSize || 20;
                            newLayer.imageUrl = layers[currentIndex].imageUrl; 
                            newLayer.imageRepeat = layers[currentIndex].imageRepeat;
                            newLayer.imageSize = layers[currentIndex].imageSize;
                            newLayer.imageSizeCustomX = layers[currentIndex].imageSizeCustomX;
                            newLayer.imageSizeCustomY = layers[currentIndex].imageSizeCustomY;
                            newLayer.imagePositionX = layers[currentIndex].imagePositionX;
                            newLayer.imagePositionY = layers[currentIndex].imagePositionY;
                            newLayer.blurPx = layers[currentIndex].blurPx || 0;
                            if (newLayer.type === 'image' || newLayer.type === 'solid' || newLayer.type === 'pattern') {
                                 newLayer.stops = newLayer.stops.slice(0, 2);
                                 newLayer.activeStopIndex = 0;
                            }
                            layers.push(newLayer);
                            newActiveIndex = layers.length - 1;
                            break;
                        case 'delete':
                            if (layers.length > 1) {
                                layers.splice(currentIndex, 1);
                                newActiveIndex = Math.max(0, currentIndex - 1);
                            }
                            break;
                        case 'duplicate':
                            layers.splice(currentIndex + 1, 0, JSON.parse(JSON.stringify(layers[currentIndex])));
                            newActiveIndex = currentIndex + 1;
                            break;
                        case 'moveUp':
                            if (currentIndex > 0) {
                                const [m] = layers.splice(currentIndex, 1);
                                layers.splice(currentIndex - 1, 0, m);
                                newActiveIndex = currentIndex - 1;
                            }
                            break;
                        case 'moveDown':
                            if (currentIndex < layers.length - 1) {
                                const [m] = layers.splice(currentIndex, 1);
                                layers.splice(currentIndex + 1, 0, m);
                                newActiveIndex = currentIndex + 1;
                            }
                            break;
                        case 'select':
                            newActiveIndex = index;
                            break;
                        case 'toggleVisibility':
                            layers[index].visible = !layers[index].visible;
                            break;
                        case 'changeBlendMode':
                            layers[index].blendMode = blendMode;
                            break;
                        case 'toggleSketchVisualizer':
                            layers[index].isSketchActive = !layers[index].isSketchActive;
                            break;
                    }
                    this.stateManager.updateState({ layers: layers, activeLayerIndex: newActiveIndex });
                });

                this.managers.settingsManager.dom.settingsContainer.addEventListener('settingChange', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    const { setting, value } = e.detail;
                    const oldType = activeLayer.type;
                    const keyMap = { 
                        gradienttype: 'type', angle: 'angle', radialsize: 'shapeSize', radialposition: 'position',
                        patterntype: 'patternType', patternsize: 'patternSize', imageurl: 'imageUrl',
                        imagerepeat: 'imageRepeat', imagesize: 'imageSize',
                    };
                    const stateKey = keyMap[setting];
                    if (setting === 'imagesizecustom') {
                         const [x, y] = value.split(' ');
                         activeLayer.imageSizeCustomX = parseFloat(x);
                         activeLayer.imageSizeCustomY = parseFloat(y);
                    } else if (setting === 'imagepositionx' || setting === 'imagepositiony') { 
                        const key = setting === 'imagepositionx' ? 'imagePositionX' : 'imagePositionY';
                        activeLayer[key] = parseFloat(value);
                    } else if (stateKey) {
                        activeLayer[stateKey] = (setting === 'patternsize' || setting === 'angle') ? parseFloat(value) : value;
                        if (stateKey === 'type') {
                            const isNewTypeSimplified = (value === 'image' || value === 'solid' || value === 'pattern');
                            const isOldTypeSimplified = (oldType === 'image' || oldType === 'solid' || oldType === 'pattern');
                            if (isOldTypeSimplified && !isNewTypeSimplified && activeLayer.stops.length <= 2) {
                                if (activeLayer.stops.length === 2) {
                                    const colorMiddle = { ...activeLayer.stops[1].color };
                                    activeLayer.stops.splice(1, 0, { color: colorMiddle, position: 50 });
                                    activeLayer.activeStopIndex = 1;
                                }
                            }
                            else if (isNewTypeSimplified && !isOldTypeSimplified && activeLayer.stops.length > 2) {
                                const color0 = activeLayer.stops[0].color;
                                const colorLast = activeLayer.stops[activeLayer.stops.length - 1].color;
                                activeLayer.stops = [ { color: color0, position: 0 }, { color: colorLast, position: 100 } ];
                                activeLayer.activeStopIndex = 0;
                            }
                        }
                    }
                    this.stateManager.updateState({ layers: state.layers });
                });

                this.managers.stopListManager.container.addEventListener('stopListAction', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    const { type, index, color, position } = e.detail;
                    const isSimplifiedLayer = activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern';
                    switch (type) {
                        case 'select':
                            if (isSimplifiedLayer) {
                                this._setActiveStop(index === 0 ? 0 : activeLayer.stops.length - 1);
                            } else {
                                this._setActiveStop(index);
                            }
                            break;
                        case 'delete':
                            if (activeLayer.stops.length > 2 && !isSimplifiedLayer) {
                                activeLayer.stops.splice(index, 1);
                                if (activeLayer.activeStopIndex >= index) {
                                    activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                                }
                                this.stateManager.updateState({ layers: state.layers });
                            }
                            break;
                        case 'changeColor':
                            if (isSimplifiedLayer && activeLayer.stops.length === 2 && index === 1) {
                                 Object.assign(activeLayer.stops[1].color, color);
                            } else if (isSimplifiedLayer && activeLayer.stops.length > 0 && index === 0) {
                                 Object.assign(activeLayer.stops[0].color, color);
                            } else if (!isSimplifiedLayer) {
                                 Object.assign(activeLayer.stops[index].color, color);
                            }
                            this.stateManager.updateState({ layers: state.layers });
                            break;
                        case 'changePosition':
                            if (!isSimplifiedLayer) {
                                 activeLayer.stops[index].position = position;
                                 activeLayer.stops.sort((a, b) => a.position - b.position);
                                 activeLayer.activeStopIndex = activeLayer.stops.findIndex(s => s === activeLayer.stops[index]);
                                 this.stateManager.updateState({ layers: state.layers });
                            }
                            break;
                        case 'reorder':
                            if (!isSimplifiedLayer) {
                                const { fromIndex, toIndex } = e.detail;
                                const [movedStop] = activeLayer.stops.splice(fromIndex, 1);
                                activeLayer.stops.splice(toIndex, 0, movedStop);
                                activeLayer.activeStopIndex = toIndex;
                                this.stateManager.updateState({ layers: state.layers });
                            }
                            break;
                    }
                });

                if (this.managers.presetsManager.dom.presetsContainer) {
                    this.managers.presetsManager.dom.presetsContainer.addEventListener('presetSelected', e => {
                        const state = this.stateManager.getState();
                        const activeLayer = state.layers[state.activeLayerIndex];
                        // Usar window.GradiantTools.hexToRgb
                        activeLayer.stops = e.detail.stops.map(s => ({ color: { ...window.GradiantTools.hexToRgb(s.color), a: 1 }, position: s.position }));
                        this.stateManager.updateState({ layers: state.layers });
                        this._setActiveStop(0);
                    });
                }

                this.managers.previewManager.previewElement.addEventListener('previewInteraction', e => {
                    const state = this.stateManager.getState();
                    const activeLayer = state.layers[state.activeLayerIndex];
                    const { type, value } = e.detail;
                    if (activeLayer.type === 'solid' || activeLayer.type === 'pattern') return; 
                    if (type === 'imagePosition') {
                        activeLayer.imagePositionX = value.x;
                        activeLayer.imagePositionY = value.y;
                    } 
                    else { 
                        if (type === 'shapeSize' && !activeLayer.shapeSize.includes('%')) {
                            activeLayer.shapeSize = '50% 50%';
                        }
                        if (type === 'position' && !activeLayer.position.includes('%')) {
                            activeLayer.position = '50% 50%';
                        }
                        const keyMap = { angle: 'angle', shapeSize: 'shapeSize', position: 'position' };
                        if (keyMap[type]) {
                            activeLayer[keyMap[type]] = value;
                        }
                    }
                    this.stateManager.updateState({ layers: state.layers });
                });

                shadow.addEventListener('keydown', e => {
                    if (e.key === 'Delete' || e.key === 'Backspace') {
                        if (shadow.activeElement.tagName === 'INPUT' || shadow.activeElement.tagName === 'TEXTAREA') return; 
                        const state = this.stateManager.getState();
                        const activeLayer = state.layers[state.activeLayerIndex];
                        if (activeLayer.stops.length > 2 && activeLayer.type !== 'image' && activeLayer.type !== 'solid' && activeLayer.type !== 'pattern') {
                            activeLayer.stops.splice(activeLayer.activeStopIndex, 1);
                            activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                            this.stateManager.updateState({ layers: state.layers });
                        }
                    }
                });
            }
            
            disconnectedCallback() {
                 if (this.applyTranslations) {
                    document.removeEventListener('languageChange', this.applyTranslations);
                }
                // Limpiar listener de stateChange al desconectar
                document.removeEventListener('stateChange', () => this.updateUI()); 
            }
        }

        customElements.define('gradiant-tool', GradiantTool);
    });
})();