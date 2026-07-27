<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#123b5d">
  <title>Geovisualizador territorial de Machala</title>
  <link rel="stylesheet" href="resources/ol.css">
  <link rel="stylesheet" href="app.css">
</head>
<cuerpo>
  <header class="topbar">
    <div>
      <p class="eyebrow">Proyecto Integrador de Saberes · Geomática</p>
      <h1>Geovisualizador territorial de Machala</h1>
      <p class="subtitle">Uso del suelo, red vial, hidrografía, equipamientos y áreas verdes</p>
    </div>
    <button id="sidebarToggle" class="icon-button" type="button" aria-label="Mostrar u ocultar panel">☰</button>
  </header>

  <main class="workspace">
    <aside id="sidebar" class="sidebar">
      <section class="panel intro">
        <h2>Información del visor</h2>
        <p>Activa o desactiva las capas y haz clic sobre cualquier elemento para consultar sus atributos.</p>
      </section>

      <section class="panel">
        <h2>Mapa base</h2>
        <label class="layer-row"><input type="radio" name="basemap" value="osm" checked> OpenStreetMap</label>
        <label class="layer-row"><input type="radio" name="basemap" value="satellite"> Imagen satelital</label>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2>Capas temáticas</h2>
          <button id="toggleAll" class="text-button" type="button">Ocultar todas</button>
        </div>
        <label class="layer-row"><input type="checkbox" data-layer="parcelas" checked><span class="swatch parcelas"></span>Parcelas / uso del suelo</label>
        <label class="layer-row"><input type="checkbox" data-layer="redVial" checked><span class="swatch vial"></span>Vial rojo</label>
        <label class="layer-row"><input type="checkbox" data-layer="hidrografia" checked><span class="swatch hidro"></span>Hidrografía</label>
        <label class="layer-row"><input type="checkbox" data-layer="equipamientoPoligono" checked><span class="swatch equip"></span>Equipamientos (polígonos)</label>
        <label class="layer-row"><input type="checkbox" data-layer="equipamientosPunto" checked><span class="swatch punto"></span>Equipamientos (puntos)</label>
        <label class="layer-row"><input type="checkbox" data-layer="areasVerdes" checked><span class="swatch verde"></span>Áreas verdes</label>
      </section>

      <section class="panel legend">
        <h2>Leyenda de uso del suelo</h2>
        <div><span class="legend-box residencial"></span>Residencial</div>
        <div><span class="legend-box comercial"></span>Comercial</div>
        <div><span class="legend-box vacante"></span>Suelo vacante</div>
      </section>

      <section class="panel stats">
        <h2>Resumen</h2>
        <div class="stat-grid">
          <div><strong id="countParcelas">0</strong><span>Parcelas</span></div>
          <div><strong id="countEquipamientos">0</strong><span>Equipamientos</span></div>
          <div><strong id="countAreas">0</strong><span>Áreas verdes</span></div>
        </div>
      </section>
    </aside>

    <section class="map-shell">
      <div id="mapa" class="mapa" aria-label="Mapa interactivo de Machala"></div>
      <div class="map-actions">
        <button id="homeBtn" type="button" title="Vista inicial">⌂</button>
        <button id="locateBtn" type="button" title="Mi ubicación">⌖</button>
        <button id="fullscreenBtn" type="button" title="Pantalla completa">⛶</button>
      </div>
      <div id="coordinates" class="coordinates">Longitud: — · Latitud: —</div>
      <div id="popup" class="popup">
        <button id="popupCloser" class="popup-close" type="button" aria-label="Cerrar">×</button>
        <div id="popupContent"></div>
      </div>
    </section>
  </main>

  <footer>Universidad Técnica de Machala · Facultad de Ingeniería Civil · Geomática</footer>

  <script src="resources/ol.js"></script>
  <script src="layers/parcelas_2.js"></script>
  <script src="layers/red_vial_3.js"></script>
  <script src="layers/hidrografia_4.js"></script>
  <script src="layers/Equipamiento_5.js"></script>
  <script src="layers/equipamientos_6.js"></script>
  <script src="layers/areas_verdes_7.js"></script>
  <script src="app.js"></script>
</body>
</html>
