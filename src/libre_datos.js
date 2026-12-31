(function(){const Math=globalThis.RQ.MATE;
/* PARTIDA LIBRE: unidades, edificios, mejoras, épocas y civilizaciones. No toca las reglas de la campaña. */
const RQ=globalThis.RQ,D=RQ.DATA,L=RQ.LORE;
const c=(alimento=0,madera=0,piedra=0,oro=0)=>({alimento,madera,piedra,oro});
const X=RQ.LIBRE={TOPE:{2:150,3:125,4:100},TAM:{pequeno:96,mediano:116,grande:136,enorme:200},TAMJ:{2:96,3:116,4:136},VENTAJA:{maravilla:360,reliquias:480}};
X.INICIO={normal:c(250,250,150,100),abundante:c(700,700,400,400)};
X.EPOCAS=[L.epocas[0],L.epocas[1],L.epocas[2],{nombre:'Estrecho',fechas:'Siglos XIII-XIV',nota:{
 castilla:'Castilla y los benimerines se disputan los puertos del Estrecho. En los asedios se empieza a oír la pólvora.',
 andalus:'El poder se decide a los dos lados del mar. Quien tiene los puertos tiene los refuerzos.'}}];
X.EPOCA={2:{coste:c(450),t:60},3:{coste:c(800,0,0,250),t:80},4:{coste:c(1000,0,0,700),t:100}};
/* para pasar de época hacen falta dos edificios distintos de la actual (o un castillo) */
X.PIDE={1:['cuartel','molino','almacen'],2:['galeria','caballeriza','herreria','mercado'],3:['templo','taller','estudio','castillo']};
/* ================= Unidades ================= */
X.UNI={
 aldeano:{clase:'civil',hp:34,atk:3,tipo:'cuerpo',cad:1.5,alc:0,vel:1.25,vis:5,ac:0,ap:0,carga:10,coste:c(50),t:14,ep:1,en:'alcazar'},
 lancero:{clase:'infanteria',hp:52,atk:4,tipo:'cuerpo',cad:1.7,alc:.25,vel:1.2,vis:6,ac:0,ap:1,bono:{caballeria:14},coste:c(35,25),t:13,ep:1,en:'cuartel',castilla:{hp:58}},
 peon:{clase:'infanteria',hp:56,atk:6,tipo:'cuerpo',cad:1.5,alc:.1,vel:1.15,vis:6,ac:1,ap:1,bono:{},edi:1.25,coste:c(55,0,0,20),t:13,ep:1,en:'cuartel',castilla:{hp:62}},
 tirador:{clase:'tirador',hp:36,atk:6,tipo:'perfora',cad:1.9,alc:5,vel:1.2,vis:7,ac:0,ap:0,bono:{infanteria:1},coste:c(0,30,0,40),t:16,ep:2,en:'galeria',
  castilla:{hp:42,atk:12,cad:2.6,alc:5.3},andalus:{atk:6,cad:1.75}},
 ligera:{clase:'caballeria',hp:68,atk:6,tipo:'cuerpo',cad:1.6,alc:0,vel:2.05,vis:9,ac:0,ap:2,bono:{tirador:4,monje:12,asedio:8,civil:2},coste:c(80),t:15,ep:2,en:'caballeriza',algara:true,castilla:{hp:76},
  andalus:{hp:58,atk:6,tipo:'perfora',cad:1.8,alc:3.2,vel:2.1,proy:'jabalina',ap:2,bono:{tirador:5,monje:10,asedio:6}}},
 pesada:{clase:'caballeria',hp:135,atk:12,tipo:'cuerpo',cad:1.75,alc:0,vel:1.75,vis:7,ac:2,ap:2,coste:c(60,0,0,75),t:20,ep:3,en:'caballeriza',castilla:{hp:152},andalus:{vel:1.85}},
 guzz:{clase:'caballeria',hp:56,atk:6,tipo:'perfora',cad:1.8,alc:4.4,vel:2.05,vis:8,ac:0,ap:1,bono:{infanteria:1},coste:c(0,40,0,65),t:19,ep:3,en:'galeria',solo:'almohades'},
 elite:{clase:'caballeria',hp:152,atk:14,tipo:'cuerpo',cad:1.6,alc:0,vel:1.75,vis:7,ac:4,ap:3,bono:{infanteria:2},coste:c(65,0,0,75),t:18,ep:3,en:'castillo',solo:'castilla'},
 guardia:{clase:'infanteria',hp:96,atk:12,tipo:'cuerpo',cad:1.45,alc:.15,vel:1.3,vis:7,ac:2,ap:3,bono:{caballeria:5},edi:1.3,coste:c(65,0,0,55),t:16,ep:3,en:'castillo',solo:'almohades'},
 almogavar:{clase:'infanteria',hp:86,atk:12,tipo:'cuerpo',cad:1.35,alc:.7,vel:1.5,vis:8,ac:0,ap:2,bono:{caballeria:7},coste:c(60,15,0,35),t:13,ep:3,en:'castillo',solo:'aragon'},
 avis:{clase:'caballeria',hp:138,atk:12,tipo:'cuerpo',cad:1.6,alc:0,vel:1.8,vis:7,ac:3,ap:5,bono:{tirador:4},coste:c(65,0,0,70),t:18,ep:3,en:'castillo',solo:'portugal'},
 azcona:{clase:'infanteria',hp:66,atk:9,tipo:'perfora',cad:1.7,alc:3.4,vel:1.35,vis:8,ac:1,ap:3,bono:{caballeria:6},proy:'jabalina',coste:c(45,30,0,25),t:13,ep:3,en:'castillo',solo:'navarra'},
 mercenario:{clase:'caballeria',hp:134,atk:13,tipo:'cuerpo',cad:1.6,alc:0,vel:1.75,vis:7,ac:3,ap:2,bono:{infanteria:1},coste:c(0,0,0,125),t:11,ep:3,en:'castillo',solo:'taifas'},
 velado:{clase:'infanteria',hp:92,atk:10,tipo:'cuerpo',cad:1.5,alc:.6,vel:1.25,vis:7,ac:2,ap:2,bono:{caballeria:12},coste:c(60,20,0,35),t:14,ep:3,en:'castillo',solo:'almoravides'},
 camello:{clase:'caballeria',hp:112,atk:8,tipo:'cuerpo',cad:1.6,alc:.3,vel:1.8,vis:7,ac:0,ap:1,bono:{caballeria:11},coste:c(60,0,0,55),t:18,ep:3,en:'caballeriza',solo:'almoravides'},
 jineta:{clase:'caballeria',hp:92,atk:9,tipo:'cuerpo',cad:1.35,alc:.5,vel:2.25,vis:9,ac:1,ap:3,bono:{tirador:7,asedio:10,monje:10},coste:c(60,0,0,45),t:14,ep:3,en:'castillo',algara:true,solo:'nazaries'},
 monje:{clase:'monje',hp:32,atk:0,tipo:'cuerpo',cad:1.5,alc:7,vel:1,vis:9,ac:0,ap:0,coste:c(0,0,0,100),t:28,ep:3,en:'templo'},
 ariete:{clase:'asedio',hp:190,atk:24,tipo:'asedio',cad:2.6,alc:.55,vel:.85,vis:5,ac:0,ap:70,fe:3,soloEdi:1,coste:c(0,170,0,40),t:28,ep:3,en:'taller'},
 asedio:{clase:'asedio',hp:85,atk:46,tipo:'asedio',cad:5,alc:7.5,min:2,vel:.75,vis:9,ac:0,ap:6,fe:1.5,coste:c(0,160,0,130),t:32,ep:3,en:'taller',proy:'piedra'},
 trueno:{clase:'asedio',hp:95,atk:105,tipo:'asedio',cad:8,alc:10,min:2.5,vel:.6,vis:11,ac:1,ap:6,fe:2.2,vp:20,coste:c(0,225,0,225),t:42,ep:4,en:'taller',proy:'piedra',pide:'polvora'},
 rey:{clase:'caballeria',hp:170,atk:9,tipo:'cuerpo',cad:1.6,alc:0,vel:1.8,vis:8,ac:3,ap:3,coste:c(),t:60,ep:9}
};
/* a qué pasa cada unidad cuando un monje la convence */
X.IGUAL={castilla:{guardia:'peon',guzz:'ligera',velado:'lancero',camello:'ligera',jineta:'ligera',mercenario:'pesada'},andalus:{elite:'pesada',avis:'pesada',almogavar:'peon',azcona:'lancero'}};
X.PROPIAS=['elite','guardia','almogavar','avis','azcona','mercenario','velado','jineta','guzz','camello'];
/* con qué figura se dibuja cada tropa que no tiene la suya */
X.FIG={avis:['castilla','elite'],mercenario:['castilla','pesada']};
/* ================= Edificios ================= */
X.EDI={
 alcazar:{hp:3000,coste:c(0,300,200),t:100,ep:3,vis:9,pob:10,atk:6,alc:6.5,cad:1.6,cabe:15},
 casa:{hp:520,coste:c(0,30),t:14,ep:1,pob:5},
 molino:{hp:620,coste:c(0,100),t:20},
 almacen:{hp:620,coste:c(0,100),t:20},
 huerta:{hp:200,coste:c(0,60),t:9},
 cuartel:{hp:1200,coste:c(0,160),t:30,ep:1,hace:['peon','lancero']},
 galeria:{w:3,hp:1200,coste:c(0,160),t:30,ep:2,vis:6,hace:['tirador','guzz']},
 caballeriza:{hp:1200,coste:c(0,160),t:30,ep:2,hace:['ligera','pesada','camello']},
 herreria:{w:3,hp:1200,coste:c(0,140),t:28,ep:2,vis:5},
 mercado:{hp:1100,coste:c(0,160),t:30,ep:2},
 torre:{hp:950,coste:c(0,30,110),t:38,ep:2,vis:9,atk:6,alc:7,cad:1.7,cabe:5},
 muralla:{hp:750,coste:c(0,0,5),t:6,ep:2},
 puerta:{hp:1200,coste:c(0,20,30),t:18,ep:2},
 templo:{hp:1400,coste:c(0,160),t:34,ep:3,hace:['monje']},
 estudio:{w:3,hp:1400,coste:c(0,190),t:36,ep:3,vis:6},
 taller:{hp:1200,coste:c(0,190),t:34,ep:3,hace:['ariete','asedio','trueno']},
 castillo:{w:4,hp:4600,coste:c(0,0,600),t:140,ep:3,vis:11,pob:20,atk:9,alc:8,cad:1.4,cabe:20,saetas:3,hace:['elite','guardia','almogavar','avis','azcona','mercenario','velado','jineta']},
 maravilla:{w:5,hp:5200,coste:c(0,1000,900,1000),t:420,ep:4,vis:8}
};
/* la maravilla de cada reino */
X.MARA={castilla:{nombre:'Catedral de León',nota:'Mucha vidriera y muy poco muro. La levantaron sobre unas termas romanas, y le ha dado disgustos.'},
 aragon:{nombre:'Seu Vella de Lleida',nota:'Catedral sobre un cerro, donde estuvo la mezquita. Su claustro mira al valle.'},
 portugal:{nombre:'Charola de Tomar',nota:'Rotonda templaria dentro de un castillo. En 1190 resistió a los almohades.'},
 navarra:{nombre:'Catedral de Tudela',nota:'Empezada con Sancho VI sobre la antigua mezquita mayor.'},
 taifas:{nombre:'La Aljafería',nota:'Palacio de recreo de los reyes de Zaragoza. Por fuera, una fortaleza. Por dentro, yeso y naranjos.'},
 almoravides:{nombre:'Qubba de Marrakech',nota:'Pabellón para lavarse antes de rezar. La cúpula es de lo mejor que dejaron.'},
 almohades:{nombre:'Torre del Oro',nota:'Doce lados junto al río. Vigila el puerto de Sevilla desde 1221.'},
 nazaries:{nombre:'Patio de los Leones',nota:'Mármol, yeso y agua. Doce leones sostienen la fuente.'}};
X.PAGINAS=[['casa','molino','almacen','huerta','mercado','herreria','templo','estudio','alcazar','maravilla'],['cuartel','galeria','caballeriza','taller','castillo','torre','muralla','puerta']];
/* edificios que sostienen a un reino: sin ninguno y sin pobladores, has perdido */
X.SOSTEN=['alcazar','cuartel','galeria','caballeriza','taller','castillo','templo'];
/* ================= Mejoras =================
 fx: [{s:[tropas]|c:[clases], clave:suma, clavex:multiplica}] ; eco: recolección ; ed: a qué edificios da ventaja */
const T=X.TEC={},t=(id,ed,ep,coste,tt,pre,n,nota,ef,o)=>{T[id]=Object.assign({ed,ep,coste,t:tt,pre,n,nota,ef},o);};
// alcázar
t('jubones','alcazar',1,c(0,0,0,50),22,0,'Jubones acolchados','Capas de lino y lana cosidas: no paran una lanza, pero sí un mal golpe.','Pobladores: +15 de vida y +1 de armadura.',{fx:[{s:['aldeano'],hp:15,ac:1,ap:1}],ic:'cotas'});
t('carretas','alcazar',2,c(175,60),40,0,'Carretas','Con ruedas se trae el doble de leña y se vuelve antes.','Pobladores: +10 % de paso y +4 de carga.',{fx:[{s:['aldeano'],velx:1.1,carga:4}],ic:'carro'});
t('acemilas','alcazar',3,c(300,180),50,'carretas','Recuas de acémilas','Los arrieros conocen caminos por los que no pasa una carreta.','Pobladores: +10 % de paso y +5 de carga.',{fx:[{s:['aldeano'],velx:1.1,carga:5}],ic:'carro',niv:2});
t('atalayas','alcazar',2,c(75),25,0,'Red de atalayas','Humo de día y fuego de noche: el aviso llega antes que el jinete.','Edificios: +3 de vista.',{edfx:{vis:3},ic:'torre'});
// molino
t('yugo','molino',2,c(75,75),25,0,'Collera y arado','El caballo tira con los hombros y no con el cuello. Ara más en menos tiempo.','Huertas: +15 % de alimento.',{eco:{huerta:.15},ic:'regadio'});
t('noria','molino',3,c(125,125),35,'yugo','Norias y acequias','El río sube solo, cubo a cubo.','Huertas: +15 % de alimento.',{eco:{huerta:.15},ic:'regadio',niv:2});
t('barbecho','molino',4,c(250,250),45,'noria','Rotación de cultivos','Un tercio descansa cada año, y los otros dos lo agradecen.','Huertas: +20 % de alimento.',{eco:{huerta:.2},ic:'regadio',niv:3});
// almacén
t('hachas','almacen',2,c(100,50),25,0,'Hachas de dos filos','Se afila la mitad de veces.','Madera: +20 %.',{eco:{madera:.2},ic:'herramientas'});
t('sierras','almacen',3,c(150,100),35,'hachas','Sierras de través','Uno tira y el otro empuja. Luego cambian.','Madera: +20 %.',{eco:{madera:.2},ic:'herramientas',niv:2});
t('serreria','almacen',4,c(300,200),50,'sierras','Sierras de agua','Las mueve el río. Se conocen por dibujos y documentos del siglo XIII.','Madera: +15 %.',{eco:{madera:.15},ic:'herramientas',niv:3});
t('vetas','almacen',2,c(100,75),25,0,'Entibado de galerías','Vigas que sujetan el techo mientras se pica.','Oro: +15 %.',{eco:{oro:.15},ic:'pico'});
t('afinado','almacen',3,c(200,150),35,'vetas','Afinado del metal','Del mismo mineral sale más oro.','Oro: +15 %.',{eco:{oro:.15},ic:'pico',niv:2});
t('cunas','almacen',2,c(100,75),25,0,'Cuñas de cantero','Se clava la madera, se moja y la piedra se abre sola.','Piedra: +15 %.',{eco:{piedra:.15},ic:'piedra'});
t('sillares','almacen',3,c(200,150),35,'cunas','Cuadrillas de canteros','Cada uno firma su piedra con una marca, y cobra por ella.','Piedra: +15 %.',{eco:{piedra:.15},ic:'piedra',niv:2});
// cuartel
t('peon2','cuartel',2,c(100,0,0,40),28,0,'Peones con escudo','Alguien ha pagado los escudos. Nadie pregunta quién.','Peón de espada: +12 de vida, +2 de ataque y +1 de armadura.',{fx:[{s:['peon'],hp:12,atk:2,ac:1}],ic:'espada',sube:'peon'});
t('peon3','cuartel',3,c(200,0,0,80),36,'peon2','Mesnada de a pie','Gente que ya no vuelve a casa para la siega.','Peón de espada: +14 de vida, +2 de ataque y +1 de armadura.',{fx:[{s:['peon'],hp:14,atk:2,ap:1}],ic:'espada',niv:2,sube:'peon'});
t('peon4','cuartel',4,c(400,0,0,300),50,'peon3','Hombres de armas','Hierro desde la cabeza hasta la rodilla.','Peón de espada: +18 de vida, +3 de ataque y +1 de armadura.',{fx:[{s:['peon'],hp:18,atk:3,ac:1}],ic:'espada',niv:3,sube:'peon'});
t('lanza2','cuartel',3,c(200,0,0,90),34,0,'Lanzas largas','La segunda fila también llega.','Lancero: +10 de vida, +1 de ataque y más daño a la caballería.',{fx:[{s:['lancero'],hp:10,atk:1,ap:1,'b.caballeria':8}],ic:'lanza',sube:'lancero'});
t('lanza3','cuartel',4,c(350,0,0,250),48,'lanza2','Cuadro de lanzas','Clavan el regatón en el suelo y esperan. Lo difícil es esperar.','Lancero: +10 de vida, +2 de ataque y mucho más daño a la caballería.',{fx:[{s:['lancero'],hp:10,atk:2,'b.caballeria':10}],ic:'lanza',niv:2,sube:'lancero'});
t('marcha','cuartel',3,c(180,0,0,60),28,0,'Marcha a tambor','Todos al mismo paso, y ese paso es más rápido.','Infantería: +10 % de paso.',{fx:[{c:['infanteria'],velx:1.1}],ic:'tambor'});
// galería de tiro
t('tiro2','galeria',3,c(125,0,0,80),34,0,'Tiradores escogidos','Doscientos blancos al mes. Los que fallan vuelven a la lanza.','Tiradores: +6 de vida, +1 de ataque y +0,5 de alcance.',{fx:[{s:['tirador'],hp:6,atk:1,alc:.5}],ic:'arco',sube:'tirador'});
t('tiro3','galeria',4,c(300,0,0,300),48,'tiro2','Maestros de tiro','Tardan lo mismo en acertar que otros en apuntar.','Tiradores: +8 de vida, +2 de ataque y +0,5 de alcance.',{fx:[{s:['tirador'],hp:8,atk:2,alc:.5}],ic:'arco',niv:2,sube:'tirador',sin:'castilla'});
t('algaz2','galeria',4,c(350,0,0,300),50,0,'Arcos compuestos','Madera, cuerno y tendón. Pequeño, y con una fuerza que no se le ve.','Arquero algaz: +14 de vida, +2 de ataque y +0,5 de alcance.',{fx:[{s:['guzz'],hp:14,atk:2,alc:.5}],ic:'arco',niv:2,solo:'almohades',sube:'guzz'});
// caballerizas
t('cria','caballeriza',2,c(150,0,0,80),32,0,'Remonta','Las mejores yeguas no salen a la guerra.','Caballería: +18 de vida.',{fx:[{c:['caballeria'],hp:18}],ic:'caballo'});
t('ligera2','caballeriza',3,c(150,0,0,50),32,0,'Jinetes veteranos','Conocen cada vado y cada corral de la comarca.','Caballería ligera: +14 de vida y +2 de ataque.',{fx:[{s:['ligera'],hp:14,atk:2}],ic:'caballo',niv:2,sube:'ligera'});
t('ligera3','caballeriza',4,c(300,0,0,150),42,'ligera2','Almogavaría','Entran, queman, se llevan las vacas y ya no están.','Caballería ligera: +14 de vida y +2 de ataque.',{fx:[{s:['ligera'],hp:14,atk:2}],ic:'caballo',niv:3,sube:'ligera'});
t('herraje','caballeriza',3,c(220,0,0,100),32,0,'Herraduras claveteadas','Un caballo cojo es un peón muy caro.','Caballería: +8 % de paso.',{fx:[{c:['caballeria'],velx:1.08}],ic:'herradura'});
t('pesada2','caballeriza',4,c(400,0,0,400),56,0,'Caballeros acorazados','El caballo también lleva armadura. Y opiniones.','Caballero: +30 de vida, +3 de ataque y +1 de armadura.',{fx:[{s:['pesada'],hp:30,atk:3,ac:1,ap:1}],ic:'caballo',niv:3,sube:'pesada',sin:'almohades'});
// herrería
const H=(b,ed,L4,fx,ic)=>L4.forEach((q,i)=>t(b+(i+1),ed,i+2,q[2],26+i*10,i?b+i:0,q[0],q[1],q[3],{fx:fx(i),ic,niv:i+1}));
H('filos','herreria',[['Forja a dos fuegos','Se calienta dos veces y se dobla una.',c(140),'Infantería y caballería: +1 de ataque.'],['Temple en aceite','El agua agrieta la hoja. El aceite la deja en paz.',c(210,0,0,110),'Infantería y caballería: +1 de ataque.'],['Acero de alta escuela','Hay quien reconoce la mano del herrero con solo oír el filo.',c(280,0,0,220),'Infantería y caballería: +2 de ataque.']],i=>[{c:['infanteria','caballeria'],k:'cuerpo',atk:i<2?1:2}],'forja');
H('puntas','herreria',[['Puntas de aletas','Entran bien y salen mal.',c(90,0,0,50),'Flechas, virotes y torres: +1 de ataque y +0,3 de alcance.'],['Puntas de punzón','Hechas para pasar entre dos anillas de malla.',c(200,0,0,100),'Flechas, virotes y torres: +1 de ataque y +0,3 de alcance.'],['Virotes emplumados','Vuelan rectos aunque sople.',c(280,0,0,200),'Flechas, virotes y torres: +2 de ataque y +0,4 de alcance.']],i=>[{k:'perfora',atk:i<2?1:2,alc:i<2?.3:.4}],'flecha');
for(let i=1;i<=3;i++)T['puntas'+i].edfx={atk:i<3?1:2,alc:i<3?.3:.4};
H('lorigas','herreria',[['Gambesones','Treinta capas de tela. Da un calor horrible.',c(100),'Infantería: +1 de armadura.'],['Lorigas de malla','Unas veinte mil anillas, una a una.',c(200,0,0,100),'Infantería: +1 de armadura.'],['Petos de cuero y placas','Lo que la malla no para, lo desvía la placa.',c(280,0,0,170),'Infantería: +1 de armadura y +1 contra flechas.']],i=>[{c:['infanteria'],ac:1,ap:i===1?1:i===2?2:0}],'cotas');
H('bardas','herreria',[['Petral de cuero','Lo primero que llega a la pelea es el pecho del caballo.',c(140),'Caballería: +1 de armadura.'],['Gualdrapas forradas','Bonitas por fuera y gruesas por dentro.',c(240,0,0,110),'Caballería: +1 de armadura y +1 contra flechas.'],['Bardas de malla','Pesan como otro jinete.',c(330,0,0,190),'Caballería: +1 de armadura y +1 contra flechas.']],i=>[{c:['caballeria'],ac:1,ap:i?1:0}],'herradura');
H('perpuntes','herreria',[['Perpuntes','Tela acolchada hasta la rodilla. Se puede tensar el arco con ella puesta.',c(90),'Tiradores y arqueros a caballo: +1 de armadura contra flechas.'],['Capellinas','Un sombrero de hierro. Hace sombra, además.',c(160,0,0,90),'Tiradores y arqueros a caballo: +1 de armadura.'],['Paveses','Un escudo tan grande que se deja en el suelo y se vive detrás.',c(230,0,0,160),'Tiradores y arqueros a caballo: +1 de armadura y +1 contra flechas.']],i=>[{s:['tirador','guzz'],ap:i===1?0:i===2?2:1,ac:i?1:0}],'cotas');
// mercado
t('cecas','mercado',3,c(180,0,0,120),30,0,'Ceca y cambistas','Pesan la moneda delante de ti. Luego la vuelven a pesar.','Mejores precios al comprar y al vender.',{ic:'moneda'});
// templo
t('peregrinos','templo',3,c(0,0,0,120),30,0,'Caminos de peregrinos','Quien anda mucho aprende a andar bien.','Monjes: +18 % de paso y +12 de vida.',{fx:[{s:['monje'],velx:1.18,hp:12}],ic:'libro'});
t('controversia','templo',4,c(0,0,0,250),36,0,'Escuela de controversia','Se discute en latín, en árabe y en hebreo. Se aprende sobre todo a escuchar.','Los monjes recuperan antes la fuerza para convencer y llegan más lejos.',{fx:[{s:['monje'],alc:1.5}],ic:'libro',niv:2});
t('ingenieros','templo',4,c(0,0,0,300),36,0,'Convencer al ingeniero','La máquina no cambia de bando. El que sabe manejarla, sí.','Los monjes pueden convertir máquinas de asedio.',{ic:'libro',niv:3});
// estudio
t('argamasa','estudio',3,c(0,150,120),36,0,'Argamasa de cal','Al principio es barro. Con los años, piedra.','Edificios: +15 % de vida y más resistencia.',{edfx:{hpx:1.15,dur:.12},ic:'reparar'});
t('alarifes','estudio',3,c(0,180,0,60),32,0,'Alarifes','Alguien que hace las cuentas antes de poner la primera piedra.','Se construye un 25 % más deprisa.',{ic:'construir'});
t('saeteras','estudio',3,c(100,150,60),34,0,'Saeteras en cruz','Rendijas por fuera, medio cuarto por dentro.','Torres, alcázares y castillos: +1 flecha y +2 de ataque.',{edfx:{atk:2,saetas:1},ic:'torre'});
t('barbacana','estudio',4,c(0,250,250),46,'argamasa','Barbacanas y albarranas','Torres por delante de la muralla: quien se acerca recibe por la espalda.','Torres, murallas, puertas y castillos: +25 % de vida.',{edfx:{hpx:1.25,muros:1},ic:'torre',niv:2});
t('polvora','estudio',4,c(400,0,0,350),56,0,'Pólvora','Azufre, carbón y salitre. Nadie sabe del todo por qué funciona.','Permite construir truenos en el taller.',{ic:'polvora'});
// taller
t('contrapeso','taller',4,c(300,300),46,0,'Contrapeso','Una caja llena de piedras hace el trabajo de cien hombres tirando de cuerdas.','Almajaneque: +2 de alcance y +30 % de daño.',{fx:[{s:['asedio'],alc:2,atkx:1.3}],ic:'contrapeso',sube:'asedio'});
t('ariete2','taller',4,c(300,0,0,200),42,0,'Arietes forrados de hierro','Cueros mojados arriba y hierro delante.','Ariete: +80 de vida y +8 de ataque.',{fx:[{s:['ariete'],hp:80,atk:8}],ic:'contrapeso',niv:2,sube:'ariete'});
// castillo: propias de cada reino
t('leva','castillo',4,c(150,0,0,150),36,0,'Llamada general','Se leen los nombres en la plaza. Se contesta en voz alta.','Cuartel, galería, caballerizas y castillo: preparan tropa un 30 % más deprisa.',{ic:'tambor',niv:2});
t('maestrazgo','castillo',3,c(300,0,0,200),44,0,'Maestrazgos','Las órdenes reciben castillos y tierras para mantener a sus freires.','Freire de orden: cuesta 20 de oro menos y se prepara un 25 % más deprisa.',{solo:'castilla',fx:[{s:['elite'],oro:-20,tx:.75}],ic:'cruz',propia:1});
t('mesta','castillo',4,c(250,0,0,200),44,0,'Concejo de la Mesta','Alfonso X la reconoció en 1273. Las ovejas tienen caminos propios, y pobre del que los are.','Cada molino da oro poco a poco (hasta cinco molinos).',{solo:'castilla',ic:'oveja',propia:1});
t('elite2','castillo',4,c(500,0,0,400),56,0,'Comendadores','Freires que llevan media vida en la frontera.','Freire de orden: +25 de vida, +3 de ataque y +1 de armadura.',{solo:'castilla',fx:[{s:['elite'],hp:25,atk:3,ac:1}],ic:'cruz',niv:2,sube:'elite'});
t('baraka','castillo',3,c(300,0,0,200),44,0,'Pagas del califa','El califa reparte dinero entre la tropa antes de salir de campaña. Se nota en la prisa.','Guardia negra y arqueros algaces: se preparan un 30 % más deprisa.',{solo:'almohades',fx:[{s:['guardia','guzz'],tx:.7}],ic:'moneda',propia:1});
t('tapial','castillo',4,c(0,250,250),44,0,'Tapial real','Tierra, cal y paciencia. Aguanta más que muchas piedras.','Los edificios defensivos se reparan solos y resisten mejor las máquinas.',{solo:'almohades',ic:'reparar',niv:2,propia:1});
t('guardia2','castillo',4,c(500,0,0,350),56,0,'Escolta del califa','Se encadenaban a la tienda roja, o eso cuentan.','Guardia negra: +22 de vida, +3 de ataque y +1 de armadura.',{solo:'almohades',fx:[{s:['guardia'],hp:22,atk:3,ac:1}],ic:'espada',niv:3,sube:'guardia'});
const P=(id,civ,tr,n1,no1,ef1,o1,n2,no2,ef2,fx2)=>{t(id,'castillo',o1.ep||3,o1.c||c(300,0,0,200),44,0,n1,no1,ef1,Object.assign({solo:civ,propia:1},o1));if(tr)t(id+'2','castillo',4,c(480,0,0,370),54,0,n2,no2,ef2,{solo:civ,fx:[Object.assign({s:[tr]},fx2)],ic:o1.ic2||'espada',niv:3,sube:tr});};
P('desperta','aragon','almogavar','Desperta ferro','El grito con que se animaban, golpeando las piedras con el hierro.','Almogávar: +10 % de paso y +3 de daño a la caballería.',{fx:[{s:['almogavar'],velx:1.1,'b.caballeria':3}],ic:'espada'},'Compañía de almogávares','Viven en el monte, comen lo que encuentran y no preguntan la hora.','Almogávar: +16 de vida, +3 de ataque y +1 de armadura.',{hp:16,atk:3,ap:1});
P('sesmarias','portugal','avis','Ley de las sesmarías','En 1375 el rey Fernando mandó que la tierra que no se labrase se diera a otro.','Huertas: +15 % de alimento.',{eco:{huerta:.15},ic:'regadio',ep:4},'Maestres de Avís','La cruz es verde y el castillo mira al Alentejo.','Caballero de Avís: +25 de vida, +3 de ataque y +1 de armadura.',{hp:25,atk:3,ac:1});
P('fuero','navarra','azcona','Fuero General','Lo que el rey puede y lo que no, puesto por escrito.','Cuartel, galería y castillo trabajan un 15 % más deprisa.',{ic:'fueros'},'Montañeses veteranos','Dos dardos en la mano y un cuerno al costado.','Navarro de azcona: +12 de vida, +2 de ataque y +0,6 de alcance.',{hp:12,atk:2,alc:.6});
P('pariasn','taifas','mercenario','Corte de poetas','Una corte brillante atrae a gente que sabe hacer dinero.','Ingresas 0,9 de oro por segundo.',{ic:'libro'},'Soldada doble','Por el doble pelean el doble. Más o menos.','Caballero a sueldo: +22 de vida, +3 de ataque y cuesta 15 de oro menos.',{hp:22,atk:3,oro:-15});
P('atabales','almoravides','velado','Atabales','Tambores que se notan en el pecho antes de oírse.','Infantería: +8 % de paso. El cuartel y el castillo trabajan un 15 % más deprisa.',{fx:[{c:['infanteria'],velx:1.08},{c:['nave'],costex:.9}],ic:'tambor'},'Guerreros del ribat','La primera fila, rodilla en tierra. La segunda no se mueve.','Infante almorávide: +18 de vida, +3 de ataque y +1 de armadura.',{hp:18,atk:3,ac:1});
P('vigias','nazaries','jineta','Torres de la Vega','Cada torre ve a la siguiente, y la última ve la Alhambra.','Torres y castillos: +1 flecha y +1 de alcance.',{edfx:{saetas:1,alc:1},ic:'torre'},'Jinetes de la frontera','Estribos cortos, rodillas altas. Giran en el sitio de una manta.','Jinete a la jineta: +16 de vida, +3 de ataque y +1 de armadura.',{hp:16,atk:3,ac:1});
/* ================= Civilizaciones ================= */
X.CIV={
 castilla:{b:'castilla',n:'Castilla y León',lema:'Caballos, órdenes y tierra por repoblar',mas:['Los caballeros cuestan un 10 % menos','Empiezan con un poblador más, y construyen un 15 % más deprisa','Los castillos cuestan 80 de piedra menos'],menos:['Sin el último nivel de ballesteros'],unidad:'elite',rey:'Alfonso VIII',pob:1,geo:[-3.9,41.7],img:[0,0]},
 aragon:{b:'castilla',n:'Corona de Aragón',lema:'Almogávares, mercaderes y mar',mas:['La infantería anda un 8 % más deprisa','Los barcos cuestan un 10 % menos','Mejores precios en el mercado','Las galerías y los cuarteles cuestan 40 de madera menos'],menos:['Sin caballeros acorazados'],unidad:'almogavar',rey:'Jaume I',fx:[{c:['infanteria'],velx:1.08}],precio:.1,barato:{cuartel:{madera:-40},galeria:{madera:-40}},sin:['pesada2'],geo:[-.5,41.5],img:[1,0]},
 portugal:{b:'castilla',n:'Portugal',lema:'Defensa, ballestas y buena tierra',mas:['Los tiradores cuestan un 15 % menos','Las torres y los castillos tiran una flecha más','Todos los edificios tienen un 10 % más de vida'],menos:['Sin el último nivel de lanceros'],unidad:'avis',img:[3,0],rey:'Alfonso Enríquez',fx:[{s:['tirador'],costex:.85}],edfx:{hpx:1.1,saetas:1},sin:['lanza3'],geo:[-8.3,40.1]},
 navarra:{b:'castilla',n:'Navarra',lema:'Pocos, de montaña y tozudos',mas:['La infantería tiene un 10 % más de vida','Oro y piedra se recogen un 10 % más deprisa','Los monjes cuestan 25 de oro menos'],menos:['Diez de población menos','Los barcos cuestan un 15 % más'],unidad:'azcona',img:[3,1],rey:'Sancho VII',fx:[{c:['infanteria'],hpx:1.1},{s:['monje'],oro:-25},{c:['nave'],costex:1.15}],eco:{oro:.1,piedra:.1},tope:-10,geo:[-1.7,42.4]},
 taifas:{b:'andalus',n:'Taifas',lema:'Oro, comercio y soldados de alquiler',mas:['Las mejoras cuestan un 12 % menos','Empiezan con 120 de oro más','Mejores precios en el zoco'],menos:['La infantería tiene un 6 % menos de vida'],unidad:'mercenario',rey:'al-Mutamid',fx:[{c:['infanteria'],hpx:.94}],mejora:.88,regalo:{oro:120},precio:.1,geo:[-.9,39.2],img:[4,0]},
 almoravides:{b:'andalus',n:'Almorávides',lema:'Filas cerradas, tambores y camellos',mas:['La infantería cuesta un 10 % menos de alimento','Tienen camelleros, buenos contra caballos','Avanzar de época cuesta un 10 % menos'],menos:['Sin el último nivel de arqueros'],unidad:'velado',img:[4,1],rey:'Yusuf ibn Tasufin',fx:[{c:['infanteria'],alix:.9}],epoca:.9,sin:['tiro3'],geo:[-6.1,37.5]},
 almohades:{b:'andalus',n:'Almohades',lema:'Murallas de tierra, máquinas y una guardia temible',mas:['Las huertas rinden un 7 % más','Torres, murallas y castillos tienen un 20 % más de vida','El taller trabaja un 25 % más deprisa','Tienen arqueros a caballo'],menos:['Sin caballeros acorazados'],unidad:'guardia',rey:'Yaqub al-Mansur',geo:[-5,37.9],img:[0,1]},
 nazaries:{b:'andalus',n:'Granada nazarí',lema:'Defensa, regadío y golpes rápidos',mas:['Las huertas cuestan 15 de madera menos y rinden un 5 % más','Los tiradores tienen 0,5 más de alcance','Las torres cuestan 25 de piedra menos'],menos:['Sin caballeros acorazados'],unidad:'jineta',rey:'Ibn al-Ahmar',fx:[{s:['tirador'],alc:.5}],eco:{huerta:.05},barato:{huerta:{madera:-15},torre:{piedra:-25}},sin:['pesada2'],geo:[-3.6,37.3],img:[2,1]}
};
X.MAPAS={
 meseta:{n:'Meseta',t:'Campo abierto, trigo seco y encinas sueltas. No hay dónde esconderse: el que ataca pronto llega pronto.',v:'Fácil de cruzar, difícil de cerrar'},
 rio:{n:'Río',t:'El agua separa a cada reino de los demás. Se cruza por vados y puentes: quien los guarda decide cuándo empieza la guerra.'},
 sierra:{n:'Sierra',t:'Paredes de roca y mucho pino. Solo hay unos pocos puertos, y todo el mundo sabe cuáles son.'},
 albufera:{n:'Albufera',t:'Una laguna grande en el centro, cañas y regadío. Todos los caminos dan la vuelta al agua.'},
 isla:{n:'Isla',t:'Una isla para todos y mar por los cuatro costados. Se puede ir andando a la guerra, o llegar por la espalda en barco.'},
 archipielago:{n:'Archipiélago',mar:1,t:'Cada reino en su isla. Sin puerto no hay guerra, ni villas, ni oro para todos: hay que embarcar.'},
 peninsula:{n:'Península',t:'La geografía real: costa, ríos y sierras en su sitio, y cada reino cerca del suyo. Los ríos grandes solo se cruzan por sus puentes y vados. Es el mapa más grande.',tam:{2:200,3:240,4:240,pequeno:200,mediano:200,grande:200,enorme:240}},
 despenaperros:{n:'Despeñaperros',t:'Arriba, el llano manchego; abajo, el alto Guadalquivir; en medio, Sierra Morena. Solo se pasa por unos pocos puertos, y no todos son igual de anchos. No es un mapa simétrico.',h:'En 1212 el paso principal de la sierra era el puerto del Muradal. El ejército cristiano encontró guardada la garganta de la Losa, que coincide más o menos con Despeñaperros, y tuvo que buscar otro camino hasta Las Navas. La carretera por Despeñaperros es del siglo XVIII.',tam:{2:116,3:136,4:152,enorme:200}},
 duero:{n:'La Raya del Duero',t:'Un río ancho con pocos pasos y castillos en las dos orillas. El oro y la piedra están junto al agua, así que tarde o temprano habrá que bajar a por ellos. No es un mapa simétrico.',h:'Los condes castellanos llegaron al Duero en 912, y durante más de un siglo el río fue la raya con al-Ándalus. San Esteban y Osma cambiaron de manos varias veces.',tam:{2:116,3:136,4:152,enorme:200}},
 huerta:{n:'Huerta de Valencia',t:'Llano fértil entre la sierra y el mar, abierto a todos. La comida está abajo; el oro y la piedra, arriba. Quien empieza en el altiplano está más seguro, pero no tiene puerto.',h:'Jaume I no fue derecho a la ciudad. Tomó Burriana en 1233, venció en El Puig en 1237, entró en Valencia en 1238 y bajó después hasta Alzira, Xàtiva y Biar.',tam:{2:116,3:136,4:152,enorme:200}}
};
X.MODOS={
 conquista:{n:'Conquista',t:'Destruye a tus rivales. También ganas si tu maravilla aguanta seis minutos en pie o si guardas todas las reliquias durante ocho.'},
 regicidio:{n:'Regicidio',t:'Cada reino empieza con un rey y un castillo. Quien pierde a su rey, pierde el reino.'},
 frontera:{n:'Frontera',t:'Las reglas de siempre: tres épocas, cinco villas y dos bandos que se disputan la frontera.'}
};
X.COLOR=['Rojo','Verde','Azul','Amarillo'];
X.RELIQUIAS=['Arqueta con huesos de un santo','Corán atribuido al califa Utmán','Fragmento de la Vera Cruz','Manto bordado de un hombre justo','Libro que nadie sabe leer'];
/* ================= Textos propios ================= */
const e=(nombre,nota)=>({nombre,nota}),u=(nombre,plural,nota)=>({nombre,plural,nota}),V=L.unidades,B=L.edificios;
V.castilla.peon=u('Peón de espada','Peones de espada','Soldado de a pie con espada corta y escudo. Bueno contra casi todo y excelente contra nada. Derriba bien los edificios.');
V.andalus.peon=u('Peón de espada','Peones de espada','Soldado de a pie con espada y rodela. Bueno contra casi todo y excelente contra nada. Derriba bien los edificios.');
V.castilla.monje=u('Monje','Monjes','Cura a los tuyos y puede convencer a un enemigo de cambiar de bando. También recoge reliquias.');
V.andalus.monje=u('Alfaquí','Alfaquíes','Entendido en la ley y en la gente. Cura a los tuyos, puede convencer a un enemigo de cambiar de bando y recoge reliquias.');
for(const b of['castilla','andalus']){
 V[b].ariete=u('Ariete','Arietes','Una viga con cabeza de hierro bajo un tejadillo de cueros. Las flechas no le hacen casi nada. Las espadas, sí.');
 V[b].trueno=u('Trueno','Truenos','Tubo de hierro que lanza bolas con pólvora. Hace mucho ruido, mucho humo y, de vez en cuando, un agujero.');
 Object.assign(B[b],{
  galeria:e(b==='castilla'?'Campo de ballesteros':'Campo de arqueros','Blancos de paja al fondo y una raya en el suelo. Aquí se aprende a tirar.'),
  herreria:e('Herrería','Mejora las armas y las armaduras de todos.'),
  estudio:e(b==='castilla'?'Estudio general':'Madrasa',b==='castilla'?'Los primeros estudios generales de Castilla y León son de los años de Alfonso VIII y Alfonso IX.':'Escuela de leyes y ciencias. Las madrasas como edificio llegaron tarde a al-Ándalus; antes se enseñaba en las mezquitas.'),
  castillo:e(b==='castilla'?'Castillo':'Alcazaba','La mejor defensa que hay. Entrena a tu tropa propia y guarda las mejoras de tu reino.'),
  maravilla:e(b==='castilla'?'Catedral':'Mezquita mayor',b==='castilla'?'Se tarda tanto que quien la empieza no la verá acabada. Medio reino trabaja en ella.':'Con un alminar que se vea desde una jornada de camino.')});}
V.castilla.almogavar=u('Almogávar','Almogávares','Gente de frontera, sin apenas armadura. Lleva una lanza corta, dardos y muy poca paciencia.');
V.castilla.avis=u('Caballero de Avís','Caballeros de Avís','De la orden militar portuguesa que guardaba la frontera del Alentejo. Aguanta bien las flechas.');
V.castilla.azcona=u('Navarro de azcona','Navarros de azcona','Montañés con dardos cortos. Un viajero del siglo XII cuenta que los navarros llevaban siempre dos.');
V.andalus.mercenario=u('Caballero a sueldo','Caballeros a sueldo','Cristiano que pelea por quien paga. En las cortes de taifas los hubo muy famosos.');
V.andalus.jineta=u('Jinete a la jineta','Jinetes a la jineta','Monta con estribos cortos, golpea y ya no está. Caza tiradores y máquinas.');
for(const k of['almogavar','avis','azcona','monje'])V.andalus[k]=V.andalus[k]||V.castilla[k];for(const k of['mercenario','jineta','guardia','guzz','velado','camello'])V.castilla[k]=V.castilla[k]||V.andalus[k];for(const k of['elite'])V.andalus.elite=V.andalus.elite;
V.castilla.rey=u('Rey','Reyes','Si muere, se acabó.');V.andalus.rey=u('Califa','Califas','Si muere, se acabó.');
/* notas que en la partida libre dicen otra cosa */
X.NOTA={alcazar:'Centro de tu reino: aquí nacen los pobladores y se avanza de época. Si lo pierdes, puedes levantar otro.',templo:'Aquí se forman quienes curan y convencen, y se guardan las reliquias.'};
/* nombre de la tropa según las mejoras que lleve */
X.NOMBRE={castilla:{almogavar:['Almogávar','Almogávar veterano'],avis:['Caballero de Avís','Maestre de Avís'],azcona:['Navarro de azcona','Montañés veterano'],peon:['Peón de espada','Peón con escudo','Mesnadero de a pie','Hombre de armas'],lancero:['Peón concejil','Lancero largo','Lancero de cuadro'],tirador:['Ballestero','Ballestero escogido'],ligera:['Caballero villano','Jinete veterano','Almogávar a caballo'],pesada:['Caballero de mesnada','Caballero acorazado'],elite:['Freire de orden','Comendador'],asedio:['Almajaneque','Trabuco'],ariete:['Ariete','Ariete forrado']},
 andalus:{mercenario:['Caballero a sueldo','Caballero de soldada doble'],velado:['Infante almorávide','Guerrero del ribat'],jineta:['Jinete a la jineta','Jinete de la frontera'],peon:['Peón de espada','Peón con rodela','Veterano de a pie','Hombre de hierro'],lancero:['Lancero andalusí','Lancero largo','Lancero de cuadro'],tirador:['Arquero','Arquero escogido','Maestro arquero'],ligera:['Jinete con jabalinas','Jinete veterano','Jinete de algara'],guzz:['Arquero algaz','Algaz de arco compuesto'],guardia:['Guardia negra','Escolta del califa'],asedio:['Almajaneque','Trabuco'],ariete:['Ariete','Ariete forrado']}};
})();
