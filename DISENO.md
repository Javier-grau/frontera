# FRONTERA — prototipo RTS isométrico ambientado en la Reconquista (s. X-XIII)

Un solo HTML sin dependencias ni red (Canvas 2D). Se abre con doble clic en Chrome/Safari de un MacBook M4 (retina).
Todo el texto visible: español de España. Dos bandos jugables: `castilla` (Castilla y León) y `andalus` (al-Ándalus).
Tono: riguroso y equilibrado. Ningún bando es "el bueno"; "Reconquista" es un término historiográfico discutido. Nada de épica nacionalista ni caricatura.
NO copiar nada de Age of Empires (nombres propios, gráficos, sonidos, disposición exacta de la interfaz).

## Pilares propios
1. **La frontera es el juego.** 5 villas neutrales con nombre propio entre ambos reinos, río con vados y puentes.
2. **Someter una villa obliga a decidir:** capitulación / parias / saqueo.
   - `capitulada`: conserva población. Renta constante, sube población máxima, cuenta 1 para la hegemonía. Palabra +10.
   - `parias`: autónoma, paga mucho oro, cuenta 0,5. Palabra +3. Si tu Palabra cae por debajo de 30 se rebela. Se puede anexionar pagando.
   - `despoblada` (tras saqueo): botín inmediato, Palabra -20, nadie la posee. Hay que REPOBLARLA con 3 pobladores + recursos.
3. **La Palabra (0-100):** reputación de cumplir lo pactado. Alta: las villas resisten menos. Baja: resisten más y se rebelan.
4. **Algaras:** la caballería ligera roba recursos al atacar edificios económicos.
5. Victoria: hegemonía (>=4 puntos de villa durante 180 s) o tomar el alcázar rival.

## Épocas
1 `frontera` (s. X, tierra de nadie) · 2 `parias` (s. XI, taifas y parias) · 3 `ordenes` (s. XII-XIII, órdenes militares y almohades)

## Identificadores (ranuras comunes; nombre, aspecto y cifras cambian por bando)
Unidades: aldeano, lancero, tirador, ligera, pesada, elite, asedio
- castilla: poblador, peón concejil, ballestero, caballero villano, caballero de mesnada, freire de orden militar, almajaneque/trabuquete
- andalus: labrador andalusí, lancero andalusí, arquero, jinete ligero (lanza JABALINAS a caballo), caballero de taifa, guerrero almohade (a pie o a caballo: lo decide el historiador; por defecto a pie con lanza larga y adarga), almajaneque
Edificios (huella en casillas): alcazar 4x4, casa 2x2, molino 2x2, almacen 2x2, huerta 3x3 (plana, transitable), cuartel 3x3, caballeriza 3x3, taller 3x3, templo 3x3 (iglesia románica / mezquita), torre 1x1, mercado 3x3, villa 4x4
Recursos: alimento, madera, piedra, oro. Nodos del mapa: encina, pino, piedra, oro, olivo (alimento), oveja (alimento, unidad estática)
Técnicas: regadio, herramientas, forja, cotas, fueros, traductores

## Geometría
Casilla isométrica 64x32 px lógicos. Pantalla: sx=(x-y)*32, sy=(x+y)*16. Norte de pantalla = (0,0). Mapa 72x72.
Luz desde arriba-izquierda. Direcciones 0..7 EN PANTALLA: 0=E,1=SE,2=S,3=SO,4=O,5=NO,6=N,7=NE.

## Módulos (scripts clásicos; todos cuelgan de globalThis.RQ; sin import/export)
Cabecera de cada archivo: `(function(){ const RQ = globalThis.RQ = globalThis.RQ || {}; ... })();`
- src/lore.js  -> RQ.LORE   (agente historiador)
- src/art.js   -> RQ.ART    (agente de arte)
- src/data.js, src/sim.js, src/ai.js, src/ui.js, src/index.html, build.py (director)

### Contrato RQ.LORE
```
RQ.LORE = {
 unidades:  { castilla:{<ranura>:{nombre, plural, nota}}, andalus:{...} },   // nota: 1-2 frases, máx 200 caracteres
 edificios: { castilla:{<ranura>:{nombre, nota}}, andalus:{...} },          // sin 'villa'
 tecnicas:  { castilla:{<id>:{nombre, nota}}, andalus:{...} },
 epocas: [ {nombre, fechas, nota:{castilla,andalus}}, x3 ],
 villas: [ {id, nombre, nombreAndalusi, nota} x9 ],     // villas reales de la frontera Duero-Tajo
 decisiones: { capitulacion:{ejemplo}, parias:{ejemplo}, saqueo:{ejemplo} },  // caso histórico real de cada una, máx 220 car.
 sucesos: [ {titulo, texto} x8 ],                       // cápsulas para la pantalla de carga
 fuentes: [ {tema, titulo, url} ]
}
```
### Contrato RQ.ART (todo dibujado por código, cacheado al primer uso)
Cada sprite: `{img:HTMLCanvasElement, w, h, ax, ay}` en px LÓGICOS; el canvas interno va a escala RQ.ART.S=2 (img.width = w*2). (ax,ay)= punto del sprite que se apoya en el suelo.
```
RQ.ART.S = 2
RQ.ART.COLOR = {castilla:{base,claro,oscuro}, andalus:{...}, neutral:{...}}
RQ.ART.tile(tipo, variante)            tipo: hierba, seco, tierra, camino, agua, vado, puente ; variante 0..3. Rombo 64x32 con ~1px de solape, ax=32, ay=16 (centro)
RQ.ART.unidad(bando, ranura, accion, dir, fotograma)  accion: quieto(1) andar(8) atacar(6) trabajar(6, solo aldeano) morir(5). ancla: pies
RQ.ART.edificio(bando, ranura, fase)   fase 0,1 = en obras ; 2 = terminado. ancla: CENTRO de la huella en el suelo
RQ.ART.villa(estilo, estado)           estilo 0..2 ; estado: 'viva' | 'despoblada'. huella 4x4
RQ.ART.nodo(tipo, variante)            tipo: encina,pino,piedra,oro,olivo,oveja ; variante 0..2. ancla: base
RQ.ART.proyectil(tipo)                 flecha, jabalina, piedra ; dibujado apuntando a la derecha, ancla centro
RQ.ART.icono(clase, id, bando)         clase: unidad, edificio, tecnica, recurso, decision, orden ; 44x44 lógicos con fondo.
                                       recurso: alimento madera piedra oro poblacion palabra ; decision: capitulacion parias saqueo ; orden: parar construir reparar
RQ.ART.estandarte(bando)               banderín pequeño (~18x26) para marcar villas; bando null = neutral
```

## Capítulo 2: Sagrajas, 1086
Reglas en src/sagrajas.js, textos en src/sagrajas_textos.js. Un capítulo nuevo necesita: RQ.ESC[id] (mapa, tic, DLG, OBJ, rival, medidores, balance, aviso0), H.CAPS[id] (textos, mapa, noticias, abre, finales, real) y su línea en CAMP.caps.

## Capítulo 3: Cuenca, 1177
Reglas en src/cuenca.js, textos en src/cuenca_textos.js. Novedades reutilizables: nodo "risco" (roca infranqueable), esc.vista (zonas siempre a la vista), esc.noche (velo nocturno), q.ciego en un diálogo (no muestra la respuesta histórica) y figp (figuras por bando).

## Capítulo 4: Alarcos, 1195
Reglas en src/alarcos.js, textos en src/alarcos_textos.js. Novedades reutilizables: unidad "guzz" (arquero a caballo que hace el tornafuye solo, función tornafuye), muralla en obras (edificio con hecho=false y huecos(s) para saber si está cerrada), retirada del rey con recuento de la tropa que lo alcanza (esc.puente), y el rey se recupera junto al castillo.

## Capítulo 5: Las Navas de Tolosa, 1212
Reglas en src/navas.js, textos en src/navas_textos.js. Novedades reutilizables: sierra de riscos con un paso que se abre durante la partida (función abre), edificio con dibujo propio aunque sea muralla (e.fig, por ejemplo "estacas"), tropas que se van del mapa sin contar como bajas (función marcha), límite por víveres y decisiones encadenadas (Calatrava, ultramontanos, andalusíes). Con este capítulo la campaña está completa.

## Entrega de pulido
- **Mapa**: `D.N0=84` (antes 72). `ensancha()` rellena las casillas nuevas; `guardar.js` deduce N al abrir partidas antiguas de 72.
- **Tácticas** (`sim.js`): `orden` acepta `patrulla`, `seguir`, `proteger` y el campo `f` (`linea`, `cuna`, `abierta`). `actitud(p,ids,a)` fija `u.act`: sin valor = ofensiva, `def`, `pos`, `no`.
- **`mision.js`** (`RQ.MISION`): objetivos, derrota y consejo por capítulo y bando. La pantalla es obligatoria; las pruebas la saltan con `globalThis.SIN_MISION=1`.
- **Decisiones**: `ensaya()` prueba cada opción en una copia de la partida y muestra sus efectos en fichas. Los efectos diferidos están escritos a mano en `RQ.EFECTOS` (`mision.js`): hay que actualizarlos si cambian las reglas.
- **Sonido**: `arte/sonidos.py` monta `src/recursos/muestras.json` con grabaciones CC0. Si no se pueden descifrar, se usa la síntesis.
- **Fácil, al-Qádir**: nivel propio `facil_cerco`.
- **Figuras propuestas**: `arte/figuras/modelo.py` (Blender). No están en el juego hasta que se elija estilo.

## Figuras 3D (estilo realista, elegido por el autor)
- `arte/figuras/figuras.py` modela, posa y dibuja 19 figuras con Blender: `python3 figuras.py /tmp/fr todas` (3.040 imágenes, unos 25 min con 2 núcleos) y `python3 figuras.py /tmp/ret todas retrato`.
- `arte/figuras/empaqueta.py /tmp/fr /tmp/ret` crea `src/recursos/figuras.json` (una lámina WebP y un retrato por tropa). `build.py` lo mete como `RQ.FIGURAS`.
- `art.js`: `RQ.ART.lista` (retratos, al arrancar) y `abreLaminas()` (al cargar la primera partida). Si una lámina no se abre, esa tropa usa el dibujo antiguo.
- Tropa nueva: añádela a `FIG` en `figuras.py`, dibújala y vuelve a empaquetar. `rey` solo lo usan los reyes cristianos (`FU` en `ui.js`).
- `pruebas/figuras.py` hace capturas de comprobación.

## Segunda campaña: Jaume I. Capítulo 1, Mallorca 1229
- Mapa entero desde el principio (`entero:true`): isla abreviada, Santa Ponça y Sa Porrassa al suroeste, sierra de Portopí con dos pasos, Madina Mayurqa junto a la bahía, Pollença/Inca/Sineu como villas.
- Naves reales: navegan solo por agua, llevan `bodega` y desembarcan al varar. No combaten ni cuentan como población.
- Fases: desembarco → Portopí → real al norte → cerco (1150 s). Medidores: tesón de los sitiadores, víveres y ánimo de la ciudad, concordia de la isla (solo con el valí).
- La mecánica propia: la vida de los Montcada decide si los barones dejan pactar.
- Supuestos de juego (sin respaldo en fuentes): cifras de tropas, precio del tesón por cada Montcada, tiempos de la mina, posición exacta de la fuente y de las villas, elección de playa por parte del jugador, salida de Ibn Sayri con quince hombres.
- Descartado: almogávares (no se ha podido confirmar su presencia en Mallorca).

## Jaume I, capítulo 2: Burriana, 1233
Reglas en src/borriana.js, textos en src/borriana_textos.js. Reutilizable: obra propia de un capítulo (`obras` en el ESC; aquí `zarzo`), terreno que cambia en partida (suceso `terreno`, que repinta el trozo), cobertura contra flechas (`cubre`), torre móvil `bastida` (necesita seis hombres: `tiran`), naves que van y vienen solas (`galeras`).
- Supuestos de juego: cifras, tiempos, recuas desde Onda, Nules y Borriol, carta a Valencia, ejército de socorro si se concede el mes, que los zarzos cieguen el foso, límite de 18 soldados para la salida honrosa.
- Sin nombre en las fuentes: el alcaide de Burriana.
- `node pruebas/textos.js <capítulo>` comprueba que reglas, textos, fuentes y enciclopedia casan.
- Cada rival necesita un nombre de clase único en todo el juego: las partidas guardadas lo usan para reconstruirlo.

## Jaume I, capítulo 3: El Puig, 1237
Reglas en src/puig.js, textos en src/puig_textos.js. Preparativos (5 min) y batalla (7 min como mucho). Lo propio: el engaño (`golpe`, `fuerza`, `metidos`), que vale más cuanto más metido esté el enemigo y pierde casi la mitad si lo descubren; mulas disfrazadas (unidad `acemila`).
- Supuestos de juego: número de tropas, posición de los cerros, exploradores de Zayyán, retaguardia que se puede adelantar, fuerza del engaño.
- Discrepancias que el juego enseña: fecha, cifras, el engaño solo está en Desclot, san Jorge es posterior.

## Jaume I, capítulo 4: Valencia, 1238
Reglas en src/valencia.js, textos en src/valencia_textos.js. Mapa de 120 casillas de lado (`ESC.N`; los demás, 84). `ui.js` guarda como mucho 64 trozos de terreno ya pintados para no llenar la memoria. En Node hay que poner `RQ.DATA.N` a mano.
- Fases: del Grau a Russafa → cerco → flota de Túnez (10:40) → negociación por condiciones (`cond`, `pedido`, `minimo`, `fuerza`) → salida de los vecinos hasta Cullera (`civ`, saqueadores `saq`, tregua de villas).
- Sin 8 soldados cerca de la ciudad no hay cerco (`cerco`): los víveres vuelven a subir.
- Supuestos de juego: cifras, tiempos, almacén del Grau, racionamiento, embajada a Castilla, contramina, posición de casas y alquerías, escolta de Zayyán.
- Discrepancias que el juego enseña: 50.000 o 20.000 personas, quién negoció, 28 de septiembre o 9 de octubre.
- Piezas nuevas: galera de Túnez (`nave_a`) y edificio decorativo `bano`.

## Jaume I, capítulo 5: Biar, 1244-1245
Reglas en src/biar.js, textos en src/biar_textos.js. Mapa de 96 casillas. Cierra la campaña.
- Fases: acercarse a la villa → campamento → tres cerros (`cerros`, `CERROS`) y toma de agua → invierno → cartas.
- Invierno: `esc.nieve` (0 a 1) blanquea suelo, árboles, peñas y edificios (`nevar` y `trozo` en ui.js, dos trozos por fotograma como mucho); `esc.nevando` hace caer copos. Sirve para cualquier capítulo.
- Abrigo: cada cabaña (`casa` con figura `cabana`) cubre a 5 personas y el real a 10; se quema leña desde T_FRIO.
- Con Musa, Jaume firma cartas si se cumplen 3 de 4 `razones`.
- Supuestos de juego: nieve y leña, ayuda de al-Azraq, carta al infante, recuas de Banyeres, primera cláusula, posición de los cerros.
- Discrepancias que el juego enseña: qué infante firmó con al-Azraq, qué pasó con los dos ancianos, qué fue de Musa.

## Ritmo, carga y enciclopedia
- Ritmo: el ajuste general se quitó (`RQ.lento` queda en 1). En su lugar, Biar prueba dos relojes: `s.t` mueve muñecos y economía; `esc.cal` mueve la historia (`RIT` por segundo, parado hasta acampar). Las decisiones salen por hechos o por fecha, con `PAUSA` segundos entre ellas; las que llevan `ya:1` no esperan. Si convence, se lleva a los demás capítulos.
- Carga: cada capítulo tiene sus frases en `H.CAPS[id].carga`.
- Enciclopedia: cada entrada lleva `cap`; `H.TRANS` lista las que se descubren en un capítulo pero valen para varias épocas. El título o la primera frase deben decir de qué ciudad y año se habla.
- Prueba: pruebas/ritmo.py.

## Rediseño de decisiones (`v2:1`)

Lo usan los diez capítulos. Las piezas comunes están en `src/v2.js` (`RQ.V2`): gestos, fama, hechos, agenda de decisiones, parlamento por pasos, reloj de la historia (`cal(s)`), cartel de final, epílogo y resumen. Cada capítulo aporta `barras`, `lugar`, `causas`, `DLG`, `OBJ` y su `historia(s)`, que corre una vez por unidad de `cal`; lo que va en tiempo real (huida fingida, noche, `dormido`, golpes) usa `s.t`.

- **Final**: `V2.toma` (asedios) o `V2.derrota` (batallas) acaban la guerra en el acto: cartel, unos segundos para verlo y decisiones de epílogo (`fin:1`) fuera del mapa. `remata(s)` elige el final.
- **Un objetivo principal** (`p:1`); los demás solo ayudan.
- **Franja superior** única (`hud2` en `ui.js`): recursos, barras con lugar y fecha, reloj y Menú. Los nombres de las villas solo salen en el minimapa.
- **Textos** (`<cap>_textos.js`, bloque «diseño nuevo»): `V2.cose` añade consejeros, riesgo y desenlace; `S.carteles`, `S.despues`, `S.hechos`, `S.huella`.
- **Pruebas**: `node pruebas/textos.js <cap>`, `node pruebas/<cap>.js yo nivel modo n`, `node pruebas/guardado_esc.js` y `python3 pruebas/capitulos.py` (recorre todo por la interfaz).

- **Objetivo del juego**: vivir episodios reales desde los dos bandos y entender por qué la gente decidió lo que decidió. Si chocan historia y equilibrio, gana la historia.
- **Dos barras fijas** (`medidores` devuelve dos): los tuyos y ellos. Pan, agua, abrigo y leña son causas (`causas(s,p)`), que se leen al pasar el ratón o hacer clic. Avisos `av1_*` y `av2_*` antes de que sea tarde.
- **Gesto** (`gesto(s,k)`): k>0 implacable, k<0 conciliador. Mueve las dos barras en el mismo sentido. Excepciones: a una villa perdida la dureza la hunde; a unos vecinos con hambre les alivia hablar; a una hueste agotada la dureza la rompe.
- **Fama** (`esc.fama`, 0 conciliador, 100 implacable): se enseña solo cuando cambia y en el resumen. Su único efecto es cuándo y en qué estado os habláis (`cuando`, `umbral`, `tope`, `pide`).
- **Hechos** (`esc.hechos`): banderas concretas que otros personajes citan y que salen en el resumen. Cumplir o romper una promesa va aquí, no en la fama.
- **Pantalla de decisión** (`dialogo2`, `elige2`): antes, situación, consejeros (`cons`) y lo seguro, con las opciones barajadas; después, qué ha pasado (cuarto elemento de cada opción), qué cambia y qué se sabe. `oculta:1` quita las fichas cuando delatarían la respuesta.
- **Reloj de la historia**: PAUSA de 170 s entre decisiones; las segundas partes, unos 2 minutos después (`esp`); `hasta` retira las que ya no tienen sentido.
- **Entrega por pasos**: contacto, tregua (`esc.tregua`, nadie ataca), mercado, condiciones, entrega y epílogo espaciado.
- `paz:1` en una unidad: nadie la ataca.


## Repaso del 28 de diciembre

- `V.asalta`: en Sagrajas y Alarcos, como andalusí, atacar el campamento rival antes de la fecha hace empezar la batalla.
- `V.alcastillo`: como cristiano, en los asedios, las dos primeras veces que el castillo baja de la mitad durante los primeros minutos, la villa sube a defenderlo (evita victorias de ocho minutos).
- Navas: la carta de al-Nasir cita también la tesis de M. Alvira.

## Fernando III, mapas y menú (28 de diciembre)

- **Campaña** (`H.CAMP3`, en `baeza_textos.js`): Baeza 1226, Córdoba 1236, Jaén 1245-46 y Sevilla 1247-48. Reglas en `<cap>.js`, textos en `<cap>_textos.js`, piezas comunes en `src/fer.js` (`RQ.FER`): construcción de mapas, rival `IAFer` (modos `plaza` y `cerco`), recuas, `F.monta`, `F.escena`.
- **Sevilla**: combate de barcos (`mar`), puente de barcas que se rompe con naves reforzadas (`rompe`, `ref`), mapa de 104 casillas.
- **Mapas** (`src/mapas.js`): costa y ríos de Natural Earth (dominio público); los límites entre reinos están trazados a mano por año y son aproximados. Para un capítulo nuevo: `mapa:{a:año,sitios:[…]}`.
- **Reyes del menú**: cuadros generados por el usuario con IA (`arte/reyes/N.jpg`); `arte/reyes_menu.py` los recorta. Las caras son imaginadas.
- **Pruebas**: `node pruebas/fer.js cap yo nivel modo n`.

## Partida libre (entrega 1: la base)

- **Qué es**: un modo tipo AoE II, aparte de la campaña. Dos reinos (Castilla y León, Almohades), dos mapas aleatorios (Meseta, Río) y dos modos (Conquista, Regicidio), en 1 contra 1. «Frontera» conserva las reglas de la antigua escaramuza.
- **Archivos**: `libre_datos.js` (unidades, edificios, 61 mejoras, épocas, reinos), `libre.js` (`RQ.Libre extends RQ.Sim`: guarnición, monjes, reliquias, maravilla, mapas), `libre_ia.js` (`IALibre`), `libre_textos.js` (enciclopedia).
- **Estadísticas por jugador**: `s.uni(p,tropa)` y `s.edi(p,edificio)` devuelven los valores con sus mejoras; `renueva` los aplica a lo que ya existe. La campaña usa los mismos métodos con los valores de siempre.
- **Pruebas**: `libre.js mapa modo nivel0 nivel1 n` (máquina contra máquina), `duelo_libre.js época`, `libre_mapa.js`, `guardado_libre.js`, `libre_ui.py`.

## Partida libre (entrega 2: ocho reinos, cuatro jugadores, seis paisajes)

- **Jugadores**: de 2 a 4, todos contra todos. El jugador humano es siempre el 0. `s.cae(p,motivo)` saca a un reino; la partida acaba cuando cae el humano o queda uno. Límite de población `X.TOPE`: 150, 125 y 100 según haya 2, 3 o 4.
- **Color**: `A.PJ` (rojo, verde, azul, amarillo) por jugador, no por bando; `tinta2` tiñe las telas de figuras y edificios.
- **Tamaño**: `X.TAM` 96, 116, 136 y 152 casillas; por defecto `X.TAMJ` según jugadores. Con 3 jugadores no hay pequeño, con 4 no hay mediano, y la Península pide grande.
- **Mapas**: `generar()` repite un gajo por rotación, así que todos los reinos reciben lo mismo. `geografia()` (Península) usa la costa y los ríos de `mapas.js` y coloca cada reino en `civ.geo`: no es simétrico.
- **Reinos** (`X.CIV`): ventajas como datos (`fx`, `edfx`, `eco`, `barato`, `precio`, `mejora`, `epoca`, `tope`, `regalo`, `pob`, `sin`). Cada uno tiene una tropa propia y dos mejoras. El freire de Avís y el mercenario reaprovechan figuras (`X.FIG`).
- **Rival**: `IALibre.riv()` elige a quién atacar; `IAVarias` agrupa varias máquinas y se guarda en `o.ias`.
- **Pruebas**: `CIV=a,b,c,d node pruebas/libre.js mapa modo n0 n1 partidas`; `libre_ui.py mapa modo reino jugadores`.
- **Pendiente**: alianzas, barcos, pesca y caravanas; retratos de Portugal, Navarra y Almorávides.

## Fluidez, maravillas y estilo de cada reino (29 de diciembre)

- **Suelo**: `suelo(z)` pinta lo visible más 192 px de margen en un lienzo aparte (`SU`) y solo lo rehace al salir del margen o cambiar el zoom.
- **Niebla**: `pintaNiebla` se rehace como mucho 20 veces por segundo y solo si algo cambia. `n4` es la versión ya suavizada.
- **Figuras**: `unidadFig` trabaja en un lienzo a su medida y guarda el resultado en hojas de 1024 px (`HOJA`). Un sprite con `sw` es un recorte de una hoja: usar `spr`, nunca `drawImage(s.img)` a secas.
- **Reino en el dibujo**: `A.reino(civ)` aplica `TONO` (muro, cal, teja) y el escudo `BLASON`; en ui.js, `conE(p,bando,f)`.
- **Maravillas**: `E.<bando>.m_<reino>` en art.js; nombres en `X.MARA`; fichas en `libre_textos.js` (`H.MARAE`).
- **Medida** (Chromium sin gráfica, 3 reinos, mapa grande): de unos 200 a unos 65 ms por fotograma. Safari, sin medir.
- **Pendiente**: puertos y barcos (pesca, transporte, galera, nave gruesa), mapa Archipiélago.

## El mar (29 de diciembre)

- **Archivo**: `libre_mar.js` (`LibreMar extends Libre`): datos, reglas y textos de puerto y barcos. Los barcos usan las órdenes de la tropa; durante su paso, `_mar` hace que `bloq` acepte solo agua.
- **Masas**: `comp(x,y)` numera cada mar y cada isla; `costa(mar,x,y,tierra)` da el agua más cercana que toca esa tierra.
- **Embarcar**: `{t:'embarcar',id}` para la gente y `{t:'cita'}` para el barco. **Desembarcar**: `{t:'desembarcar',x,y}` o mover a tierra con carga. La carga va en `u.guar`, igual que una guarnición; `bulto` da el sitio que ocupa cada uno.
- **Pesca**: nodo `pez`, recurso `pesca`, que `entrega` suma como alimento.
- **Mapas**: `archipielago` nuevo; `isla` con mar navegable. Bancos de peces en cualquier mapa con agua suficiente.
- **Rival** (`libre_ia.js`): `marina` (puerto, pesca, escuadra), `invade` (fases: embarcar, navegar, bajar) y `campanya` una vez en tierra.
- **Mallorca**: `{t:'subir',id}` en `sim.js`. La tropa vuelve a la `bodega` con su vida y su nombre, y los jefes conservan su clave.
- **Pruebas**: `mar.js`, `reembarque.js`, `libre_ui.py archipielago conquista aragon 2`.
- **Pendiente**: alianzas, caravanas, comercio por mar. Máquina contra máquina, parte de las partidas en islas no acaban en 90 minutos.

## Alianzas (29 de diciembre)

- **Datos**: `libre.eq` = bando de cada jugador (`[0,0,1,1]`); `null` es todos contra todos. `X.BANDOS` da las opciones del menú.
- **Quién es enemigo**: siempre `sim.amigo(a,b)`. En campaña equivale a `a===b`; en la partida libre lo amplía `libre_alianza.js`. No comparar `u.p!==p` para decidir ataques.
- **Compartido**: visión, puertas, cura de monjes, reliquias (suman para el bando) y victoria. No se comparten guarniciones ni barcos.
- **Fin**: pierde la persona si cae su reino, aunque el aliado siga; gana cuando solo queda su bando.
- **Peticiones**: `pide(p,aliado,{q})` deja `jug.ped`; la máquina contesta en `trato` y actúa en `llamada`/`socorre`/`guardaMar`. `jug.atq` avisa a los aliados de contra quién se marcha.
- **Tributo**: exige mercado; de 100 llegan 80.
- **Islas**: `plazas` reserva población para la flota (antes la máquina se llenaba y no hacía barcos) y `recoge` va a buscar a la hueste que se queda en una isla ya vencida.
- **Pruebas**: `alianzas.js`, `alianzas_ui.py [mapa]`, `EQ=0,0,1,1 CIV=... node pruebas/libre.js`.
- **Pendiente**: barcos y guarniciones compartidos, bandos en la península según la historia, comercio.

## Partida en red (29 de diciembre)

- **Modelo**: cada ordenador calcula la partida entera; el servidor (`servidor/sala.js`, un Durable Object por sala) junta las órdenes en turnos de 200 ms (4 pasos) y las reparte. No simula nada.
- **Exactitud**: toda la simulación usa `RQ.MATE` (`mates.js`), porque seno, `hypot`, `atan2` o `**` dan decimales distintos en Safari y Chrome. En archivos de simulación nada de `Math.random`, `**`, ni comparadores de `sort` con azar. Probado con bun, que usa el motor de Safari.
- **Órdenes**: `red.js` sustituye en la partida los métodos de `OR`. Fuera de un paso, mandan; dentro, se cumplen. **La interfaz no debe tocar la partida a mano**: si hace falta algo nuevo, se añade un método y su entrada en `OR`.
- **Desvíos**: cada 25 turnos se manda una huella de la partida y el servidor las compara. `red_bot.js` con `CINTA=archivo` graba las órdenes y `red_cinta.js` las repite en cualquier motor.
- **Cortes**: el servidor guarda el diario de órdenes; quien vuelve lo repite entero. Tras 60 s ausente, `_ia` pone a la máquina.
- **Pendiente**: chat, elegir color, guardar partidas en red, tamaño del mapa y villas en la sala.

## Menú principal (29 de diciembre)

- **Tres pestañas**: Campañas, Partida libre y En línea (`modoMenu`). La sala de espera se abre encima, para que nadie empiece otra partida mientras aguarda.
- **Pie** (`pieMenu`): una sola acción dorada por pestaña; la dificultad, único control con caja; las consultas, como texto a la derecha. En «En línea» no sale la dificultad: se elige en la sala.
- **Lema**: fechas de las campañas que hay (Toledo 1085, Sevilla 1248). Si se añade Granada, hay que cambiarlo.
- **Título**: imagen `titulo.webp` (y `emblema.webp`, `icono.png`), preparados con `arte/titulo.py` a partir de las ilustraciones de Javier.
- **Prueba**: `menu_ui.py`.

## Quién es quién (30 de diciembre)

- **Leyenda** `#reinos`, encima del minimapa: color, nombre y relación (tú, aliado, rival). Un clic lleva a su alcázar si ya se ha visto.
- **En el mapa**: rótulo en cada alcázar ajeno (se oculta con N) y nombre al pasar el ratón por tropa o edificios (`quienHay`).
- **Regla**: en la partida libre el color es siempre `colP(p)`, nunca el del bando cultural, y el nombre corto es `REIN(p)`.
- **Ayuda**: `textoAyuda()` enseña solo el modo en que se está; desde el menú, los dos.

## Crónica de la partida libre (30 de diciembre)

- **Registro** (`libre_cronica.js`, `libre.cron`): solo hechos y solo desde la simulación, así que en línea todos guardan lo mismo y se conserva al guardar. `h` son los hechos, `ac` los combates abiertos. Un combate se cierra tras 28 s sin bajas; queda dueño del campo el bando con al menos 3 soldados y vez y media los del otro. Sirve también para objetivos y diplomacia.
- **Cronista** (`libre_cronica_textos.js`, `RQ.CRONICA.narra(s,yo)`): prosa con plantillas, sin conexión. Cuatro voces (`VOZ`): clérigo (Castilla, Portugal, Navarra), Jaume I en català antic con traducción (Aragón, `libre_cronica_catala.js`, frases en pares), rey de taifas en primera persona y secretario de corte (almorávides, almohades, Granada). `node pruebas/cronica_voces.js [reino]` recorre todas las frases. Regla: toda frase con contenido sale de un hecho anotado; lo demás son fórmulas. Cinco minutos cuentan como un año. Elige hasta 24 hechos por peso (4 por año).
- **Libro** (`libre_cronica_libro.js`, `RQ.LIBRO.abre`): portada, mapa y miniaturas pintadas en canvas con los datos de la partida. «Guardar» descarga una página con todo dentro.
- **Pruebas**: `node pruebas/cronica_libre.js` (registro) y `python3 pruebas/cronica_ui.py partida.json carpeta` (libro).
- **Pendiente**: narración con IA encima de esta, con esta como respaldo.

## Gráficos nuevos: todo dibujado en Blender (30 de diciembre)
- `arte/edificios/`: `edificios.py` (herramientas, materiales, luz única), `andalus.py`, `castellano.py` y `piezas/*.py` (maravillas, villas, campaña, yacimientos). `python3 edificios.py salida pieza[,pieza_0,pieza_1] 48` deja objeto, sombra y anclas. Nombres: los cristianos llevan `cas-`; `_0` replanteo, `_1` obra; `muro0..15` según vecinos.
- `suelos.py` y `agua.py` hacen las texturas sin costura de `suelo/`; `emblemas.py`, las telas y los escudos. `empaqueta.py` lo junta en `src/recursos/dibujos.json` (`RQ.DIBUJOS`), que se publica en un segundo archivo de recursos por el límite de 25 MiB.
- `art.js`: `dib(nombre, bando)` recorta la lámina, le pone la bandera (solo a `PRAL`: alcázar, castillo, campamentos y maravillas que son fortaleza) y el tono del reino (`BANO`). Si falta un dibujo, vuelve el antiguo hecho por código.
- `ui.js`: las sombras de edificios y árboles se posan juntas en el suelo guardado (`sombras`, `haySom`): se rehacen solo cuando cambia algo.
- **Banderas**: sin color de jugador. Documentadas: Castilla y León, Castilla, Aragón, Portugal, Navarra y la verde con orla blanca de las taifas. Lisas: almorávides (negra), almohades (blanca), Granada (roja). En campaña, `TELA_CAP` dice la de cada capítulo. El emblema completo sale en la portada de cada reino y en la entrada «Banderas y escudos».
- Las tropas son las de antes: solo se igualan el tono y la dirección de la sombra al pintarlas.

## Mapas con nombre propio (31 de diciembre)
- **Archivo**: `src/libre_tierras.js`. Cada tierra es un método de `RQ.Libre` que devuelve `{bases, villas, riscos, bosques, recursos, rotulos, pasillos, pisa, ter, cose}`; `generar()` pone lo demás (`pen` = cualquier mapa de este tipo). Sin simetría: se cuida que cada reino tenga recursos cerca, no que el terreno sea igual.
- **Ríos** (`rios`): agua honda de unas 3 casillas; solo se cruzan por vados y puentes. `cose` abre un vado si queda un trozo de tierra encerrado. En ellos no hay puertos (`marMin`).
- **Caminos** (`caminosTierra`): buscan de verdad la ruta entre reinos, villas y puertos de sierra, y despejan el paso.
- **Tamaño por mapa**: `X.MAPAS[m].tam` manda sobre `X.TAM`. Península 200 (2 jugadores) o 240; Despeñaperros 116/136/152 y 200 en enorme.
- **Villas nuevas**: en `LORE.villas` con `solo:1`; no salen en Frontera ni en los mapas al azar.
- **Rótulos**: `sim.libre.rot`, se guardan con la partida.
- **Rutas**: `ruta()` consulta las casillas directamente. La máquina abandona las obras a las que nadie llega (`sinPaso`): eran la causa de los tirones.
- **Cuidado**: la crónica llamó `baja` a un método que ya usaban los barcos y nadie podía desembarcar. Ahora es `anotaBaja`. Tras tocar métodos de `Libre`, pasar `pruebas/mar.js`.

### Segunda tanda de mapas y puentes (31 de diciembre)
- **La Raya del Duero** (`duero`) y **Huerta de Valencia** (`huerta`): comparten `marco()` (coordenadas u,v; reparto de sitios; ríos con meandros). `X.TIERRAS` dice qué método dibuja cada mapa. Un mapa nuevo = un método, una entrada en `X.TIERRAS` y otra en `X.MAPAS`.
- **Puentes**: `arte/edificios/piezas/puente.py`, módulos de un arco en cuatro orientaciones. `puentes()` en `ui.js` convierte cada mancha de casillas PUENTE en un puente recto; es solo dibujo. Valen también para la campaña, salvo el foso de Burriana y el puente de barcas de Sevilla.
- **«Enorme»** pasa de 152 a 200 en todos los mapas; Península, 240.
- **Rutas largas**: en partida libre, como mucho siete por paso; las demás esperan un instante. Quita los tirones al mover un ejército.
- **Pesqueros**: descargan a 2,4 casillas del puerto; antes podían quedarse atascados delante.

## Ajuste de «Fácil» en la partida libre (31 de diciembre)

- Solo `NV.facil` de `libre_ia.js`: recolecta algo menos, tiene menos pobladores, investiga menos y ataca unos tres minutos más tarde con la mitad de tropa. El aliado usa el mismo nivel. Reliquias y maravilla siguen contando.
- Medido con `pruebas/facil.js`: un jugador simulado con la economía de una partida real de principiante (unos 13.700 recursos a los 32 minutos).

## Opiniones, contador y aviso en móvil (2 de enero)

- `servidor/buzon.js`: un Durable Object con las opiniones y un registro anónimo de partidas (capítulo o mapa, reino, dificultad, duración, resultado). Sin IP, cookies ni identificador de jugador. `/panel` lo enseña con la clave `CLAVE_PANEL`, que se pone como secreto en Cloudflare; sin ella, está cerrado.
- `src/buzon.js`: la parte del juego. Solo en la web; no cuenta si el navegador pide no ser rastreado ni en el navegador que ha abierto el panel.
- En el móvil se avisa antes de descargar las imágenes. El icono va como archivo porque Safari no acepta el incrustado.
- Si dos reinos son el mismo, se distinguen por su sitio: del norte, del sur, de levante o de poniente (`Libre.ponLados`).
- Prueba: `pruebas/buzon_ui.py`.

## Repaso de los 14 capítulos (2 de enero)

- Simulados los 14 por los dos bandos y en las tres dificultades, con decisiones históricas y al azar: ningún bloqueo.
- **No se gana sin jugar** (`V2.ocio`): tras dos minutos sin dar ninguna orden, los tuyos pierden ánimo y el rival se crece. Se avisa en pantalla y en la barra. Vale en Fernando III, Toledo, Cuenca, Burriana y Valencia, donde el pacto llegaba solo.
- **Cuenca desde dentro**: el cerco de Normal y Difícil era casi imposible; el rival recauda menos y lleva menos tropa.
