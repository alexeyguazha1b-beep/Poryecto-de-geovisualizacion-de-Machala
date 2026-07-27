(function(){
  const fmt = new ol.format.GeoJSON();
  const read = data => fmt.readFeatures(data,{dataProjection:'EPSG:4326',featureProjection:'EPSG:3857'});
  const source = data => new ol.source.Vector({features:read(data)});

  const parcelColor = v => ({'Residencial':'rgba(246,209,94,.78)','Comercial':'rgba(235,111,80,.8)','Suelo Vacante':'rgba(172,190,198,.72)'})[v] || 'rgba(230,200,110,.65)';
  const polygonStyle = feature => new ol.style.Style({fill:new ol.style.Fill({color:parcelColor(feature.get('uso_suelo'))}),stroke:new ol.style.Stroke({color:'#7f6840',width:1.2})});
  const lineStyle = color => new ol.style.Style({stroke:new ol.style.Stroke({color,width:3})});
  const equipPolyStyle = feature => new ol.style.Style({fill:new ol.style.Fill({color:(feature.get('tipo ')||'').trim()==='Salud'?'rgba(229,57,53,.65)':'rgba(126,87,194,.62)'}),stroke:new ol.style.Stroke({color:'#6b3d7d',width:1.5})});
  const pointStyle = feature => new ol.style.Style({image:new ol.style.Circle({radius:7,fill:new ol.style.Fill({color:feature.get('tipo')==='Salud'?'#e53935':'#7e57c2'}),stroke:new ol.style.Stroke({color:'#fff',width:2})})});
  const greenStyle = new ol.style.Style({fill:new ol.style.Fill({color:'rgba(46,160,67,.68)'}),stroke:new ol.style.Stroke({color:'#167a32',width:1.6})});
  const bufferStyle = feature => {
    const salud = feature.get('tipo') === 'Salud';
    return new ol.style.Style({
      fill:new ol.style.Fill({color:salud?'rgba(229,57,53,.22)':'rgba(66,133,244,.22)'}),
      stroke:new ol.style.Stroke({color:salud?'rgba(198,40,40,.9)':'rgba(30,92,190,.9)',width:2,lineDash:[7,5]})
    });
  };

  // Buffers de cobertura de 600 m alrededor de los equipamientos.
  const bufferFeatures = json_equipamientos_6.features.map((item,index)=>{
    const lonLat=item.geometry.coordinates;
    const geometry=ol.geom.Polygon.circular(lonLat,600,72).transform('EPSG:4326','EPSG:3857');
    return new ol.Feature({
      geometry,
      tipo:item.properties.tipo || 'Equipamiento',
      radio_m:600,
      nombre:item.properties.nombre || `Área de cobertura ${index+1}`
    });
  });

  const osm = new ol.layer.Tile({source:new ol.source.OSM(),visible:true});
  const satellite = new ol.layer.Tile({source:new ol.source.XYZ({url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',attributions:'Tiles © Esri'}),visible:false});
  const layers = {
    parcelas:new ol.layer.Vector({source:source(json_parcelas_2),style:polygonStyle}),
    redVial:new ol.layer.Vector({source:source(json_red_vial_3),style:lineStyle('#e33e32')}),
    hidrografia:new ol.layer.Vector({source:source(json_hidrografia_4),style:lineStyle('#168dc4')}),
    equipamientoPoligono:new ol.layer.Vector({source:source(json_Equipamiento_5),style:equipPolyStyle}),
    buffersEquipamientos:new ol.layer.Vector({source:new ol.source.Vector({features:bufferFeatures}),style:bufferStyle}),
    equipamientosPunto:new ol.layer.Vector({source:source(json_equipamientos_6),style:pointStyle}),
    areasVerdes:new ol.layer.Vector({source:source(json_areas_verdes_7),style:greenStyle})
  };
  Object.entries(layers).forEach(([name,layer])=>{layer.set('layerName',name);layer.set('interactive',true)});

  const allVectorLayers=Object.values(layers);
  const combinedExtent=ol.extent.createEmpty();
  allVectorLayers.forEach(l=>ol.extent.extend(combinedExtent,l.getSource().getExtent()));
  const view=new ol.View({center:ol.extent.getCenter(combinedExtent),zoom:14,minZoom:3,maxZoom:20});
  const map=new ol.Map({target:'map',layers:[osm,satellite,...allVectorLayers],view,controls:ol.control.defaults.defaults().extend([new ol.control.ScaleLine({units:'metric'})])});
  view.fit(combinedExtent,{padding:[45,45,45,45],maxZoom:16});
  const initialExtent=combinedExtent.slice();

  const popupEl=document.getElementById('popup');
  const popupContent=document.getElementById('popupContent');
  const overlay=new ol.Overlay({element:popupEl,autoPan:{animation:{duration:250}},positioning:'bottom-center'});
  map.addOverlay(overlay);

  const labels={fid:'ID',nombre:'Nombre',radio_m:'Radio del buffer (m)',tipo:'Tipo','tipo ':'Tipo',subtipo:'Subtipo','subtipo ':'Subtipo',capacidad:'Capacidad','capacidad ':'Capacidad',uso_suelo:'Uso del suelo',area_m2:'Área (m²)',valor_m2:'Valor por m²',cota_msnm:'Cota (msnm)',tipo_via:'Tipo de vía',ancho_m:'Ancho (m)',sentido:'Sentido',caudal_m3s:'Caudal (m³/s)',estado:'Estado','cod_predio ':'Código de predio'};
  const layerTitles={parcelas:'Parcela',redVial:'Red vial',hidrografia:'Hidrografía',equipamientoPoligono:'Equipamiento',buffersEquipamientos:'Buffer de cobertura',equipamientosPunto:'Equipamiento',areasVerdes:'Área verde'};
  function escapeHtml(value){return String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
  map.on('singleclick',evt=>{
    let selected=null,selectedLayer=null;
    map.forEachFeatureAtPixel(evt.pixel,(feature,layer)=>{if(layer&&layer.get('interactive')){selected=feature;selectedLayer=layer;return true;}},{hitTolerance:5});
    if(!selected){overlay.setPosition(undefined);popupEl.style.display='none';return;}
    const props=selected.getProperties(); delete props.geometry;
    const rows=Object.entries(props).filter(([k,v])=>k!=='fid' && v!==null && v!=='' && v!==undefined).map(([k,v])=>`<tr><td>${escapeHtml(labels[k]||k.trim())}</td><td>${escapeHtml(v)}</td></tr>`).join('');
    popupContent.innerHTML=`<h3>${layerTitles[selectedLayer.get('layerName')]||'Información'}</h3>${rows?`<table>${rows}</table>`:'<p class="empty">No existen atributos descriptivos para este elemento.</p>'}`;
    popupEl.style.display='block'; overlay.setPosition(evt.coordinate);
  });
  document.getElementById('popupCloser').onclick=()=>{overlay.setPosition(undefined);popupEl.style.display='none'};

  document.querySelectorAll('[data-layer]').forEach(input=>input.addEventListener('change',()=>layers[input.dataset.layer].setVisible(input.checked)));
  document.querySelectorAll('input[name="basemap"]').forEach(input=>input.addEventListener('change',()=>{osm.setVisible(input.value==='osm');satellite.setVisible(input.value==='satellite')}));
  let allVisible=true;
  document.getElementById('toggleAll').onclick=function(){allVisible=!allVisible;document.querySelectorAll('[data-layer]').forEach(i=>{i.checked=allVisible;layers[i.dataset.layer].setVisible(allVisible)});this.textContent=allVisible?'Ocultar todas':'Mostrar todas'};
  document.getElementById('homeBtn').onclick=()=>view.fit(initialExtent,{padding:[45,45,45,45],maxZoom:16,duration:500});
  document.getElementById('fullscreenBtn').onclick=()=>{const el=document.querySelector('.map-shell');if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.()};
  document.getElementById('locateBtn').onclick=()=>{if(!navigator.geolocation){alert('La geolocalización no está disponible.');return;}navigator.geolocation.getCurrentPosition(pos=>{const c=ol.proj.fromLonLat([pos.coords.longitude,pos.coords.latitude]);view.animate({center:c,zoom:17,duration:650});},()=>alert('No se pudo obtener la ubicación. Revisa los permisos del navegador.'));};
  map.on('pointermove',evt=>{const c=ol.proj.toLonLat(evt.coordinate);document.getElementById('coordinates').textContent=`Longitud: ${c[0].toFixed(6)} · Latitud: ${c[1].toFixed(6)}`;map.getTargetElement().style.cursor=map.hasFeatureAtPixel(evt.pixel,{hitTolerance:4})?'pointer':'';});
  document.getElementById('sidebarToggle').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
  map.on('click',()=>{if(innerWidth<=780)document.getElementById('sidebar').classList.remove('open')});

  document.getElementById('countParcelas').textContent=layers.parcelas.getSource().getFeatures().length;
  document.getElementById('countEquipamientos').textContent=layers.equipamientosPunto.getSource().getFeatures().length;
  document.getElementById('countAreas').textContent=layers.areasVerdes.getSource().getFeatures().length;


  // ===== Panel de indicadores STEAM =====
  const EARTH_RADIUS = 6378137;
  const toRad = degrees => degrees * Math.PI / 180;
  const formatNumber = (value, decimals=0) => new Intl.NumberFormat('es-EC', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);

  function ringAreaSqM(ring){
    if(!ring || ring.length < 3) return 0;
    let total = 0;
    for(let i=0, len=ring.length; i<len; i++){
      const lower = ring[i];
      const upper = ring[(i+1)%len];
      total += toRad(upper[0]-lower[0]) * (2 + Math.sin(toRad(lower[1])) + Math.sin(toRad(upper[1])));
    }
    return total * EARTH_RADIUS * EARTH_RADIUS / 2;
  }
  function polygonAreaSqM(coords){
    if(!coords || !coords.length) return 0;
    let area = Math.abs(ringAreaSqM(coords[0]));
    for(let i=1;i<coords.length;i++) area -= Math.abs(ringAreaSqM(coords[i]));
    return Math.max(0, area);
  }
  function geometryAreaSqM(geometry){
    if(!geometry) return 0;
    if(geometry.type === 'Polygon') return polygonAreaSqM(geometry.coordinates);
    if(geometry.type === 'MultiPolygon') return geometry.coordinates.reduce((sum,p)=>sum+polygonAreaSqM(p),0);
    return 0;
  }
  function haversineMeters(a,b){
    const lat1=toRad(a[1]), lat2=toRad(b[1]);
    const dLat=lat2-lat1, dLon=toRad(b[0]-a[0]);
    const h=Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
    return 2*EARTH_RADIUS*Math.asin(Math.min(1,Math.sqrt(h)));
  }
  function lineMeters(coords){
    let length=0;
    for(let i=1;i<coords.length;i++) length += haversineMeters(coords[i-1],coords[i]);
    return length;
  }
  function geometryLengthMeters(geometry){
    if(!geometry) return 0;
    if(geometry.type === 'LineString') return lineMeters(geometry.coordinates);
    if(geometry.type === 'MultiLineString') return geometry.coordinates.reduce((sum,line)=>sum+lineMeters(line),0);
    return 0;
  }
  function collectionArea(data, filterFn=()=>true){
    return data.features.filter(filterFn).reduce((sum,f)=>sum+geometryAreaSqM(f.geometry),0);
  }
  function collectionLength(data){
    return data.features.reduce((sum,f)=>sum+geometryLengthMeters(f.geometry),0);
  }

  const parcelFeatures = json_parcelas_2.features;
  const residentialFeatures = parcelFeatures.filter(f => f.properties.uso_suelo === 'Residencial');
  const commercialFeatures = parcelFeatures.filter(f => f.properties.uso_suelo === 'Comercial');
  const vacantFeatures = parcelFeatures.filter(f => f.properties.uso_suelo === 'Suelo Vacante');
  const totalParcelArea = collectionArea(json_parcelas_2);
  const residentialArea = residentialFeatures.reduce((s,f)=>s+geometryAreaSqM(f.geometry),0);
  const commercialArea = commercialFeatures.reduce((s,f)=>s+geometryAreaSqM(f.geometry),0);
  const vacantArea = vacantFeatures.reduce((s,f)=>s+geometryAreaSqM(f.geometry),0);
  const equipmentArea = collectionArea(json_Equipamiento_5);
  const greenArea = collectionArea(json_areas_verdes_7);
  const roadLength = collectionLength(json_red_vial_3);
  const equipmentPoints = json_equipamientos_6.features;
  const healthCount = equipmentPoints.filter(f => (f.properties.tipo || '').trim() === 'Salud').length;
  const educationCount = equipmentPoints.filter(f => (f.properties.tipo || '').trim() === 'Educación').length;
  const estimatedPopulation = residentialFeatures.length * 4;
  const greenRatio = estimatedPopulation ? greenArea / estimatedPopulation : 0;

  document.getElementById('metricAreaHa').textContent = `${formatNumber(totalParcelArea/10000,2)} ha`;
  document.getElementById('metricAreaM2').textContent = `${formatNumber(totalParcelArea,0)} m²`;
  document.getElementById('metricLots').textContent = `${formatNumber(parcelFeatures.length)} parcelas`;
  document.getElementById('metricBlocks').textContent = `${residentialFeatures.length} residenciales · ${commercialFeatures.length} comerciales`;
  document.getElementById('metricEquipment').textContent = `${equipmentPoints.length} puntos`;
  document.getElementById('metricEquipmentSplit').textContent = `${educationCount} Educación · ${healthCount} Salud`;
  document.getElementById('metricRoadKm').textContent = `${formatNumber(roadLength/1000,2)} km`;
  document.getElementById('metricGreenM2').textContent = `${formatNumber(greenArea,0)} m²`;
  document.getElementById('metricGreenRatio').textContent = `${formatNumber(greenRatio,2)} m²/hab`;
  document.getElementById('metricPopulation').textContent = `${formatNumber(estimatedPopulation)} hab`;

  const chartItems = [
    {name:'Comercial', value:commercialArea, color:'#e61a83'},
    {name:'Residencial', value:residentialArea, color:'#ff8a18'},
    {name:'Equipamiento', value:equipmentArea, color:'#315bea'},
    {name:'Área verde', value:greenArea, color:'#21a74b'},
    {name:'Suelo vacante', value:vacantArea, color:'#98aab1'}
  ].filter(item => item.value > 0);
  const classifiedTotal = chartItems.reduce((sum,item)=>sum+item.value,0);
  let cursor = 0;
  const stops = chartItems.map(item => {
    const start = cursor;
    const percentage = classifiedTotal ? item.value/classifiedTotal*100 : 0;
    cursor += percentage;
    return `${item.color} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
  });
  document.getElementById('landUseDonut').style.background = `conic-gradient(${stops.join(',')})`;
  document.getElementById('landUseLegend').innerHTML = chartItems.map(item => {
    const pct = classifiedTotal ? item.value/classifiedTotal*100 : 0;
    return `<div class="chart-legend-item"><span class="chart-dot" style="background:${item.color}"></span><span>${item.name}</span><strong>${formatNumber(pct,1)}%</strong></div>`;
  }).join('');

  const steamDrawer = document.getElementById('steamDrawer');
  const steamBackdrop = document.getElementById('steamBackdrop');
  function setSteam(open){
    steamDrawer.classList.toggle('open',open);
    steamBackdrop.classList.toggle('open',open);
    steamDrawer.setAttribute('aria-hidden',String(!open));
    steamBackdrop.setAttribute('aria-hidden',String(!open));
    if(open && innerWidth<=780) document.getElementById('sidebar').classList.remove('open');
  }
  document.getElementById('steamBtn').onclick=()=>setSteam(true);
  document.getElementById('steamOpenSidebar').onclick=()=>setSteam(true);
  document.getElementById('steamClose').onclick=()=>setSteam(false);
  steamBackdrop.onclick=()=>setSteam(false);
  document.addEventListener('keydown',event=>{if(event.key==='Escape') setSteam(false)});

})();
