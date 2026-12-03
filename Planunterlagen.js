/* Orthographic drawings from the same geometry used by the 3D viewer. */
function openPlanSheets(project){
  const view=document.querySelector('#plan-sheets');
  const pages=view.querySelector('.sheet-pages');
  const selectedSheet=view.querySelector('[aria-current="true"]')?.dataset.sheet??'grundriss';
  pages.replaceChildren();
  view.querySelector('.sheet-variant').textContent=[project.label,project.design].filter(Boolean).join(' · ');
  function sheet(id,number,title,scale){
    const page=document.createElement('article');
    page.className='sheet-page';
    page.dataset.sheet=id;
    const heading=document.createElement('header');
    heading.className='sheet-heading';
    heading.innerHTML=`<div><span>Muldain · Wohnungsumbau · Vorprojekt</span><h2>${title}</h2></div>
      <div>${number} · A3 quer · ${scale}<br>${new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich'}).format(new Date())}</div>`;
    const variant=document.createElement('p');
    variant.className='sheet-meta';
    variant.textContent=[project.label,project.design,'Masse in cm, falls nicht anders angegeben'].filter(Boolean).join(' · ');
    const grid=document.createElement('div');
    grid.className='sheet-grid';
    page.append(heading,variant,grid);
    pages.append(page);
    return grid;
  }
  const floorGrid=sheet('grundriss','P01',project.existingPlan?'Bestandsgrundriss':'Umbaugrundriss','1:50');
  const kitchenGrid=sheet('kueche','P02','Küche','1:25 / 1:20');
  const bathGrid=sheet('bad','P03','Bad','1:20');
  const facadeGrid=sheet('fassaden','P04','Fassaden · Bestand','1:100');
  const cm=m=>`${new Intl.NumberFormat('de-CH',{maximumFractionDigits:1}).format(Math.round(m*1000)/10)} cm`.replace('.',',');
  const wallAt=(walls,x,y)=>walls.some(w=>w.z<1.2&&w.z+w.h>1.2&&x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.d);
  const {slab,tap}=project;
  const opening=project.walls.find(wall=>wall.name==='Rechts_Oeffnung_0_Bruestung');
  const tapInOpening=tap&&tap.y>opening.y&&tap.y<opening.y+opening.d;
  const cutY=tapInOpening?tap.y:opening.y+opening.d/2;
  const separateTapCut=tap&&tap.y>=opening.y+opening.d&&tap.x>7.72;

  function drawingFigure(grid,title,scale,bounds,projection,markup,note){
    const [left,top,width,height]=bounds;
    const figure=document.createElement('figure');
    figure.className='sheet-figure';
    if(projection.sectionId)figure.id='schnitt-'+projection.sectionId;
    const heading=document.createElement('h3');
    heading.textContent=`${title} · 1:${scale}`;
    const drawing=document.createElement('div');
    drawing.className='sheet-drawing';
    drawing.style.setProperty('--drawing-width',`${1000*width/scale}mm`);
    const img=document.createElement('img');
    img.alt='';
    img.src=renderPlanDrawing(grid===facadeGrid?project.house:project,bounds,projection);
    drawing.append(img);
    drawing.insertAdjacentHTML('beforeend',`<svg viewBox="${left} ${top} ${width} ${height}" role="img" aria-label="${title}">
      ${markup}${width>=1.4?`<path class="sheet-rule" d="M${left+.13} ${top+height-.065}h1m-1 -.04v.08m1 -.08v.08"/>
      <text x="${left+.63}" y="${top+height-.115}">1 m</text>`:''}</svg>`);
    const caption=document.createElement('figcaption');
    caption.textContent=note;
    figure.append(heading,drawing);
    if(note)figure.append(caption);
    grid.append(figure);
  }
  function measure(x1,y1,x2,y2,label){
    const horizontal=y1===y2;
    const ticks=horizontal?'v.09':'h.09';
    const ox=horizontal?0:-.045,oy=horizontal?-.045:0;
    return `<path class="sheet-rule" d="M${x1} ${y1}L${x2} ${y2} M${x1+ox} ${y1+oy}${ticks} M${x2+ox} ${y2+oy}${ticks}"/>
      <text x="${(x1+x2)/2+(horizontal?0:.33)}" y="${(y1+y2)/2-.075}">${label}</text>`;
  }

  let phase='';
  if(!project.existingPlan){
    const walls=[...project.walls,...project.referenceWalls].filter(w=>w.z<1.2&&w.z+w.h>1.2);
    const edges=axis=>[...new Set(walls.flatMap(w=>[w[axis],w[axis]+w[axis==='x'?'w':'d']]).map(n=>Number(n.toFixed(5))))].sort((a,b)=>a-b);
    const xs=edges('x'),ys=edges('y');
    for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
      const x=xs[i-1],y=ys[j-1],w=xs[i]-x,d=ys[j]-y;
      const before=wallAt(project.referenceWalls,x+w/2,y+d/2);
      const after=wallAt(project.walls,x+w/2,y+d/2);
      if(before!==after)phase+=`<rect class="${after?'sheet-new':'sheet-demolition'}" x="${x}" y="${y}" width="${w}" height="${d}"/>`;
    }
  }
  const planBounds=[-.37,-.75,9.35,10.27];
  const planProjection={axes:[0,1,2],range:[0,1.26]};
  const sectionMarker=(y,id,end=8.68)=>`<a href="#schnitt-${id}" data-section="${id}" aria-label="Zu Schnitt ${id} auf Blatt P02">
    <path class="sheet-cut-hit" d="M5.32 ${y}H${end+.16}"/><path class="sheet-cut" d="M5.32 ${y}H${end}"/>
    <text x="${end+.09}" y="${y+.04}">${id}</text></a>`;
  const overall=measure(0,-.32,slab.w,-.32,'8,60 m · Altplan')+
    `<g transform="translate(-.16 4.5) rotate(-90)">${measure(-slab.d/2,0,slab.d/2,0,'9,00 m · Altplan')}</g>`+
    sectionMarker(cutY,'A')+(separateTapCut?sectionMarker(tap.y,'B'):'');
  const roomLabels=[
    [1.85,1.15,'Zimmer Eingang'],[1.7,4.40,'Schlafzimmer 1'],[1.7,7.75,'Schlafzimmer 2'],
    [7.72,.62,'Bad'],[4.58,1.40,'Gang'],[6.50,6.0,'Wohnen'],[7.36,2.76,'Küche']
  ].map(([x,y,label])=>`<text class="sheet-room" x="${x}" y="${y}">${label}</text>`).join('');
  const bedroom=project.bedroomOpening;
  const doorMeasure=measure(bedroom.x-.20,bedroom.y,bedroom.x-.20,bedroom.y+bedroom.d,cm(bedroom.d));
  drawingFigure(floorGrid,'Obergeschoss',50,planBounds,planProjection,phase+overall+roomLabels+doorMeasure,'');
  const notes=document.createElement('div');
  notes.className='sheet-notes';
  notes.innerHTML=`<h3>Legende und Aufmass</h3>
    <ul class="sheet-legend"><li><i class="key-existing"></i>Bestand</li>
      ${phase?'<li><i class="key-demolition"></i>Abbruch</li><li><i class="key-new"></i>Neu</li>':''}</ul>
    <dl>
      <dt>Gemessen</dt><dd>15 cm von der Küchenrückwand bis zur Fensteröffnung.</dd>
      <dt>Altplan · Bauakte 875/1999</dt><dd>Aussenmass 8,60 × 9,00 m. Die Lagen bestehender Türen und Fenster sind aus der Zeichnung abgeleitet. Wandstärken und Öffnungsmasse am Bau prüfen.</dd>
      ${project.hallClearance?`<dt>Entwurf</dt><dd>Die neue Querwand endet ${cm(project.hallClearance)} vor der Zarge von Schlafzimmer 1. Die Lage der Zarge bleibt bestehen.</dd>`:''}
    </dl>
    ${phase?'<p>Die Farben markieren die Änderung der Wände und Öffnungen auf der Schnitthöhe des Grundrisses.</p>':''}
    <p>Schnitt A${separateTapCut?' und B':''} siehe P02 «Küche».</p>
    <p>Für den massstäblichen Druck A3 quer und 100 % wählen.</p>`;
  floorGrid.append(notes);
  let moduleDimensions='';
  if(project.windowModules){
    let start=project.windowModules.start;
    for(const width of project.windowModules.widths){
      moduleDimensions+=measure(start,-.36,start+width,-.36,cm(width));
      start+=width;
    }
  }
  const height=project.height;
  drawingFigure(kitchenGrid,'Grundriss · Küche',25,[5.27,1.32,3.39,3.04],planProjection,
    sectionMarker(cutY,'A',8.48)+(separateTapCut?sectionMarker(tap.y,'B',8.48):'')+
    measure(5.40,1.56,8.41,1.56,cm(8.41-5.40)),
    separateTapCut?`B markiert die Achse der Armatur. Sie liegt im Modell ${cm(tap.y-opening.y-opening.d)} neben der Fensteröffnung. Flügelanschlag und Öffnungsbereich vor Ort prüfen.`:
      'Schnitt A ist im Grundriss markiert. Fensteranschlag und Platz für den Abfallauszug beim Aufmass prüfen.');
  drawingFigure(kitchenGrid,'Hauptzeile',25,[5.20,-2.47,3.39,2.76],
    {axes:[0,2,1],flipV:true,range:project.existingPlan?[3.40,4.075]:[1.72,2.41],order:project.existingPlan},
    measure(5.40,.19,8.41,.19,cm(8.41-5.40)),
    `Ansicht der Hauptzeile ${project.existingPlan?'an der Trennwand zur Stube':'an der Wand zum Bad'}. Breite zwischen den Wandfluchten gemäss Modell.`);
  drawingFigure(kitchenGrid,'Fensterwand',25,[1.63,-2.47,2.63,2.76],
    {axes:[1,2,0],flipV:true,range:[7.72,8.57],order:true},
    measure(opening.y,.16,opening.y+opening.d,.16,cm(opening.d))+
    measure(1.73,-2.31,opening.y,-2.31,'15')+moduleDimensions,
    project.windowModules?'55-cm-Module gemäss Entwurf. Neben den Auszügen liegt der Spülenschrank mit Abfallauszug.':
      'Fensterbreite aus dem Modell. Abstand von der Küchenrückwand zur Öffnung 15 cm gemessen.');
  const detailBounds=[7.70,-1.44,.98,1.73];
  drawingFigure(kitchenGrid,'A · Brüstung',20,detailBounds,
    {axes:[0,2,1],flipV:true,range:[cutY-.010,cutY+.010],section:cutY,sectionId:'A'},
    project.windowWorktopTop?measure(7.99,-project.windowWorktopTop,7.99,0,cm(project.windowWorktopTop)):
      measure(8.06,-opening.h,8.06,0,cm(opening.h)),
    project.windowWorktopTop?`Durchgehende Arbeitsplatte auf ${cm(project.windowWorktopTop)}. Abstand zur Rahmenunterkante im Modell ${cm(project.kitchenWindowFrameBottom-project.windowWorktopTop)}. Rahmenhöhe und Flügelfreigang am Bau prüfen.`:
      `Rohbrüstung auf ${cm(opening.h)} ab Fertigboden gemäss Modell.`);
  if(separateTapCut)drawingFigure(kitchenGrid,'B · Spüle',20,detailBounds,
    {axes:[0,2,1],flipV:true,range:[tap.y-.010,tap.y+.010],section:tap.y,sectionId:'B'},
    measure(7.99,-(project.windowWorktopTop??tap.z),7.99,0,cm(project.windowWorktopTop??tap.z)),
    `Dieselbe Arbeitsplattenhöhe wie in Schnitt A. Raumhöhe im Modell ${cm(height)}.`);
  drawingFigure(bathGrid,'Grundriss · Bad',20,[5.13,-.27,3.57,2.26],planProjection,
    measure(5.40,-.04,8.41,-.04,cm(8.41-5.40))+measure(5.27,.19,5.27,1.61,cm(1.61-.19)),
    'Die Raumabmessungen stammen aus dem Modell. Vorwand, Ablauf und Glasanschluss vor Ort aufnehmen.');
  drawingFigure(bathGrid,'Installationswand · Blick vom Bad zur Küchenwand',20,[-8.65,-2.57,3.47,2.97],
    {axes:[0,2,1],flipU:true,flipV:true,range:[.94,1.69],order:true},
    measure(-8.41,.16,-5.40,.16,cm(8.41-5.40)),
    'Innenansicht gemäss gewählter Ausstattung. Anschlusslagen und Wandaufbauten am Bau prüfen.');

  const {ridge,lowerFloor,foundation,width,depth}=project.house.levels;
  const façadeHeight=ridge-foundation+.84;
  const negativeTop=-ridge-.45;
  function facade(title,horizontalAxis,viewerAtPositive,flipU,extent){
    const depthAxis=horizontalAxis===0?1:0;
    const margin=horizontalAxis===0?1.38:1.65;
    const extension=horizontalAxis===0?2.86:2.36;
    const left=flipU?-extent-extension:-margin;
    const outside=[-1.2,depthAxis===1?depth+3:width+3];
    const dimensionX=flipU?left+.57:left+.37;
    drawingFigure(facadeGrid,title,100,[left,negativeTop,extent+margin+extension,façadeHeight],
      {axes:[horizontalAxis,2,depthAxis],flipU,flipV:true,range:outside,order:!viewerAtPositive},
      measure(dimensionX,-ridge,dimensionX,-lowerFloor,'7,46 m')+
      `<text x="${left+(extent+margin+extension)*.52}" y="${negativeTop+.24}">First 1264,66 m ü. M.</text>`,
      title==='Südfassade'?'Aussenkontur und Höhen nach Bauakte 875/1999. Balkon, Terrasse und Sockel nach Fassadenplan und Fotos angenähert.':'');
  }
  facade('Südfassade',0,true,false,width);
  facade('Nordfassade',0,false,true,width);
  facade('Ostfassade',1,true,true,depth);
  facade('Westfassade',1,false,false,depth);

  function selectSheet(id){
    for(const page of pages.children)page.hidden=page.dataset.sheet!==id;
    for(const button of view.querySelectorAll('button[data-sheet]')){
      if(button.dataset.sheet===id)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
      button.onclick=()=>selectSheet(button.dataset.sheet);
    }
  }
  selectSheet(selectedSheet);
  pages.onclick=event=>{
    const marker=event.target.closest('[data-section]');
    if(!marker)return;
    event.preventDefault();
    selectSheet('kueche');
    const detail=pages.querySelector('#schnitt-'+marker.dataset.section);
    detail.setAttribute('tabindex','-1');
    detail.focus({preventScroll:true});
    detail.scrollIntoView({block:'center'});
  };
  view.querySelector('[data-print]').onclick=()=>{
    const frame=document.createElement('iframe');
    frame.className='sheet-print-frame';
    frame.title='Druckvorschau Planunterlagen';
    frame.onload=async()=>{
      await Promise.all([...frame.contentDocument.images].map(img=>img.decode().catch(()=>{})));
      frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
      frame.contentWindow.print();
    };
    const printable=pages.cloneNode(true);
    for(const page of printable.children)page.hidden=false;
    frame.srcdoc=`<!doctype html><html lang="de"><meta charset="utf-8"><title>Planunterlagen</title>
      <link rel="stylesheet" href="Planunterlagen.css"><body class="plan-print">${printable.innerHTML}</body></html>`;
    document.body.append(frame);
  };
}

function renderPlanDrawing(project,bounds,view){
  const [left,top,width,height]=bounds;
  const [u,v,depth]=view.axes;
  const canvas=document.createElement('canvas');
  const density=330;
  canvas.width=Math.round(width*density);
  canvas.height=Math.round(height*density);
  const context=canvas.getContext('2d');
  context.scale(density,density);
  context.translate(-left,-top);
  const triangles=[],sectionEdges=[];
  const [near,far]=view.range;
  function clip(points,limit,sign){
    const output=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      const aIn=(a[depth]-limit)*sign>=0,bIn=(b[depth]-limit)*sign>=0;
      if(aIn)output.push(a);
      if(aIn!==bIn){
        const t=(limit-a[depth])/(b[depth]-a[depth]);
        output.push(a.map((n,k)=>n+t*(b[k]-n)));
      }
    }
    return output;
  }
  for(const mesh of [project.mesh,project.glass]){
    for(let i=0;i+20<mesh.length;i+=21){
      const points=[0,7,14].map(offset=>mesh.subarray(i+offset,i+offset+3));
      if(points.every(p=>p[depth]<near)||points.every(p=>p[depth]>far))continue;
      if(view.section!==undefined){
        const intersections=[];
        for(let j=0;j<3;j++){
          const a=points[j],b=points[(j+1)%3];
          const aSide=a[depth]-view.section,bSide=b[depth]-view.section;
          if((aSide<0)===(bSide<0))continue;
          const t=aSide/(aSide-bSide);
          intersections.push([a[u]+t*(b[u]-a[u]),-(a[v]+t*(b[v]-a[v]))]);
        }
        if(intersections.length===2)sectionEdges.push(intersections);
      }
      const poly=clip(clip(points,near,1),far,-1);
      if(poly.length<3)continue;
      const xy=poly.map(p=>[view.flipU?-p[u]:p[u],view.flipV?-p[v]:p[v]]);
      if(xy.every(p=>p[0]<left)||xy.every(p=>p[0]>left+width)||xy.every(p=>p[1]<top)||xy.every(p=>p[1]>top+height))continue;
      let area=0;
      for(let j=0;j<xy.length;j++){
        const [x,y]=xy[j],[xx,yy]=xy[(j+1)%xy.length];
        area+=x*yy-y*xx;
      }
      if(Math.abs(area)<.000012)continue;
      const luminance=mesh[i+3]*.2126+mesh[i+4]*.7152+mesh[i+5]*.0722;
      const shade=Math.round(88+165*luminance);
      const color=mesh===project.glass?'#dce3e7':`rgb(${shade},${shade},${shade})`;
      triangles.push({xy,color,z:poly.reduce((sum,p)=>sum+p[depth],0)/poly.length});
    }
  }
  triangles.sort((a,b)=>(view.order?-1:1)*(a.z-b.z));
  for(const {xy,color} of triangles){
    context.beginPath();
    context.moveTo(...xy[0]);
    for(const point of xy.slice(1))context.lineTo(...point);
    context.closePath();
    context.fillStyle=context.strokeStyle=color;
    context.lineWidth=.0025;
    context.fill();
    context.stroke();
  }
  if(view.section!==undefined){
    context.strokeStyle='#46534b';
    context.lineWidth=.009;
    context.beginPath();
    for(const [a,b] of sectionEdges){
      context.moveTo(...a);
      context.lineTo(...b);
    }
    context.moveTo(5.28,-project.height);
    context.lineTo(8.60,-project.height);
    context.stroke();
    context.fillStyle='#354039';
    for(const wall of project.sectionWalls){
      if(view.section>=wall.y&&view.section<=wall.y+wall.d)context.fillRect(wall.x,-wall.z-wall.h,wall.w,wall.h);
    }
    context.fillRect(0,0,project.slab.w,.12);
  }
  if(depth===2){
    context.fillStyle='#354039';
    for(const wall of project.walls){
      if(wall.z<1.2&&wall.z+wall.h>1.2)context.fillRect(wall.x,wall.y,wall.w,wall.d);
    }
    context.lineWidth=.014;
    context.strokeStyle='#76503b';
    for(const {x,y,r,start,end} of project.swings){
      context.beginPath();
      context.arc(x,y,r,start,end,end<start);
      context.lineTo(x,y);
      context.stroke();
    }
  }
  return canvas.toDataURL();
}
