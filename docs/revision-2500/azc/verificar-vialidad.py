"""Compara los dos GLB a ambos lados del cambio en Puerta 7. --svg regenera el diagrama."""
import json
import math
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from shapely import set_precision
from shapely.geometry import LineString, MultiPoint, Point, Polygon, box
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from malla import ROOT, leer, malla, proyeccion
from modelo import accessor_values, local_matrix

BASE = "21e52d0"
CAMPUS = ROOT / "campus"
datos = leer(CAMPUS / "campus_editado.json")
red = leer(CAMPUS / "rutas.json")
S = datos["metersPerPixel"]
_, png = proyeccion(datos)
_, celdas = malla("AZC")
nodos = {n["id"]: (895+n["x"]/S, 390+n["z"]/S) for n in red["nodos"]}
paso = LineString([nodos["n48"], nodos["n49"]])
ventana = box(1125, 165, 1525, 277)
secciones = json.loads(re.search(r"const seccionesV3=(\[.*?\]);",
                       (CAMPUS/"app.js").read_text(encoding="utf-8"), re.S)[1])
via = Polygon([(x,a) for x,a,b in secciones] + [(x,b) for x,a,b in reversed(secciones)])


def zona(x, z):
    u, v = png([x,z])
    return next(k for k,(a,b,c,d) in celdas.items() if a <= u < c and b <= v < d)


def anterior(nombre):
    return subprocess.check_output(["git", "show", BASE + ":campus/" + nombre], cwd=ROOT)


def piezas(raw):
    """Transforma cada instancia a X/Z del croquis y aplica la escala al medir."""
    fin = 20 + int.from_bytes(raw[12:16], "little")
    g = json.loads(raw[20:fin])
    buf = memoryview(raw)[fin+8:]
    cache = {}

    def visita(i, padre):
        n = g["nodes"][i]
        m = padre @ local_matrix(n)
        for hijo in n.get("children", []):
            yield from visita(hijo, m)
        if "mesh" not in n:
            return
        key = n["mesh"]
        if key not in cache:
            cache[key] = []
            for p in g["meshes"][key]["primitives"]:
                if p.get("mode", 4) != 4:
                    continue
                pos = accessor_values(g,buf,p["attributes"]["POSITION"])
                idx = accessor_values(g,buf,p["indices"]).ravel() if "indices" in p else np.arange(len(pos))
                cache[key].append((pos,idx.reshape(-1,3)))
        for pos,idx in cache[key]:
            v = pos @ m[:3,:3].T + m[:3,3]
            v[:,0] = v[:,0]/S + 895
            v[:,2] = v[:,2]/S + 390
            nombre = n.get("name", "")
            if (v[:,0].max() < 1125 or v[:,0].min() > 1525 or v[:,2].max() < 165
                    or v[:,2].min() > 277 or v[:,1].max() < .30
                    or (v[:,1].min() > 2.2 and nombre != "Aviso_entrada_peatonal_V3")):
                continue
            if nombre == "Troncos_observados":
                # El exportador fusiona prismas de cuatro lados, ocho vértices por tronco.
                for j,fuste in enumerate(v.reshape(-1,8,3)):
                    x, _, z = fuste[0]
                    if 1123 < x < 1527 and 163 < z < 279:
                        yield nombre, v[idx[idx[:,0]//8 == j]]
            else:
                yield nombre, v[idx]

    for i in g["scenes"][g.get("scene", 0)]["nodes"]:
        yield from visita(i,np.eye(4))


def recortar(puntos, y, signo):
    resultado = []
    for i,b in enumerate(puntos):
        a = puntos[i-1]
        if ((a[1]-y)*signo >= 0) != ((b[1]-y)*signo >= 0):
            resultado.append(a + (b-a)*((y-a[1])/(b[1]-a[1])))
        if (b[1]-y)*signo >= 0:
            resultado.append(b)
    return resultado


def geometria(raw):
    grupos = defaultdict(list)
    for nombre, tri in piezas(raw):
        firme = nombre.startswith(("Asfalto", "Carril_vial", "Carril_estacionamientos", "Continuidad_vehicular_Puerta_7"))
        if firme:
            capa = "firme"
        elif nombre == "Guarnicion_amarilla_administrativos":
            capa = "banqueta"
        elif nombre.startswith("Linea_carril"):
            capa = "pintura"
        elif nombre in ("Poste_terminal_de_reja", "Poste_central_V3"):
            capa = "poste"
        elif nombre in ("Isleta_central_V3", "Guarnicion_amarilla_V3"):
            capa = "isleta"
        elif nombre == "Aviso_entrada_peatonal_V3":
            capa = "aviso"
        elif nombre in ("Hoja_abierta_V3", "Montante_porton_V3", "Travesano_porton_V3"):
            capa = "reja"
        elif nombre in ("Pluma_vehicular_V3", "Banda_pluma_V3"):
            capa = "brazo"
        elif not nombre or nombre.startswith(("Copa", "Hoja")):
            continue  # No se mide el follaje ni el gálibo de vehículos altos.
        elif "tronco" in nombre.lower():
            capa = "tronco"
        elif nombre.startswith(("W_", "R_", "Cuerpo de concreto")):
            capa = "edificio"
        elif "pluma" in nombre.lower() or "caseta" in nombre.lower():
            capa = "control"
        else:
            capa = "otros"
        suelo = capa in ("firme", "pintura", "isleta")
        tri = tri[(tri[:,:,0].max(1) > 1125) & (tri[:,:,0].min(1) < 1525)
                  & (tri[:,:,2].max(1) > 165) & (tri[:,:,2].min(1) < 277)]
        if capa == "aviso":
            assert tri[:,:,1].min() > 2.2
            grupos[capa].append(MultiPoint(tri.reshape(-1,3)[:,[0,2]]).convex_hull)
            continue
        if suelo:
            for t in tri:
                p = Polygon(t[:,[0,2]])
                if p.area > 1e-8:
                    grupos[capa].append(p)
            continue
        # Envolvente de cada pieza rígida por separado. Se rellenan las
        # secciones de los prismas al cortar entre 0,37 y 2,20 de altura.
        puntos = [v for t in tri for v in recortar(recortar(t,.37,1),2.2,-1)]
        if len(puntos):
            p = MultiPoint(np.asarray(puntos)[:,[0,2]]).convex_hull
            if p.area > 1e-8:
                grupos[capa].append(p)
    return {k: unary_union([set_precision(p,.0001) for p in ps]).intersection(ventana)
            for k,ps in grupos.items()}


def partes(obj):
    if obj.is_empty:
        return
    if hasattr(obj, "geoms"):
        for hijo in obj.geoms:
            yield from partes(hijo)
    else:
        yield obj


def obstaculos_de(capas, con_brazo=True):
    excluir = {"firme", "pintura", "aviso"}
    if not con_brazo:
        excluir.add("brazo")
    return unary_union([g for k,g in capas.items() if k not in excluir])


def seccion(libre,x):
    corte = LineString([(x,190),(x,243)])
    return max(partes(libre.intersection(corte)), key=lambda p:p.length)


def paso_continuo(libre, a=Point(1160,233), b=Point(1460,232)):
    # Diámetro del mayor disco que puede recorrer el tramo entre los dos
    # puntos. En el colector, el segundo punto precede a la caseta y la pluma.
    bajo,alto = 0,10
    for _ in range(19):
        mitad = (bajo+alto)/2
        erosion = libre.buffer(-mitad/(2*S),quad_segs=32)
        if any(p.covers(a) and p.covers(b) for p in partes(erosion)):
            bajo = mitad
        else:
            alto = mitad
    return bajo


def vanos(capas):
    """Sección transversal paralela al muro en el eje de los postes centrales."""
    a, b = np.asarray(datos["site"][:2],dtype=float)
    u = (b-a)/np.linalg.norm(b-a)
    gate = next(gate for gate in datos["gates"] if gate["id"] == "V3")
    centro = a + np.dot([gate["x"],gate["y"]]-a,u)*u
    def orientacion(p):
        return np.dot(np.asarray(p.coords[0])-centro,u)

    postes = sorted(partes(capas["poste"]), key=lambda p:orientacion(p.centroid))
    extremos = [p.centroid for p in (postes[0],postes[-1])]
    assert abs(extremos[0].distance(extremos[1])*S - 7.1) < .001
    if len(postes) == 2:
        eje = LineString(extremos)
        return [eje.intersection(capas["firme"])]
    assert len(postes) == 4
    p, q = [np.array(g.centroid.coords[0]) for g in postes[1:3]]
    medio = (p + q)/2
    # El corte se limita al espacio interior de las jambas exteriores.
    eje = LineString([medio-3.45*u/S,medio+3.45*u/S])
    postigo = LineString([p,q]).difference(capas["poste"])
    libre = capas["firme"].difference(obstaculos_de(capas))
    brazos = sorted([tramo for tramo in partes(libre.intersection(eje)) if tramo.length*S>.1],
                     key=lambda p: orientacion(p.centroid))
    assert len(brazos)==2
    return [brazos[0],postigo,brazos[1]]


def comprobar_vanos(antes, ahora):
    viejo, nuevo = vanos(antes), vanos(ahora)
    assert len(viejo)==1 and len(nuevo)==3
    assert len(list(partes(ahora["reja"])))==2
    assert all(zona(p.centroid.x,p.centroid.y)=="AZC-439" for p in nuevo)
    print("  V3 antes · asfalto en el muro (m)",round(viejo[0].length*S,3))
    print("  V3 ahora · lado caseta / postigo / lado cancha (m)",[round(p.length*S,3) for p in nuevo])
    assert np.allclose([p.length*S for p in nuevo],[2.80,.96,2.80],atol=.001)
    postigo = nuevo[1]
    assert ahora["aviso"].centroid.distance(postigo.centroid)*S < .1
    assert postigo.difference(ahora["isleta"]).length*S < .001
    # El ancho entre postes no garantiza una conexión peatonal con el campus.
    assert postigo.intersection(obstaculos_de({k:g for k,g in ahora.items() if k!="isleta"})).length*S < .001
    assert ahora["isleta"].difference(ahora["firme"]).area*S*S < .001
    acceso = box(1470,198,1510,242)
    firme = ahora["firme"].intersection(acceso)
    assert firme.intersection(ahora["tronco"]).area*S*S < .0001
    # Simula por separado el brazo dibujado y el mismo paso sin el brazo.
    # La caseta, las hojas, los postes y la base de la pluma siguen presentes.
    diametros = {}
    for brazo in (True,False):
        libre = ahora["firme"].difference(obstaculos_de(ahora,con_brazo=brazo))
        pasos = [paso_continuo(libre,tramo.centroid,Point(1460,232)) for tramo in nuevo[::2]]
        print("  Hacia el colector · diámetro del disco (m)",
              "con brazo" if brazo else "sin brazo", [round(a,3) for a in pasos])
        diametros[brazo] = pasos
    assert min(diametros[False]) > 2.78
    assert max(diametros[True]) < .75
    return diametros


def medir(capas, etiqueta):
    firme = capas["firme"]
    obstaculos = obstaculos_de(capas)
    # Antes había una sola franja frente a W. Hoy el firme incluye también
    # los topes de la batería, fuera del carril de circulación.
    tramo = box(1174,190,1470,244)
    actual = "banqueta" in capas
    if actual:
        tramo = tramo.intersection(via)
    bloqueo = obstaculos.intersection(firme).intersection(tramo)
    libre = firme.difference(obstaculos)
    print(etiqueta, "zonas de n48, n49 y Puerta 7", [zona(*nodos[n]) for n in ("n48","n49")], zona(1485,235))
    for k in ("tronco","otros","edificio"):
        for p in partes(capas[k].intersection(bloqueo)):
            if p.area*S*S > .0001:
                print("  Intrusión", k, zona(p.centroid.x,p.centroid.y), tuple(round(a,2) for a in p.bounds), round(p.area*S*S,4))
    print("  n48–n49 sobre firme / obstáculo (m de modelo)",
          round(paso.intersection(firme).length*S,4),round(paso.intersection(obstaculos).length*S,4))
    for x in (1180,1200,1250,1330,1350,1377,1400,1420,1450,1460):
        print(" ", x, zona(x,220), round(seccion(libre,x).length*S,3))
    cruce = LineString([nodos["n49"],nodos["n50"]])
    paralelo = paso.intersection(box(1308,190,1427,239))
    ancho = paso_continuo(libre.intersection(via), Point(1160,207), Point(1460,232)) if actual else paso_continuo(libre)
    print("  Disco continuo (m)", round(ancho,3), "separación en R", round(paralelo.distance(firme)*S,3))
    print("  n49–n50 sobre firme", round(cruce.intersection(firme).length*S,3),
          "distancia a pintura", round(cruce.distance(capas["pintura"])*S,3))
    print("  Intrusión en firme", round(bloqueo.area*S*S,4), "m², fustes en n48–n49",
          [zona(q.centroid.x,q.centroid.y) for q in partes(paso.intersection(capas["tronco"]))])
    for a,b in [("n31","n32"), ("n32","n47"), ("n31","n48"), ("n48","n49"), ("n49","n50")]:
        eje = LineString([nodos[a],nodos[b]])
        print(" ", a,b, "longitud / firme / corte por obstáculo / distancia a obstáculo",
              *(round(v*S,3) for v in (eje.length, eje.intersection(firme).length,
                                        eje.intersection(obstaculos).length, eje.distance(obstaculos))))
    return ancho, bloqueo, cruce, paralelo


def cargar(nombre,antes):
    return geometria(anterior(nombre) if antes else (CAMPUS/nombre).read_bytes())


def comprobar(antes):
    capas = cargar("UAM_Azcapotzalco.glb", antes)
    limpia = cargar("UAM_Azcapotzalco_sin_marca.glb", antes)
    assert capas.keys() == limpia.keys()
    for k,g in capas.items():
        assert g.equals(limpia[k]), k
    return capas


def diagrama(antes, ahora, diametros):
    """Cada par conserva encuadre y escala. El eje peatonal procede de rutas.json."""
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="1344" viewBox="0 0 1300 1344">',
           '<title>Puerta 7 y vialidad frente al gimnasio R y laboratorios W</title>',
           '<desc>Comparación de la calzada y detalle de los dos vanos vehiculares con el postigo central. Norte hacia abajo y a la derecha.</desc>',
           '<rect width="1300" height="1344" fill="#eff3f1"/>',
           '<g font-family="Arial, sans-serif" fill="#112e3c">']
    def texto(x,y,tam,txt,negrita=False,color="#112e3c",alinear="start"):
        svg.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{tam}" fill="{color}" '
                   f'font-weight="{700 if negrita else 400}" text-anchor="{alinear}">{txt}</text>')

    def linea(x1,y1,x2,y2,color,w=2):
        svg.append(f'<path d="M{x1:.2f} {y1:.2f} L{x2:.2f} {y2:.2f}" stroke="{color}" stroke-width="{w}"/>')

    texto(28,35,26,"Azcapotzalco  /  Puerta 7 y vialidad junto a R y W",True)
    texto(29,60,16,"Planta del modelo · orientación del PNG · misma escala en cada comparación · distancias en metros de la maqueta")
    texto(1268,37,16,"copyright @gabrielhuav",False,"#4c6570","end")
    geo = leer(CAMPUS / "georreferencia.json")
    ax = (geo["superiorDerecha"][1]-geo["superiorIzquierda"][1])/geo["ancho"]
    bx = (geo["inferiorIzquierda"][1]-geo["superiorIzquierda"][1])/geo["alto"]
    norte = math.atan2(-ax,bx)
    desarrollo = LineString([nodos[n] for n in ("n31","n48","n49","n50")])
    ramal = LineString([nodos[n] for n in ("n31","n32","n47")])
    def capa(g,color):
        trazos = []
        for p in partes(g.intersection(recorte)):
            if p.geom_type != "Polygon":
                continue
            for anillo in (p.exterior,*p.interiors):
                trazos.append("M"+" ".join("%.2f,%.2f" % pos(a,b) for a,b in anillo.coords)+"Z")
        if trazos:
            svg.append(f'<path d="{"".join(trazos)}" fill="{color}" fill-rule="evenodd"/>')

    def planta(capas):
        capa(recorte,"#e5eee1")
        capa(Polygon(datos["site"]),"#d4e6ce")
        for k,color in [("firme","#405665"), ("pintura","#ffdc72"), ("edificio","#9fafbb"),
                        ("otros","#637268"), ("control","#bb5331"), ("brazo","#bb5331"),
                        ("tronco","#197347"), ("isleta","#ffcd59"), ("banqueta","#ffcd59"),
                        ("poste","#732d2b"), ("reja","#c72a36")]:
            if k in capas:
                capa(capas[k],color)

    recorte = ventana
    for i,(capas,nombre) in enumerate([(antes,"ANTES   /   "+BASE),(ahora,"DESPUÉS   /   PUERTA 7")]):
        dy = 80+i*395
        escala = 3
        def pos(x,y):
            return 50+(x-1125)*escala, dy+42+(y-165)*escala

        svg.append(f'<rect x="25" y="{dy}" width="1250" height="384" rx="12" fill="white"/>')
        texto(49,dy+28,17,nombre,True)
        libre = capas["firme"].difference(obstaculos_de(capas))
        corte = seccion(libre,1345)
        ancho = ("%.3f" % (corte.length*S)).replace(".",",")
        texto(1250,dy+28,18,f"Sección frente a R   {ancho} m",True,"#006651","end")
        planta(capas)
        capa(unary_union([desarrollo,ramal]).buffer(1.1),"#ffffff")
        capa(unary_union([desarrollo,ramal]).buffer(.69),"#007f96")
        for nodo in ("n48","n49","n50","n31","n32","n47"):
            x,y = pos(*nodos[nodo])
            svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="5" fill="#007f96" stroke="white" stroke-width="2"/>')
            tx,ty = {"n48":(-22,-20),"n49":(-12,-20),"n50":(-10,26),
                     "n31":(-22,25),"n32":(10,9),"n47":(11,3)}[nodo]
            svg.append(f'<rect x="{x+tx-3:.2f}" y="{y+ty-14:.2f}" width="32" height="18" fill="#fff" rx="3"/>')
            texto(x+tx,y+ty,14,nodo,True,"#00394e")
        for x,z,txt in [(1140,177,"Estacionamientos"),(1485,187,"Puerta 7 · AZC-439"),(1241,271,"W · Laboratorios"),
                        (1391,271,"R · Gimnasio"),(1298,192,"AZC-378"),(1345,184,"AZC-383")]:
            ancho_txt = 7.4*len(txt)+20
            xx,yy = pos(x,z)
            if x==1140:
                xx = 126
            if x==1485:
                linea(xx,yy+5,*pos(x,216),"#9c472e")
            if x in (1298,1345):
                linea(xx,yy+5,*pos(x,215),"#6e8591",1)
            svg.append(f'<rect x="{xx-ancho_txt/2}" y="{yy-17}" width="{ancho_txt}" height="23" rx="5" fill="white"/>')
            texto(xx,yy,14,txt,True,"#17394b","middle")
        x,y1 = pos(1345,corte.bounds[1])
        _,y2 = pos(1345,corte.bounds[3])
        linea(x,y1,x,y2,"white",2.4)
        for y in (y1,y2):
            linea(x-6,y,x+6,y,"white",2.4)
        texto(x, y2+23,16,ancho+" m",True,"#112e3c","middle")
        if i:
            for x, z, sentido in [(1398,223.2,1),(1398,229,-1),(1211,208,1),(1211,216,-1)]:
                a,b = pos(x,z)
                linea(a-18*sentido,b,a+18*sentido,b,"#fff",2)
                for delta in (-4,4):
                    linea(a+10*sentido,b+delta,a+18*sentido,b,"#fff",2)
        # Señalar solo los conflictos dentro del tramo comprobado.
        comprobar = capas["firme"].intersection(box(1174,190,1470,244)).union(paso)
        for p in partes(capas["tronco"]):
            if p.intersection(comprobar).area*S*S > .0001 or p.intersection(paso).length*S > .0001:
                cx,cy = pos(p.centroid.x,p.centroid.y)
                svg.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="10" fill="none" stroke="#e53950" stroke-width="3"/>')
        # Flecha a norte por las dos componentes longitudinales de la transformación afín.
        x,y = pos(1427,172)
        tx,ty = x+37*math.cos(norte), y+37*math.sin(norte)
        linea(x,y,tx,ty,"#112e3c",3)
        for a in (-.52,.52):
            linea(tx,ty,tx-11*math.cos(norte+a),ty-11*math.sin(norte+a),"#112e3c",3)
        texto(x+15,y+17,16,"N",True)
        x,y = pos(1480,266)
        largo = 10*escala/S
        linea(x,y,x+largo,y,"#112e3c",3)
        for a in [x,x+largo]:
            linea(a,y-5,a,y+5,"#112e3c",2)
        texto(x+largo/2,y-10,14,"10 m",True,"#112e3c","middle")
    for x,color,nombre in [(34,"#405665","Calzada"),(203,"#007f96","Eje peatonal"),(400,"#197347","Tronco"),
                           (545,"#e53950","Interferencia"),(758,"#bb5331","Caseta y pluma"),(1022,"#9fafbb","Edificios")]:
        svg.append(f'<rect x="{x}" y="880" width="18" height="15" rx="3" fill="{color}"/>')
        texto(x+27,894,16,nombre,True)
    texto(32,932,16,"Las flechas ilustran el doble sentido indicado. El tramo medido frente a R termina antes de la caseta. Faltan mediciones en campo.")
    svg.append('<rect x="25" y="952" width="1250" height="374" rx="12" fill="white"/>')
    recorte = box(1460,204,1513,246)
    escala = 7.3
    def punto(x,y,n):
        svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="11" fill="#17394b" stroke="white" stroke-width="1.5"/>')
        texto(x,y+5,14,str(n),True,"white","middle")

    for i,capas in enumerate((antes,ahora)):
        dx = 46 + 405*i
        def pos(x,y):
            return dx+(x-1460)*escala, 1002+(y-204)*escala

        rotulo = "ANTES   /   Vado único en el muro" if not i else "DESPUÉS   /   Dos carriles y postigo"
        texto(dx,985,17,rotulo,True)
        planta(capas)
        for j,tramo in enumerate(vanos(capas)):
            x,y = pos(*tramo.centroid.coords[0])
            linea(*pos(*tramo.coords[0]),*pos(*tramo.coords[-1]),"white",2.8)
            linea(x,1040,x,y-3,"#17394b",1.5)
            if i:
                punto(x,1027,1+j)
            else:
                texto(x,1032,16,("%.2f m"%(tramo.length*S)).replace(".",","),True,"#17394b","middle")
        x,y = pos(1500,243)
        largo = 5*escala/S
        linea(x,y,x+largo,y,"#112e3c",2)
        for a in [x,x+largo]:
            linea(a,y-4,a,y+4,"#112e3c",2)
        texto(x+largo/2,y-9,14,"5 m",True,"#112e3c","middle")
    texto(864,985,17,"PUERTA 7   /   AZC-439",True)
    for j,(tramo,rotulo) in enumerate(zip(vanos(ahora),("Lado de la caseta","Postigo con señal","Lado de la cancha"))):
        y = 1023+37*j
        punto(877,y-5,j+1)
        texto(900,y,17,rotulo,True)
        texto(1248,y,17,("%.2f m"%(tramo.length*S)).replace(".",","),True,"#006651","end")
    linea(865,1119,1248,1119,"#c8d8d4",1)
    texto(865,1146,16,"La línea blanca pasa por los postes centrales.")
    texto(865,1169,16,"Rejas abiertas en rojo e isleta en amarillo.")
    texto(865,1192,16,"El postigo queda fuera de la red peatonal.")
    texto(865,1226,16,"Diámetro de disco hasta el colector",True)
    libres = ("%.3f y %.3f m" % tuple(diametros[False])).replace(".",",")
    bajas = ("%.3f m" % max(diametros[True])).replace(".",",")
    texto(865,1250,16,f"Sin el brazo de la pluma, {libres}.")
    texto(865,1273,16,f"Con el brazo bajado, hasta {bajas}.")
    texto(865,1296,16,"La prueba en planta no simula giros de autos.")
    svg.append("</g></svg>")
    (HERE/"vialidad.svg").write_text("\n".join(svg)+"\n",encoding="utf8")


if __name__ == "__main__":
    from verificar_edificios import verificar_datos
    verificar_datos()
    antes = comprobar(True)
    ahora = comprobar(False)
    ancho_antes,_,_,_ = medir(antes, "Antes")
    ancho, bloqueo, cruce, paralelo = medir(ahora, "Ahora")
    diametros = comprobar_vanos(antes, ahora)
    assert 3.84 < ancho_antes < 3.86 and ancho > 5.30
    assert bloqueo.area*S*S < .0001, "Una pieza rígida entra en la calzada"
    assert paso.intersection(obstaculos_de(antes)).length*S > .5
    peaton = obstaculos_de({k:g for k,g in ahora.items() if k!="banqueta"})
    assert paso.distance(peaton)*S > .89
    assert paralelo.disjoint(peaton)
    assert cruce.intersection(obstaculos_de(ahora)).length*S < .001
    assert cruce.distance(ahora["pintura"])*S > .9
    assert cruce.intersection(ahora["firme"]).length*S > 4.8
    # Dos pasos sobre la guarnición baja. La reserva de vehículos sí
    # cuenta la pieza completa como obstáculo en comprobar-calzada.py.
    for a,b in [("n31","n32"), ("n48","n49")]:
        eje = LineString([nodos[a],nodos[b]])
        assert eje.disjoint(peaton)
        assert abs(eje.intersection(ahora["banqueta"]).length*S - .92) < .001
    libre = ahora["firme"].difference(obstaculos_de(ahora))
    for x in range(1308,1428):
        assert 12*S-.001 < seccion(libre,x).length*S < 13*S+.001, x
    if "--svg" in sys.argv:
        diagrama(antes, ahora, diametros)
