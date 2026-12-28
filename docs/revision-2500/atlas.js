"use strict";
const $ = id => document.getElementById(id);
const ctx = $("mapa").getContext("2d");
const sedes = window.REVISION;
const imagen = new Image();
const notasId = "salones-uam-revision-2500-v1";
let notas = {}, local = true;
try { notas = JSON.parse(localStorage.getItem(notasId)) || {}; }
catch { local = false; }
let sede, unidad, zona, lista, escala, dx, dy, ampliar = false, plano = false;
const cambia = z => z.cambio_3d || z.contraste_px > 0;
const filtros = {
  todo: () => true,
  cambio: cambia,
  visor: z => z.autos_retirados_visor,
  controles: z => z.observaciones.length,
  parking: z => z.superficies.length || z.topes || z.motos || z.lineas,
  firme: z => z.ruta_sobre_firme_m > 0,
  sin: z => !z.referencias.length,
  notas: z => notas[z.id]?.trim()
};
const formato = n => n.toLocaleString("es-MX", {maximumFractionDigits: 1});
const nombrePaño = id => id.replace("parking_", "Paño ").replace("observado", "Suelo observado").replace("patio_norte", "Patio norte");
const principales = {AZC:"AZC-215",CUA:"CUA-154",IZT:"IZT-244",LER:"LER-032",XOC:"XOC-318"};
const info = {
  AZC: ["Estacionamiento de Puerta 5 · Paño 4", "La ruta bordea este paño. Antes de dibujar cajones falta confirmar dónde se estacionan los autos y cómo queda libre el paso."],
  CUA: ["Canchas y escaleras", "Comprueba los bordes de las canchas y los descansos de escalera. El verde sintético del piso puede confundirse con vegetación."],
  IZT: ["Acceso de la caseta 4", "Revisa el espacio de paso en el acceso de Michoacán. Los autos del visor son ilustrativos y no indican ocupación."],
  LER: ["Cubiertas y andadores", "Revisa los cruces bajo cubierta y la separación entre autos y caminos. Las cubiertas no implican acceso público."],
  XOC: ["Cajones y circulación", "Revisa las líneas de estacionamiento junto a edificios, pasos y cubiertas. Los trazos del modelo no equivalen a plazas disponibles."]
};
function enlace(texto, id) {
  if (!id) return;
  const b = document.createElement("button");
  b.textContent = texto;
  b.onclick = () => { ampliar = true; buscar(id); };
  $("saltos").append(b);
}
function saltos() {
  [$("pendiente").textContent, $("contexto").textContent] = info[sede];
  $("saltos").replaceChildren();
  if (sede === "AZC") {
    enlace("Paño 4", "AZC-215");
    enlace("Paso peatonal", "AZC-208");
    enlace("Árboles", "AZC-286");
    enlace("Motos", "AZC-023");
    enlace("Guarnición", "AZC-167");
  } else {
    if (sede==="CUA") { enlace("Canchas", "CUA-154"); enlace("Descanso", "CUA-167"); }
    if (sede==="IZT") { enlace("Caseta 4", "IZT-244"); enlace("Vuelta", "IZT-246"); }
    if (sede==="LER") { enlace("Las Garzas", "LER-032"); enlace("Andador F–G", "LER-257"); }
    if (sede==="XOC") { enlace("Andador", "XOC-318"); enlace("Circulación", "XOC-481"); }
    enlace("Acceso", unidad.zonas.find(z => z.destinos.some(v => /caseta 4|acceso|portería/i.test(v)))?.id);
    enlace("Estacionamiento", unidad.zonas.reduce((a,b) => a.asfalto_m2+a.observado_m2 > b.asfalto_m2+b.observado_m2 ? a : b).id);
  }
}
function marcar(b, estado) { b.setAttribute("aria-pressed", estado); }
function trazar(poligonos, color, linea, ancho) {
  for (const anillos of poligonos) {
    ctx.beginPath();
    for (const anillo of anillos) {
      anillo.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
    }
    if (color) { ctx.fillStyle = color; ctx.fill("evenodd"); }
    if (linea) { ctx.lineWidth = ancho / escala; ctx.strokeStyle = linea; ctx.stroke(); }
  }
}
function dibujar() {
  if (!unidad) return;
  const canvas = ctx.canvas, w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sitio = unidad.sitio[0][0];
  const xs = sitio.map(p=>p[0]), ys = sitio.map(p=>p[1]);
  const cerca = ampliar && zona;
  const [x,y,u,v] = cerca ? zona.foco : [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  const factor = cerca ? 0.35 : 0.94;
  escala = factor * Math.min(w/(u-x), (h-60)/(v-y));
  dx = (w-(x+u)*escala)/2; dy = (h+36-(v+y)*escala)/2;
  ctx.translate(dx,dy); ctx.scale(escala,escala);
  ctx.lineJoin = "round";
  trazar(unidad.sitio, "#d3e2d6", "#6b8c7d", 1.1);
  if (plano && imagen.naturalWidth) {
    ctx.drawImage(imagen,0,0);
  } else {
    for (const [id,polys] of Object.entries(unidad.superficies))
      trazar(polys, id === "observado" ? "#f3dca2" : "#edbe6a", "#a78034", .65);
    for (const polys of Object.values(unidad.edificios))
      trazar(polys, "#475867", "#ffffffc0", .8);
    if (cerca) {
      for (const [x,y,tipo] of unidad.marcas) {
        ctx.fillStyle = tipo === "Tope_cajon" ? "#735314" : tipo === "Cajon_moto" ? "#942f58" : "white";
        ctx.beginPath(); ctx.arc(x,y,1.95/escala,0,Math.PI*2); ctx.fill();
      }
    }
    ctx.beginPath();
    for (const [x,y,u,v] of unidad.red) { ctx.moveTo(x,y); ctx.lineTo(u,v); }
    ctx.lineCap = "round"; ctx.strokeStyle = "#ffffffc9"; ctx.lineWidth = (cerca?5:3.4)/escala; ctx.stroke();
    ctx.strokeStyle = "#007970"; ctx.lineWidth = (cerca?2.8:1.7)/escala; ctx.stroke();
    for (const [x,y] of unidad.destinos) {
      ctx.fillStyle = "#007970"; ctx.strokeStyle = "white"; ctx.lineWidth = .9/escala;
      ctx.beginPath(); ctx.arc(x,y,(cerca ? 4.5 : 2.6)/escala,0,Math.PI*2); ctx.fill(); ctx.stroke();
    }
  }
  // Los rectángulos abarcan también los márgenes del PNG. Recorta el dibujo al predio.
  ctx.save();
  trazar(unidad.sitio); ctx.clip();
  const seleccion = new Set(lista);
  for (const z of unidad.zonas) {
    const [a,b,c,d] = z.rect;
    if (!seleccion.has(z)) {
      ctx.fillStyle = "#fafbf9b8"; ctx.fillRect(a,b,c-a,d-b);
      continue;
    }
    const rosa = cambia(z) || z.autos_retirados_visor;
    if (rosa && !plano) { ctx.fillStyle = "#b0226438"; ctx.fillRect(a,b,c-a,d-b); }
    ctx.strokeStyle = rosa ? "#9a174d" : "#133b4a46";
    ctx.lineWidth = (rosa ? 1 : .5)/escala;
    ctx.strokeRect(a,b,c-a,d-b);
    if (cerca && !plano && (d-b)*escala > 45 && (c-a)*escala > 50) {
      ctx.font = "bold "+(11/escala)+"px system-ui";
      ctx.lineWidth = 3/escala; ctx.strokeStyle = "#fff"; ctx.fillStyle = "#324149";
      ctx.strokeText(z.id.slice(-3), a+6/escala,b+16/escala);
      ctx.fillText(z.id.slice(-3), a+6/escala,b+16/escala);
    }
  }
  ctx.restore();
  if (zona) {
    const [a,b,c,d] = zona.foco;
    ctx.lineWidth = 5/escala; ctx.strokeStyle="#fff"; ctx.strokeRect(a,b,c-a,d-b);
    ctx.lineWidth = 2.8/escala; ctx.strokeStyle="#004fc2"; ctx.strokeRect(a,b,c-a,d-b);
    if (!cerca) {
      const x=(a+c)/2;
      ctx.fillStyle="#004fc2"; ctx.beginPath();
      ctx.moveTo(x,b);ctx.lineTo(x-6/escala,b-10/escala);ctx.lineTo(x+6/escala,b-10/escala);ctx.fill();
      ctx.fillRect(x-35/escala,b-30/escala,70/escala,21/escala);
      ctx.fillStyle="white"; ctx.textAlign="center"; ctx.font="bold "+(12/escala)+"px system-ui";
      ctx.fillText(zona.id,x,b-15/escala);
    }
  }
}
function notasUI() {
  const n = Object.values(notas).filter(s => s.trim()).length;
  $("guardado").textContent = !local ? "Solo en memoria. Descarga tus notas." : n ? n+" en este navegador" : "Guardado local";
  $("exportar").disabled = !n;
}
function ficha() {
  const z = zona;
  $("detalle").hidden = !z;
  $("codigo").value = z?.id || "";
  $("mensaje").textContent = z ? "" : "Sin resultados. Prueba con otro filtro.";
  $("total").textContent = lista.length+" de 500 zonas · "+unidad.destinos.length+" destinos";
  $("lupa").disabled = !z;
  $("sig").disabled = $("ant").disabled = lista.length < 2;
  marcar($("lupa"), ampliar && !!z);
  $("lupa").textContent = ampliar && z ? "Ver unidad" : "Ampliar zona";
  dibujar();
  if (!z) return;
  const cambios = [z.contraste_px ? "2D" : "", z.cambio_3d ? "3D" : ""].filter(Boolean);
  if (z.autos_retirados_visor) cambios.push("visor");
  $("estado").textContent = cambios.length ? "Cambio en "+cambios.join(" · ") : "Sin cambios relevantes de plano o modelo";
  $("ficha").replaceChildren();
  for (const [dato, rotulo] of [[formato(z.predio_m2)+" m²","Predio en el modelo"],[formato(z.ruta_m)+" m","Ruta en la zona"],[formato(z.caras),"Triángulos 3D"],[formato(z.contraste_px),"Píxeles con contraste"]]) {
    const d = document.createElement("div"), b = document.createElement("b");
    b.textContent=dato; d.append(b,rotulo); $("ficha").append(d);
  }
  $("datos").replaceChildren();
  function linea(nombre, texto) {
    if (!texto) return;
    const p = document.createElement("p"), b = document.createElement("b");
    b.textContent = nombre; p.append(b,texto); $("datos").append(p);
  }
  linea("Control específico",z.observaciones.join(" · "));
  linea("Edificios",z.edificios.join(" · "));
  linea("Estacionamiento",z.superficies.map(nombrePaño).join(" · "));
  if (z.asfalto_m2) linea("Firme modelado",formato(z.asfalto_m2)+" m² · "+formato(z.ruta_sobre_firme_m)+" m de ruta sobre el firme");
  if (z.topes+z.lineas+z.motos) linea("Elementos del modelo",z.topes+" topes · "+z.lineas+" líneas de auto · "+z.motos+" líneas de moto");
  linea("Destinos",z.destinos.join(" · "));
  linea("Revisión anterior",z.referencias.join(" · ") || "Sin referencia puntual en esta zona");
  $("datos").scrollTop = 0;
  $("etiqueta").textContent = "Observación para "+z.id;
  $("nota").value = notas[z.id] || "";
  notasUI();
  if (location.hash !== "#"+z.id) history.replaceState(null,"","#"+z.id);
}
function buscar(id, mantener=false) {
  const k = id.slice(0,3);
  if (!sedes[k] || !sedes[k].zonas.some(z => z.id===id)) {
    $("mensaje").textContent = "Usa un código como AZC-215 o un número de 1 a 500.";
    return;
  }
  if (k!==sede) {
    sede=k; unidad=sedes[k]; imagen.src=unidad.plano; $("aviso").textContent="";
    $("nombre").textContent=unidad.nombre; $("informe").href=unidad.nombre.toLowerCase()+".md";
    for (const b of $("sedes").children) marcar(b,b.dataset.sede===k);
    saltos();
  }
  lista=unidad.zonas.filter(filtros[$("filtro").value]);
  if (!mantener && !lista.some(z => z.id===id)) {
    $("filtro").value="todo"; lista=unidad.zonas;
  }
  zona=lista.find(z=>z.id===id) || lista[0]; ficha();
}
for (const [k,datos] of Object.entries(sedes)) {
  const b = document.createElement("button");
  b.textContent=datos.nombre; b.dataset.sede=k;
  b.onclick=()=>{ampliar=false;buscar(principales[k],true);};
  $("sedes").append(b);
}
$("filtro").onchange=()=>buscar(zona?.id || sede+"-001",true);
$("ir").onsubmit=e=>{
  e.preventDefault(); const v=$("codigo").value.trim().toUpperCase();
  buscar(/^\d{1,3}$/.test(v) ? sede+"-"+v.padStart(3,"0") : v);
};
function mover(n) { if (lista.length) { zona=lista[(lista.indexOf(zona)+n+lista.length)%lista.length]; ficha(); } }
$("ant").onclick=()=>mover(-1);
$("sig").onclick=()=>mover(1);
$("lupa").onclick=()=>{ ampliar=!ampliar; ficha(); };
for (const id of ["capas","plano"]) $(id).onclick=()=>{
  plano=id==="plano"; marcar($("capas"),!plano); marcar($("plano"),plano); dibujar();
};
$("mapa").onclick=e=>{
  const x=(e.offsetX-dx)/escala, y=(e.offsetY-dy)/escala;
  const z=lista.find(({rect:[a,b,c,d]})=>x>=a&&x<c&&y>=b&&y<d);
  if (z) {zona=z; ficha();}
};
$("nota").oninput=()=>{
  if ($("nota").value.trim()) notas[zona.id]=$("nota").value;
  else delete notas[zona.id];
  try { localStorage.setItem(notasId,JSON.stringify(notas)); } catch { local=false; }
  notasUI();
};
$("exportar").onclick=()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(notas,null,2)],{type:"application/json"}));
  a.download="observaciones-salones-uam.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
imagen.onload=dibujar;
imagen.onerror=()=>{$("aviso").textContent="Plano web no disponible. Abre el atlas desde el repositorio.";};
window.onhashchange=()=>buscar(location.hash.slice(1).toUpperCase());
new ResizeObserver(dibujar).observe($("escena"));
const inicio=location.hash.slice(1).toUpperCase();
buscar(sedes[inicio.slice(0,3)]?.zonas.some(z=>z.id===inicio) ? inicio : "AZC-215");
