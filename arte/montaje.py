from playwright.sync_api import sync_playwright
D='/home/claude/reconquista/arte/'
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    pg=b.new_page(viewport={'width':1440,'height':900});pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html');pg.wait_for_timeout(400)
    for bando in ['castilla','andalus']:
        pg.evaluate("b=>RQ.UI.empieza({semilla:3,bando:b})",bando);pg.wait_for_timeout(500)
        print(pg.evaluate("""b=>{const G=RQ.G,s=G.sim;G.revela=true;const pr=s.jug.findIndex(j=>j.bando===b),ot=1-pr;const a=s.eds.find(e=>e.b===b&&e.slot==='alcazar'),d=b==='castilla'?1:-1;
          for(const n of s.nodos||[])if(Math.abs((n.cx??n.x)-a.cx)<11&&Math.abs((n.cy??n.y)-a.cy)<11)n.oculto=1;
          const L=[['templo',-7,0],['cuartel',0,-7],['mercado',6,-3],['caballeriza',5,3],['taller',1,6],['huerta',-4,5],['casa',-5,-4],['molino',-8,5],['almacen',4,-7],['torre',4,7]];const er=[];
          for(const [k,x,y] of L)try{s.edificio(pr,k,Math.round(a.cx+x-1),Math.round(a.cy+y-1),true)}catch(e){er.push(k+e.message)}
          ['aldeano','lancero','tirador','ligera','pesada','elite','asedio'].forEach((u,i)=>{for(let j=0;j<2;j++)try{s.unidad(pr,u,a.cx+3+j*.9-i*.8+2,a.cy+3.2+i*.8+j*.2-2);}catch(e){er.push(u+e.message)}});RQ.UI.centra(a.cx,a.cy+.5);return er.join()}""",bando))
        pg.wait_for_timeout(1300);pg.screenshot(path=D+f'juego_{bando}.png')
    print(er);b.close()
