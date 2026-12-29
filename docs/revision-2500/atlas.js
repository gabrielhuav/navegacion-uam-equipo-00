"use strict";
const $ = id => document.getElementById(id);
const ctx = $("mapa").getContext("2d");
const sedes = window.REVISION;
const imagen = new Image();
const notasId = "salones-uam-revision-2500-v1";
let notas = {}, local = true;
try { notas = JSON.parse(localStorage.getItem(notasId)) || {}; }
catch { local = false; }
let sede, unidad, zona, lista, escala, ampliar = false, aPlano;
let modo = new URLSearchParams(location.search).get("vista") === "calle" ? "calle" : "capas";
const colores = {Visible:"#299b82", Parcial:"#eca33a", Reubicar:"#b9325d"};
const estadosCalle = {
  visible: ["Rasgo visible", "#208a76"],
  parcial: ["Parcial", "#eca33a"],
  sin_vista: ["Sin vista útil", "#aa4268"],
  sin_trazo: ["Sin trazo azul", "#8771b8"],
  pendiente: ["Pendiente", "#aebcc3"]
};
for (const estado of Object.keys(colores)) {
  const texto = estado==="Reubicar" ? "Revisar ubicación" : estado;
  $("filtro").add(new Option("Cotejo · "+texto, estado));
}
const cambia = z => z.cambio_3d || z.contraste_px > 0;
const filtros = {
  ...Object.fromEntries(Object.keys(colores).map(s=>[s,z=>unidad.maps?.fichas[z.id].estado===s])),
  todo: () => true,
  cambio: cambia,
  visor: z => z.autos_retirados_visor,
  controles: z => z.observaciones.length,
  parking: z => z.superficies.length || z.topes || z.motos || z.lineas,
  vialidad: z => unidad.vialidad?.m2[z.id] > 0,
  firme: z => z.ruta_sobre_firme_m > 0,
  sin: z => !z.referencias.length,
  notas: z => notas[z.id]?.trim()
};
for (const [estado, [nombre, color]] of Object.entries(estadosCalle)) {
  const valor = "sv_"+estado;
  filtros[valor] = z => unidad.calle?.fichas[z.id].estado === estado;
  $("filtro").add(new Option("Street View · "+nombre, valor));
  const item = document.createElement("li");
  item.textContent = nombre+" · "+(sedes.AZC.calle?.totales[estado] || 0);
  item.style.setProperty("--color", color);
  $("leyendaCalle").append(item);
}
const zonasBarrido = Object.values(sedes.AZC.calle?.fichas || {}).filter(f => f.barrido);
const completas = zonasBarrido.filter(f => f.barrido.estado === "completa").length;
for (const [valor, nombre, coincide] of [
  ["sv_barrido", "Selección inicial", () => true],
  ["sv_consultas", "Con panoramas", f => Object.keys(f.vistas).some(id => unidad.calle.vistas[id].rumbo !== undefined)],
  ["sv_incompleto", "Por completar", f => f.barrido.estado !== "completa"]
]) {
  filtros[valor] = z => {
    const f = unidad.calle?.fichas[z.id];
    return f?.barrido && coincide(f);
  };
  $("filtro").add(new Option("Zoom 21 · "+nombre, valor));
}
const formato = n => n.toLocaleString("es-MX", {maximumFractionDigits: 1});
const nombrePaño = id => id.replace("parking_", "Paño ").replace("observado", "Suelo observado").replace("patio_norte", "Patio norte");
const principales = {AZC:"AZC-439",CUA:"CUA-154",IZT:"IZT-244",LER:"LER-032",XOC:"XOC-318"};
const info = {
  AZC: ["De Puerta 7 a San Pablo · Puerta 2", "Sigue la calzada violeta junto a la barda. El azul marca los cajones de W y el amarillo la guarnición de administrativos. Se puede cruzar a pie."],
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
    enlace("Puerta 7", "AZC-439");
    enlace("Cardio", "AZC-440");
    enlace("R", "AZC-385");
    enlace("Paso a R", "AZC-378");
    enlace("Cajones de W", "AZC-376");
    enlace("Administrativos", "AZC-295");
    enlace("Hp", "AZC-283");
    enlace("D", "AZC-043");
    enlace("San Pablo · Puerta 2", "AZC-006");
    enlace("Puerta 5 · Paño 4", "AZC-215");
    enlace("Motos", "AZC-023");
    enlace("T", "AZC-339");
    enlace("L", "AZC-346");
    enlace("J", "AZC-325");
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
  const plano = modo === "plano", norte = modo === "cotejo" || modo === "calle";
  const angulo = norte ? unidad.maps.angulo : 0;
  const cos = Math.abs(Math.cos(angulo)), sen = Math.abs(Math.sin(angulo));
  const factor = cerca ? 0.35 : 0.94;
  escala = factor * Math.min(w/((u-x)*cos+(v-y)*sen), (h-60)/((v-y)*cos+(u-x)*sen));
  const t = new DOMMatrix().translate(w/2,(h+36)/2).rotate(angulo*180/Math.PI)
    .scale(escala).translate(-(x+u)/2,-(y+v)/2);
  aPlano = t.inverse();
  ctx.transform(t.a,t.b,t.c,t.d,t.e,t.f);
  ctx.lineJoin = "round";
  trazar(unidad.sitio, "#d3e2d6", "#6b8c7d", 1.1);
  if (plano && imagen.naturalWidth) {
    ctx.drawImage(imagen,0,0);
  } else {
    for (const [id,polys] of Object.entries(unidad.superficies)) {
      if (sede === "AZC" && id === "parking_7") trazar(polys, "#a4cefa", "#235395", 1);
      else trazar(polys, id === "observado" ? "#f3dca2" : "#edbe6a", "#a78034", .65);
    }
    if (unidad.vialidad) trazar(unidad.vialidad.contornos, "#bca4eb", "#53317e", cerca ? 1.6 : 1);
    if (unidad.vialidad?.guarnicion) trazar(unidad.vialidad.guarnicion, "#ffeb30", "#946100", .75);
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
    const rosa = !norte && (cambia(z) || z.autos_retirados_visor);
    if (norte) {
      const color = modo === "calle" ? estadosCalle[unidad.calle.fichas[z.id].estado][1] :
        colores[unidad.maps.fichas[z.id].estado];
      ctx.fillStyle=color+"aa";
      ctx.fillRect(a,b,c-a,d-b);
    }
    if (rosa && !plano) { ctx.fillStyle = "#b0226438"; ctx.fillRect(a,b,c-a,d-b); }
    ctx.strokeStyle = rosa ? "#9a174d" : "#133b4a46";
    ctx.lineWidth = (rosa ? 1 : .5)/escala;
    ctx.strokeRect(a,b,c-a,d-b);
    if (cerca && !plano && (d-b)*escala > 45 && (c-a)*escala > 50) {
      ctx.font = "bold "+(11/escala)+"px system-ui";
      ctx.lineWidth = 3/escala; ctx.strokeStyle = "#fff"; ctx.fillStyle = "#324149";
      const [l,q,r,s]=z.foco;
      ctx.save();
      ctx.translate((l+r)/2,(q+s)/2); ctx.rotate(-angulo); ctx.textAlign="center";
      ctx.strokeText(z.id.slice(-3),0,4/escala);
      ctx.fillText(z.id.slice(-3),0,4/escala);
      ctx.restore();
    }
  }
  ctx.restore();
  if (zona) {
    const [a,b,c,d] = zona.foco;
    ctx.lineWidth = 5/escala; ctx.strokeStyle="#fff"; ctx.strokeRect(a,b,c-a,d-b);
    ctx.lineWidth = 2.8/escala; ctx.strokeStyle="#004fc2"; ctx.strokeRect(a,b,c-a,d-b);
    if (!cerca) {
      ctx.save();
      ctx.translate((a+c)/2,norte ? d : b); ctx.rotate(-angulo);
      const x=0, y=0;
      ctx.fillStyle="#004fc2"; ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x-6/escala,y-10/escala);ctx.lineTo(x+6/escala,y-10/escala);ctx.fill();
      ctx.fillRect(x-35/escala,y-30/escala,70/escala,21/escala);
      ctx.fillStyle="white"; ctx.textAlign="center"; ctx.font="bold "+(12/escala)+"px system-ui";
      ctx.fillText(zona.id,x,y-15/escala);
      ctx.restore();
    }
  }
}
function notasUI() {
  const n = Object.values(notas).filter(s => s.trim()).length;
  $("guardado").textContent = !local ? "Solo en memoria. Descarga tus notas." : n ? n+" en este navegador" : "Guardado local";
  $("exportar").disabled = !n;
}
function fuente(panel, url, texto) {
  const a = document.createElement("a");
  a.href=url; a.textContent=texto; a.target="_blank"; a.rel="noopener noreferrer";
  panel.append(a);
}
function evidenciaCalle(z) {
  const panel = $("streetview"), calle = unidad.calle;
  panel.replaceChildren();
  if (!calle) return;
  const f = calle.fichas[z.id], [estado, color] = estadosCalle[f.estado];
  panel.style.borderColor = color;
  const titulo = document.createElement("b");
  titulo.textContent = "Street View · "+estado;
  panel.append(titulo);
  const entradas = Object.entries(f.vistas);
  if (!entradas.length) {
    const p = document.createElement("p");
    p.textContent = "Falta contrastar esta zona a nivel de calle.";
    panel.append(p);
  }
  for (const [i, [clave, resultado]] of entradas.entries()) {
    const v = calle.vistas[clave];
    const datos = document.createElement("details"), resumen = document.createElement("summary");
    const rumbo = v.rumbo;
    resumen.textContent = clave+" · "+v.sector+(rumbo ? " · "+rumbo+"°" : "")+
      (v.inclinacion ? " · inclinación "+v.inclinacion+"°" : "");
    datos.open = i === 0 && modo === "calle";
    const fechas = document.createElement("small"), nota = document.createElement("p");
    fechas.textContent = v.fuente+(v.captura ? " · Captura "+v.captura : "")+" · Consulta "+v.consulta+
      (v.camara ? " · Pin proyectado "+v.camara : "");
    nota.textContent = v.rasgo+" "+v.limite;
    datos.append(resumen, fechas, nota);
    if (v.circulo) {
      const circulo = document.createElement("p");
      circulo.append("Círculo a zoom 21 en ");
      for (const id of v.circulo) fuente(circulo, calle.centros[id].enlace, id+" ↗");
      datos.append(circulo);
    }
    fuente(datos, v.enlace, "Ver en Maps ↗");
    datos.append(" · "+estadosCalle[resultado][0]);
    panel.append(datos);
  }
  if (f.barrido) {
    const {estado, porcentaje, apoyo} = f.barrido;
    const nota = document.createElement("p");
    const cifra = porcentaje ? porcentaje.toLocaleString("es-MX")+" %" : "menos del 0.01 %";
    const area = estado === "completa" ? "Toda la zona quedó en pantalla." :
      estado === "parcial" ? "Se revisó parte de la zona ("+cifra+")." :
      "Falta revisar esta zona a ese aumento.";
    nota.textContent = "Capa azul a zoom 21 · "+area;
    panel.append(nota);
    if (apoyo.length) {
      const referencias = document.createElement("details"), resumen = document.createElement("summary");
      resumen.textContent = "Encuadres del barrido ("+apoyo.length+")";
      referencias.append(resumen);
      for (const id of apoyo) {
        const c = calle.centros[id];
        fuente(referencias, c.enlace, id+" · "+c.consulta+" ↗");
      }
      const limite = document.createElement("p");
      limite.textContent = "Activa Street View para repetir la consulta. El área en pantalla no acredita que haya panoramas.";
      referencias.append(limite);
      panel.append(referencias);
    }
    fuente(panel, "azc/streetview-barrido.csv", "Registro del barrido");
  }
  fuente(panel, f.busqueda, "Buscar cerca ↗");
  const aviso = document.createElement("small");
  aviso.textContent = "El punto es aproximado. Maps puede abrir otra zona.";
  panel.append(aviso);
}
function evidencia(z) {
  const panel = $("maps"), mapa = unidad.maps;
  panel.replaceChildren();
  evidenciaCalle(z);
  if (!mapa) return;
  const f = mapa.fichas[z.id], vista = mapa.vistas[f.vista];
  const titulo = document.createElement("b"), nota = document.createElement("p");
  panel.style.borderColor = colores[f.estado];
  titulo.textContent = "Satélite · "+(f.estado==="Reubicar" ? "Revisar ubicación" : f.estado)+" · "+f.vista;
  nota.textContent = f.rasgo+" ("+f.posicion+"). "+(f.detalle || vista.nota);
  panel.append(titulo,nota);
  fuente(panel, vista.url, "Ver en Google Maps ↗");
  for (const id of f.apoyo.split(" ").filter(Boolean)) fuente(panel, mapa.vistas[id].url,id+" ↗");
  if (z.id==="AZC-439") fuente(panel,"azc/puerta-7.png","Maqueta");
  fuente(panel,"maps-azc.md","Informe");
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
  evidencia(z);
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
  if (unidad.vialidad) {
    const dentro = unidad.vialidad.en_pano_m2[z.id];
    linea("Vialidad modelada", formato(unidad.vialidad.m2[z.id])+" m²"+
      (dentro ? " · "+formato(dentro)+" m² ya incluidos en el firme del estacionamiento" : ""));
  }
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
    $("mensaje").textContent = "Usa un código como AZC-439 o un número de 1 a 500.";
    return;
  }
  if (k!==sede) {
    sede=k; unidad=sedes[k]; imagen.src=unidad.plano; $("aviso").textContent="";
    $("cotejo").hidden=!unidad.maps;
    $("calle").hidden=$("csvCalle").hidden=$("csvVistas").hidden=!unidad.calle;
    for (const o of $("filtro").options) {
      if (Object.hasOwn(colores,o.value)) o.hidden=o.disabled=!unidad.maps;
      if (o.value.startsWith("sv_")) o.hidden=o.disabled=!unidad.calle;
      if (o.disabled && o.value === $("filtro").value) $("filtro").value="todo";
    }
    if (!unidad.vialidad && $("filtro").value === "vialidad") $("filtro").value = "todo";
    $("leyendaVial").hidden = $("filtroVial").hidden = $("filtroVial").disabled = !unidad.vialidad;
    $("nombre").textContent=unidad.nombre; $("informe").href=unidad.nombre.toLowerCase()+".md";
    for (const b of $("sedes").children) marcar(b,b.dataset.sede===k);
    saltos();
    cambiarModo($(modo).hidden ? "capas" : modo);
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
$("filtro").onchange=()=>{
  if (Object.hasOwn(colores,$("filtro").value)) cambiarModo("cotejo");
  else if ($("filtro").value.startsWith("sv_")) cambiarModo("calle");
  else if ($("filtro").value==="vialidad") cambiarModo("capas");
  buscar(zona?.id || sede+"-001",true);
};
$("ir").onsubmit=e=>{
  e.preventDefault(); const v=$("codigo").value.trim().toUpperCase();
  buscar(/^\d{1,3}$/.test(v) ? sede+"-"+v.padStart(3,"0") : v);
};
function mover(n) { if (lista.length) { zona=lista[(lista.indexOf(zona)+n+lista.length)%lista.length]; ficha(); } }
$("ant").onclick=()=>mover(-1);
$("sig").onclick=()=>mover(1);
$("lupa").onclick=()=>{ ampliar=!ampliar; ficha(); };
function cambiarModo(id) {
  modo=id;
  for (const k of modos) marcar($(k),k===id);
  $("leyenda").hidden=id==="cotejo" || id==="calle";
  $("leyendaMaps").hidden=id!=="cotejo";
  $("leyendaCalle").hidden=id!=="calle";
  $("evidencias").prepend(id==="calle" ? $("streetview") : $("maps"));
  if (sede==="AZC") {
    $("pendiente").textContent = id==="calle" ? "Street View · norte arriba" : info.AZC[0];
    $("contexto").textContent = {
      capas: info.AZC[1],
      plano: "Compara los bordes del pavimento y el arbolado. Vuelve a Capas para seguir la calzada violeta.",
      cotejo: "Norte arriba. Selecciona una zona para abrir su vista en Google Maps. El color indica qué se pudo distinguir en el sector.",
      calle: "Los totales corresponden a toda la unidad. En el barrido a zoom 21 se vio en pantalla la superficie completa de "+
        completas+" de "+zonasBarrido.length+" zonas. La falta de trazo azul no descarta esferas aisladas."
    }[id];
  }
}
const modos = ["capas","plano","cotejo","calle"];
for (const id of modos) $(id).onclick=()=>{
  cambiarModo(id); ficha();
};
$("mapa").onclick=e=>{
  const {x,y}=aPlano.transformPoint(new DOMPoint(e.offsetX,e.offsetY));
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
buscar(sedes[inicio.slice(0,3)]?.zonas.some(z=>z.id===inicio) ? inicio : principales.AZC);
