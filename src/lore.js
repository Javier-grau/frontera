(function(){
const RQ = globalThis.RQ = globalThis.RQ || {};

const u = (nombre, plural, nota) => ({nombre, plural, nota});
const e = (nombre, nota) => ({nombre, nota});
const v = (id, nombre, nombreAndalusi, nota) => ({id, nombre, nombreAndalusi, nota});

RQ.LORE = {
unidades: {
  castilla: {
    aldeano: u('Poblador','Pobladores','Familias que se asientan en la frontera: labran, talan, extraen y levantan casas. Sin ellas ninguna villa vuelve a la vida.'),
    lancero: u('Peón concejil','Peones concejiles','Vecino que acude a pie con la milicia de su concejo. Su lanza sirve sobre todo para frenar a los jinetes.'),
    tirador: u('Ballestero','Ballesteros','Dispara despacio, pero sus virotes castigan las protecciones. Defiende bien muros y pasos.'),
    ligera:  u('Caballero villano','Caballeros villanos','Vecino con caballo propio, sin ser de la nobleza. Protege el término y sale en cabalgada a tomar ganado y botín.'),
    pesada:  u('Caballero de mesnada','Caballeros de mesnada','Sirve con armas costosas en la hueste de un rey o un señor. Su carga pesa, y mantenerlo también.'),
    elite:   u('Freire de orden','Freires de orden','Miembro de una orden militar, con votos religiosos y oficio de armas. Guarnece castillos y combate con disciplina.'),
    acemila: u('Mula disfrazada','Mulas disfrazadas','Bestia de carga cubierta con colchas, con un mozo encima. De lejos parece un caballero. De cerca no sirve para luchar.'),
    bastida: u('Castillo de madera','Castillos de madera','Torre móvil de dos pisos, con ballesteros arriba. Necesita seis hombres tirando de las sogas. Si toca la muralla, abre paso.'),
    nave:    u('Nave','Naves','Lleva hombres, caballos y pertrechos. Haz clic derecho en la costa para que varen y desembarquen.'),
    asedio:  u('Almajaneque','Almajaneques','Máquina de palanca que lanza piedras contra muros y torres. Lenta e indefensa si nadie la escolta.')
  },
  andalus: {
    aldeano: u('Labrador andalusí','Labradores andalusíes','Campesino de alquería: cultiva, riega, extrae y construye. De su trabajo y sus impuestos vive el resto.'),
    lancero: u('Lancero andalusí','Lanceros andalusíes','Infante con lanza y escudo, reclutado para la hueste. En formación cerrada detiene a la caballería.'),
    tirador: u('Arquero','Arqueros','Tirador a pie, útil para hostigar desde lejos y guardar murallas. Sufre si el enemigo llega al cuerpo a cuerpo.'),
    ligera:  u('Jinete con jabalinas','Jinetes con jabalinas','Caballería ligera que arroja sus armas, se retira y vuelve. Ideal para la algara contra campos y almacenes.'),
    guzz:    u('Arquero algaz','Arqueros algaces','Jinete turco o kurdo a sueldo del califa. Dispara al galope y retrocede solo cuando se le acercan.'),
    velado:  u('Infante almorávide','Infantes almorávides','Guerrero magrebí con el rostro cubierto por el velo. Combate a pie, en filas ordenadas y con lanza larga.'),
    camello: u('Camellero almorávide','Camelleros almorávides','Jinete en dromedario. Según las crónicas, los caballos castellanos se espantaban al verlos y olerlos.'),
    nave:    u('Galera de Túnez','Galeras de Túnez','Del sultán hafsí. Trae soldados, armas y comida, si la dejan llegar a tierra.'),
    guardia: u('Guardia negra','Guardia negra','Tropa escogida de Yusuf, de origen subsahariano. Entra en combate cuando el enemigo ya está agotado.'),
    pesada:  u('Caballero andalusí','Caballeros andalusíes','Jinete bien armado al servicio de un soberano o de un señor local. Su lealtad y su equipo salían caros.'),
    elite:   u('Infante almohade','Infantes almohades','Guerrero a pie con lanza larga y adarga. Los almohades, llegados del Magreb, dominaron al-Ándalus desde el siglo XII.'),
    asedio:  u('Almajaneque','Almajaneques','Máquina de palanca que lanza piedras contra fortificaciones. Necesita tiempo, brazos y escolta.')
  }
},
edificios: {
  castilla: {
    alcazar:     e('Alcázar','Fortaleza principal y sede del poder. Si cae, la partida está perdida.'),
    casa:        e('Casa de pobladores','Vivienda modesta que permite acoger más gente.'),
    molino:      e('Molino','Muele el grano y recibe el alimento de los campos cercanos.'),
    almacen:     e('Almacén','Depósito de madera, piedra y oro junto al lugar de trabajo.'),
    huerta:      e('Huerta','Tierra de cultivo que da alimento. Es blanco fácil de las algaras.'),
    cuartel:     e('Cuartel de peones','Aquí se arman los combatientes de a pie.'),
    caballeriza: e('Caballerizas','Cría y cuidado de caballos para la guerra.'),
    bano:        e('Baños','Baños de la ciudad.'),
    zarzo:       e('Zarzo','Mantelete de mimbre. Protege de las flechas a quien esté cerca y, junto al foso, sirve para ir cegándolo con ramas y tierra.'),
    taller:      e('Taller de ingenios','Carpinteros y herreros montan las máquinas de asedio.'),
    templo:      e('Iglesia','Centro religioso y vecinal de la comunidad.'),
    muralla:     e('Muralla','Cerca de piedra. Repoblar una villa solía empezar por ponerla a cubierto.'),
    puerta:      e('Puerta fortificada','Deja pasar a los tuyos y a nadie más. Es el punto que todo asaltante busca.'),
    torre:       e('Torre de vigía','Avisa de las incursiones y hostiga a quien se acerca.'),
    mercado:     e('Mercado','Lugar de trato e intercambio, también entre lados de la frontera.')
  },
  andalus: {
    alcazar:     e('Alcázar','Residencia fortificada del poder. Si cae, la partida está perdida.'),
    casa:        e('Casa de patio','Vivienda en torno a un patio que permite acoger más gente.'),
    molino:      e('Molino','Muele el grano y recibe el alimento de los campos cercanos.'),
    almacen:     e('Alhóndiga','Depósito donde se guardan y controlan las mercancías.'),
    huerta:      e('Huerta','Parcela de regadío que da alimento. Es blanco fácil de las algaras.'),
    cuartel:     e('Cuartel','Aquí se arman los combatientes de a pie.'),
    caballeriza: e('Caballerizas','Cría y cuidado de caballos para la guerra.'),
    bano:        e('Baños','Salas de agua fría, templada y caliente bajo bóvedas con lucernas. Valencia llegó a tener unos quince.'),
    zarzo:       e('Zarzo','Mantelete de mimbre.'),
    taller:      e('Taller de ingenios','Artesanos montan las máquinas de asedio.'),
    templo:      e('Mezquita','Lugar de oración y de encuentro de la comunidad.'),
    muralla:     e('Muralla de tapial','Muro de tierra apisonada entre tablas, rematado con almenas.'),
    puerta:      e('Puerta fortificada','Deja pasar a los tuyos y a nadie más. Es el punto que todo asaltante busca.'),
    torre:       e('Atalaya','Vigila el horizonte y transmite el aviso de peligro con señales.'),
    mercado:     e('Zoco','Mercado de la villa, punto de trato entre gentes diversas.')
  }
},
tecnicas: {
  castilla: {
    regadio:      e('Presas y acequias','Reparten el agua por los campos: las huertas rinden más.'),
    herramientas: e('Herramientas de hierro','Mejores hachas y picos: más madera, piedra y oro.'),
    forja:        e('Forja de armas','Hojas y puntas mejor templadas: más ataque.'),
    cotas:        e('Cotas de malla','Anillas de hierro sobre el cuerpo: más armadura.'),
    fueros:       e('Fueros y cartas pueblas','Derechos y deberes por escrito que atraen vecinos: más renta de las villas.'),
    traductores:  e('Traductores de Toledo','El saber árabe pasa al latín y al romance: mejora toda la recolección. Exige buena Palabra.')
  },
  andalus: {
    regadio:      e('Acequias y norias','Elevan y reparten el agua: las huertas rinden más.'),
    herramientas: e('Herramientas de hierro','Mejores hachas y picos: más madera, piedra y oro.'),
    forja:        e('Forja de armas','Hojas y puntas mejor templadas: más ataque.'),
    cotas:        e('Lorigas','Protecciones de malla para el combatiente: más armadura.'),
    fueros:       e('Registro fiscal','Censos ordenados del diezmo y del impuesto de la tierra (jaray): más renta de las villas.'),
    traductores:  e('Saber de las cortes','Agrónomos y sabios al amparo de las taifas: mejora toda la recolección. Exige buena Palabra.')
  }
},
epocas: [
  {nombre:'Frontera', fechas:'Siglo X', nota:{
    castilla:'León y el condado de Castilla pueblan el Duero y levantan plazas fuertes, expuestos a las campañas de Córdoba.',
    andalus:'El califato de Córdoba vigila sus marcas fronterizas y lanza campañas contra los reinos del norte.'}},
  {nombre:'Parias', fechas:'Siglo XI', nota:{
    castilla:'Los reyes cobran a las taifas a cambio de protección o de no atacarlas.',
    andalus:'Caído el califato, las taifas compiten entre sí y compran paz con oro. Desde 1086 intervienen los almorávides.'}},
  {nombre:'Órdenes', fechas:'Siglos XII-XIII', nota:{
    castilla:'Las órdenes militares guardan castillos y amplios territorios al sur.',
    andalus:'Los almohades sustituyen a los almorávides y reúnen de nuevo al-Ándalus bajo un poder magrebí.'}}
],
villas: [
  v('sepulveda','Sepúlveda','','Fernán González la repobló hacia 940 y cambió de manos en tiempos de Almanzor. Su fuero fue confirmado por Alfonso VI en 1076.'),
  v('gormaz','Gormaz','','Su gran fortaleza sobre el Duero fue rehecha en 965-966 por orden del califa al-Hakam II, con el general Galib al frente.'),
  v('medinaceli','Medinaceli','Madīnat Sālim','Plaza en alto sobre el valle del Jalón, clave en los caminos entre la Meseta y el valle del Ebro.'),
  v('atienza','Atienza','','Villa encaramada bajo un peñón con castillo, atalaya de los pasos entre el Duero y el Tajo.'),
  v('madrid','Madrid','Maŷrīṭ','Nació como recinto fortificado andalusí que vigilaba los accesos a Toledo desde la sierra.'),
  v('guadalajara','Guadalajara','Wādī l-Ḥiŷāra','A orillas del Henares, su nombre viene del árabe y alude a un río o valle de piedras.'),
  v('alcala','Alcalá','Qalʿat ʿAbd al-Salām','Su nombre procede del árabe «al-qalʿa», el castillo, que dominaba el paso por el valle del Henares. Hoy es Alcalá de Henares.'),
  v('talavera','Talavera','Ṭalabīra','Ciudad amurallada junto al Tajo, con vegas fértiles y un paso del río muy disputado.'),
  v('ucles','Uclés','Uqlīš','En 1108 los almorávides vencieron aquí a las tropas de Alfonso VI. Más tarde fue sede principal de la Orden de Santiago.')
],
decisiones: {
  capitulacion: {ejemplo:'Toledo, 1085: se rinde a Alfonso VI tras pactar que los musulmanes conservarían vidas, bienes, libertad y culto.'},
  parias:       {ejemplo:'Hacia 1060 la taifa de Zaragoza pagaba a Fernando I unas 10.000 monedas de oro al año.'},
  saqueo:       {ejemplo:'Barbastro, 1064: una expedición cristiana rompe lo pactado al rendirse la ciudad, mata y cautiva. En 1065 vuelve a manos musulmanas.'}
},
sucesos: [
  {titulo:'Sepúlveda, ida y vuelta', texto:'Repoblada en 940, resistió un ataque de Almanzor en 979 y cayó más tarde en su poder. Hacia 1010 volvió a manos castellanas.'},
  {titulo:'Santiago, 997', texto:'Almanzor llevó su ejército hasta Santiago de Compostela y arrasó la ciudad. Sus campañas dejaron botín y muchos cautivos.'},
  {titulo:'Oro por paz', texto:'Las parias enriquecieron a los reinos del norte y obligaron a las taifas a exigir más a sus propios súbditos.'},
  {titulo:'Barbastro, 1064', texto:'La guarnición se rindió con la promesa de salir a salvo. El pacto se rompió: hubo matanza, pillaje y cautiverio.'},
  {titulo:'Toledo, 1085', texto:'La antigua capital visigoda pasó a Alfonso VI mediante capitulación. El golpe alarmó a las demás taifas.'},
  {titulo:'Sagrajas, 1086', texto:'Llamados por las taifas, los almorávides derrotaron a Alfonso VI cerca de Badajoz. Años después destronaron a varios de quienes los llamaron.'},
  {titulo:'Alarcos, 1195', texto:'El ejército almohade venció con claridad a Alfonso VIII de Castilla y frenó durante años su avance.'},
  {titulo:'Las Navas, 1212', texto:'Una coalición encabezada por Alfonso VIII derrotó al califa almohade. El poder almohade en la península no se rehízo.'}
],
fuentes: [
  {tema:'Toledo 1085', titulo:'Wikipedia (en): Siege of Toledo (1085)', url:'https://en.wikipedia.org/wiki/Siege_of_Toledo_(1085)'},
  {tema:'Parias', titulo:'Wikipedia (en): Parias', url:'https://en.wikipedia.org/wiki/Parias'},
  {tema:'Barbastro 1064', titulo:'Wikipedia (en): Crusade of Barbastro', url:'https://en.wikipedia.org/wiki/Crusade_of_Barbastro'},
  {tema:'Gormaz', titulo:'Wikipedia (es): Castillo de Gormaz', url:'https://es.wikipedia.org/wiki/Castillo_de_Gormaz'},
  {tema:'Sepúlveda', titulo:'Wikipedia (es): Sepúlveda', url:'https://es.wikipedia.org/wiki/Sep%C3%BAlveda'},
  {tema:'Medinaceli', titulo:'M. Bueno Sánchez, «Madinat Salim, de la madina a la villa»', url:'https://uvadoc.uva.es/bitstream/handle/10324/74615/663_04_08_Marisa_Bueno.pdf?sequence=1'},
  {tema:'Talavera', titulo:'S. Martínez Lillo, «Un ribat interior en la Marca Media. El caso de Talabira»', url:'https://revistas-new.uam.es/cupauam/article/download/1312/1285/3022'},
  {tema:'Uclés', titulo:'Wikipedia (en): Battle of Uclés (1108)', url:'https://en.wikipedia.org/wiki/Battle_of_Ucl%C3%A9s_(1108)'}
]
};
})();
