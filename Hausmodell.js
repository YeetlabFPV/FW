// Bauakte 875/1999, Blatt «Fassaden und Schnitt», Schnitt A und Obergeschoss.
// Modellnull entspricht der oberen Geschossebene in Schnitt A (1260,00 m ü. M.).
const houseLevels=Object.freeze({
  width:8.60,depth:9,lowerFloor:-2.80,foundation:-5.97,ridge:4.66,sideRoof:2.72,
  datum:1260
});
// The carport is recessed below the south terrace; its details follow the photos.
const carport={left:4.17,right:11.11,back:7.18,front:11.22,floor:-5.80};

const houseExterior={
 timber:['#65432e','#704b34','#63412d','#795139','#6c4733'],
 course:.195,beam:'#513421',edge:'#916646',rail:'#6d5340',shutters:'#9c3238',
 terracePaving:['#a09688','#9c9185','#a59a8d']
};
function exteriorTimberAt(z){
 const index=Math.floor((z-houseLevels.lowerFloor+1e-6)/houseExterior.course);
 return houseExterior.timber[(index%houseExterior.timber.length+houseExterior.timber.length)%houseExterior.timber.length];
}
function drawUpperBalcony(box,face,zOffset=0){
 const d=houseLevels.depth;
 const {timber,beam,edge,rail}=houseExterior;
 const shell=(x,y,z,w,d,h,color)=>box(x,y,z+zOffset,w,d,h,color);
 shell(.67,d-.02,-.18,7.19,1.36,.18,timber[1]);
 for(let x=.81;x<7.8;x+=.55)shell(x,d-.14,-.30,.12,1.52,.16,beam);
 shell(.65,d+1.29,.88,7.25,.13,.085,edge);
 shell(.65,d+1.31,.12,7.25,.09,.085,beam);
 for(let x=.72;x<7.81;x+=.112){
   const y=d+1.33,low=.18,high=.89;
   const shape=[[x,low],[x+.022,low+.18],[x+.006,low+.37],[x+.025,low+.55],[x+.019,high]];
   for(let i=1;i<shape.length;i++){
     const [a,z]=shape[i-1],[b,h]=shape[i];
     face([[a,y,z+zOffset],[a+.073,y,z+zOffset],[b+.073,y,h+zOffset],[b,y,h+zOffset]],rail);
   }
 }
 for(const x of [.65,7.81])shell(x,d-.04,.08,.085,1.46,.84,beam);
}
function drawWholeHouse(box,face){
  const {width:w,depth:d,lowerFloor:base,foundation,ridge,sideRoof}=houseLevels;
  const {timber:wood,beam,edge,rail:board,shutters:red,course}=houseExterior;
  const glass='#81949d';
  const concrete='#b8b1a2',stone=['#756f65','#817b70','#938b7d','#a49d8e'];
  const roof=['#9a5039','#a15337','#ad5d42','#99513c'];
  const overhang=1.03, slope=Math.tan(34.8*Math.PI/180);
  const roofZ=x=>ridge-slope*Math.abs(x-w/2);
  const shell=(x,y,z,dx,dy,dz,color)=>box(x,y,z,dx,dy,dz,color);
  const panel=(a,b,c,e,color)=>face([a,b,c,e],color);
  // Terrain, retaining wall and supports shown schematically.
  shell(.08,.08,foundation,w-.16,carport.back-.08,base-foundation,stone[1]);
  shell(.08,carport.back,foundation,carport.left-.08,d-.08-carport.back,base-foundation,stone[1]);
  shell(0,0,base-.17,w,d,.19,concrete);

  for(let z=base;z<roofZ(0);z+=course){
    const h=Math.min(.189,roofZ(0)-z);
    const color=wood[Math.round((z-base)/course)%wood.length];
    shell(-.018,0,z,w+.036,d,h,color);
    if(Math.round((z-base)/course)%2===0)
      for(const x of [-.105,w-.12])for(const y of [-.12,d-.105])shell(x,y,z,.225,.225,h,wood[1]);
  }
  // Close both gables with horizontal boards clipped to the roof pitch.
  for(let z=roofZ(0);z<ridge;z+=course){
    const h=Math.min(course,ridge-z),inset=(z-roofZ(0))/slope;
    const topInset=(z+h-roofZ(0))/slope;
    for(const y of [0,d]){
      panel([inset,y,z],[w-inset,y,z],[w-topInset,y,z+h],[topInset,y,z+h],wood[Math.round(z/course)%wood.length]);
    }
  }

  function opening(side,u,z,width,height,{shutters=true,door=false}={}){
    const alongX=side==='south'||side==='north';
    const outward=side==='south'||side==='east'?1:-1;
    const line=side==='south'?d:side==='east'?w:0;
    function trim(a,b,wide,high,offset,depth,color){
      const normal=line+outward*offset-(outward<0?depth:0);
      if(alongX)shell(a,normal,b,wide,depth,high,color);
      else shell(normal,a,b,depth,wide,high,color);
    }
    trim(u-.041,z-.043,width+.082,height+.086,.026,.072,beam);
    trim(u+.038,z+.042,width-.076,height-.084,.104,.015,door?'#87908b':glass);
    trim(u+width/2-.022,z+.038,.044,height-.076,.121,.024,'#cfc4af');
    trim(u,z+height-.055,width,.045,.107,.030,'#cfc4af');
    trim(u-.07,z-.052,width+.14,.052,.098,.095,edge);
    if(shutters)for(const a of [u-.41,u+width+.055]){
      trim(a,z,.35,height,.048,.065,red);
      for(let j=0;j<5;j++)trim(a+.035,z+height-.13-j*.056,.28,.023,.116,.017,'#6a242b');
    }
  }
  // Upper south openings, long balcony and lower window/terrace door follow the elevation.
  opening('south',1.53,.11,1.28,1.42);
  opening('south',4.73,.10,1.26,1.45);
  opening('south',1.28,base+.77,1.19,1.15);
  opening('south',5.12,base+.03,1.32,1.91,{door:true});
  opening('north',1.72,.91,1.15,1.06);
  opening('north',4.17,.02,.9,2.02,{shutters:false,door:true});
  opening('north',5.66,.98,.86,.98,{shutters:false});
  opening('north',4.05,base+.03,.94,2.04,{shutters:false,door:true});
  for(const side of ['east','west']){
    for(const y of side==='east'?[1.87,5.74]:[.78,3.30,6.48])opening(side,y,base+.84,1.17,1.14);
    // Shed-roofed side opening shown high in each roof elevation.
    shell(side==='east'?w-.019:-.019,3.05,roofZ(0)-.02,.038,2.88,sideRoof-roofZ(0)+.02,wood[1]);
    opening(side,3.36,1.73,2.25,.82,{shutters:false});
    const x=side==='east'?w:0,sign=x?1:-1;
    const inside=x-sign*1.6,outside=x+sign*.52,y1=3.05,y2=5.93;
    panel([inside,y1,roofZ(inside)+.06],[outside,y1,sideRoof],[outside,y2,sideRoof],[inside,y2,roofZ(inside)+.06],roof[1]);
    for(const y of [y1,y2])panel([inside,y,roofZ(inside)],[outside,y,sideRoof],[outside,y,roofZ(x)], [x,y,roofZ(x)],wood[2]);
  }
  for(const sign of [-1,1]){
    const tip=w/2+sign*(w/2+overhang);
    const roofPoint=(x,y,offset=0)=>[x,y,roofZ(x)+offset];
    const a=roofPoint(w/2,-.90),b=roofPoint(tip,-.90),c=roofPoint(tip,d+1.36),e=roofPoint(w/2,d+1.36);
    panel(a,b,c,e,roof[1]);
    panel(roofPoint(w/2,-.90,-.14),roofPoint(w/2,d+1.36,-.14),roofPoint(tip,d+1.36,-.14),roofPoint(tip,-.90,-.14),beam);
    for(const y of [-.90,d+1.36])panel(roofPoint(w/2,y,-.18),roofPoint(tip,y,-.18),roofPoint(tip,y,.035),roofPoint(w/2,y,.035),edge);
    for(let u=.0;u<Math.abs(tip-w/2);u+=.29){
      const x=w/2+sign*u,end=w/2+sign*Math.min(u+.056,Math.abs(tip-w/2));
      panel(roofPoint(x,-.90,.027),roofPoint(end,-.90,.023),roofPoint(end,d+1.36,.023),roofPoint(x,d+1.36,.027),roof[Math.round(u/.29)%roof.length]);
      const tileEnd=w/2+sign*Math.min(u+.29,Math.abs(tip-w/2));
      for(let y=-.86+(Math.round(u/.29)%2)*.15;y<d+1.30;y+=.30){
        panel(roofPoint(x,y,.031),roofPoint(tileEnd,y,.031),roofPoint(tileEnd,y+.012,.031),roofPoint(x,y+.012,.031),'#8d4935');
      }
    }
  }
  shell(w/2-.047,-.94,ridge,.094,d+2.33,.076,roof[2]);

  drawUpperBalcony(box,face);

  const {left:patioX,right,back,front,floor}=carport;
  const patioW=right-patioX,patioD=front-d+.06,carportDepth=front-back;
  const soffit=base-.29;
  const clearHeight=soffit-floor;
  const white='#dedbd0',whiteEdge='#f0ede4';
  shell(patioX,back,soffit,patioW,carportDepth,.29,whiteEdge);
  shell(patioX,back,floor-.14,patioW,carportDepth+.08,.14,'#9c998e');
  shell(patioX,back-.035,floor,patioW,.115,clearHeight,white);
  for(const x of [patioX+.13,right-.27])shell(x,back,floor,.15,carportDepth-.58,clearHeight,white);

  // Rough natural-stone cheeks at both ends of the entrance.
  for(const x of [patioX,right-.30]){
    shell(x,front-1.48,floor,.30,1.48,clearHeight,'#6c675d');
    for(let row=0;row<Math.ceil(clearHeight/.23);row++){
      const z=floor+row*.23;
      const h=Math.min(.207,soffit-z);
      for(let j=0;j<5;j++){
        const depth=.27+((j+row)%3)*.013;
        const y=front-1.46+j*.286+(row%2)*.025;
        shell(x-.017,y,z,.334,depth,h,stone[(row*3+j)%stone.length]);
      }
      shell(x-.018,front-.016,z,.336,.045,h,stone[(row+1)%stone.length]);
    }
  }
  for(const t of [.37,.64]){
    const x=patioX+patioW*t;
    shell(x-.09,front-.57,floor,.18,.23,clearHeight,whiteEdge);
    if(t>.5)shell(x+.085,front-.36,floor,.074,.074,clearHeight,'#614f45');
  }
  shell(patioX+1.28,back+.087,floor,.81,.036,2.03,'#644139');
  shell(patioX+3.54,back+.088,floor+1.18,.82,.037,.60,edge);
  shell(patioX+3.59,back+.128,floor+1.23,.72,.016,.50,glass);
  shell(patioX+3.93,back+.146,floor+1.22,.037,.018,.52,edge);
  shell(right-1.27,back+.087,floor,.76,.035,2.0,'#756453');
  for(const h of [.31,.58,.85]){
    shell(patioX,d+patioD-.105,base+h,patioW,.083,.13,board);
    shell(patioX+patioW-.1,d-.06,base+h,.085,patioD,.13,board);
  }
  for(const x of [patioX,6.20,8.48,patioX+patioW-.13])shell(x,d+patioD-.15,base,.13,.13,.98,beam);

  // External stair on the north elevation and landing at the upper entrance.
  shell(3.72,-1.02,-.13,1.48,1.02,.13,board);
  for(let i=0;i<15;i++){
    const x=.19+i*.248,z=base+(i+1)*(-base/15);
    shell(x,-1.06,z-.099,.25,.92,.099,board);
    if(i%3===0)shell(x,-1.07,z,.078,.078,.93,beam);
  }
  panel([.19,-1.07,base+.83],[3.94,-1.07,.89],[3.94,-1.07,.99],[.19,-1.07,base+.93],beam);
}

// The roof in the supplied aerial view anchors the local coordinates (south = +y).
// Neighbour footprints, road alignment and local grades are interpreted from photos.
function drawMuldainSite(box,face){
  const height=(x,y)=>{
    const grade=y<4 ? -1.50-.18*y : -2.22-.28*(y-4);
    const hillside=.038*(4.3-x);
    const local=grade+hillside+.20*Math.sin(x*.17)*Math.sin(y*.19);
    const padDist=Math.max(carport.left-x,x-carport.right,0);
    const approach=Math.max(0,1-padDist/2.1)*Math.max(0,1-Math.max(carport.front-y,y-13.3,0)/2.2);
    const driveway=carport.floor+Math.max(0,y-carport.front)*.21;
    return y>=9?local+(Math.min(local,driveway-.12)-local)*approach:local;
  };
  const grass=['#717d50','#798451','#7c8856','#788052','#818958','#758053'];
  const xs=[-36,-31,-26,-21,-16,-11,-6,-3,0,carport.left,4.3,8.6,carport.right,11.5,13.2,15,20,25,30,36,43];
  const ys=[-33,-27,-21,-15,-9,-4,0,4.5,9,carport.front,12,13.3,15,18,22,27,33,40,48];
  const surface=(x,y,offset=0)=>[x,y,height(x,y)+offset];
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
    const a=xs[i-1],b=xs[i],c=ys[j-1],d=ys[j];
    if(a>=0&&b<=8.6&&c>=0&&d<=9)continue;
    if(a>=carport.left&&b<=carport.right&&c>=9&&d<=carport.front)continue;
    face([surface(a,c),surface(b,c),surface(b,d),surface(a,d)],grass[(i*13+j*19)%grass.length]);
  }

  const apronEnd=[13.8,11.97];
  face([[carport.left,carport.front,carport.floor],[carport.right,carport.front,carport.floor],
    surface(carport.right+.34,apronEnd[1],.13),surface(carport.left-.63,apronEnd[0],.13)],'#a5a397');

  function road(centres,width){
    const points=[];
    for(let i=0;i<centres.length-1;i++){
      const a=centres[i],b=centres[i+1];
      const parts=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.05);
      for(let j=0;j<parts;j++)points.push([a[0]+(b[0]-a[0])*j/parts,a[1]+(b[1]-a[1])*j/parts]);
    }
    points.push(centres.at(-1));
    const edge=(point,i,distance)=>{
      const before=points[Math.max(0,i-1)],after=points[Math.min(i+1,points.length-1)];
      const dx=after[0]-before[0],dy=after[1]-before[1],length=Math.hypot(dx,dy);
      return surface(point[0]-dy*distance/length,point[1]+dx*distance/length,.17);
    };
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      for(const [lo,hi,finish] of [[-width/2-.25,-width/2,'#a29d84'],[-width/2,width/2,'#807f75'],[width/2,width/2+.25,'#a29d84']]){
        face([edge(a,i-1,lo),edge(b,i,lo),edge(b,i,hi),edge(a,i-1,hi)],finish);
      }
    }
  }
  // Voa Pardeala wraps past the lower terrace, then climbs towards Voa da Dal.
  road([[-34,13],[-29,17],[-21,17.5],[-12,15.7],[-4,15.2],[3.5,14.4],[9,12.3],[15,7.4],[22,1.8],[28,-3],[35,-10]],3.25);
  road([[22,43],[27,33],[32,22],[34,12],[35,3],[35,-10],[40,-27]],4.25);
  road([[-29,17],[-32,10],[-32,3],[-27,-3],[-20,-8],[-13,-10]],2.75);

  function neighbour({x,y,w,d,angle,wall,roof,h,rise,hip=0,panels=false,shutters=false}){
    const z=height(x,y)-.67,c=Math.cos(angle),s=Math.sin(angle);
    const point=(u,v,h)=>[x+(u-w/2)*c-(v-d/2)*s,y+(u-w/2)*s+(v-d/2)*c,z+h];
    const panel=(coords,color)=>face(coords.map(p=>point(...p)),color);
    const a=[0,0],b=[w,0],c1=[w,d],e=[0,d];
    for(const [start,end] of [[a,b],[b,c1],[c1,e],[e,a]]){
      panel([[...start,0],[...end,0],[...end,h],[...start,h]],wall);
      panel([[...start,0],[...end,0],[...end,.50],[...start,.50]],'#9d9786');
    }
    const p=[hip,d/2,h+rise],q=[w-hip,d/2,h+rise];
    const A=[-.32,-.32,h],B=[w+.32,-.32,h],C=[w+.32,d+.32,h],D=[-.32,d+.32,h];
    panel([A,B,q,p],roof);
    panel([D,p,q,C],roof);
    panel([A,p,D,D],hip?roof:wall);
    panel([B,C,q,q],hip?roof:wall);
    const roofPoint=(u,v)=>[u,v,h+rise*(v+.32)/(d/2+.32)+.047];
    if(panels)for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      const u=1.05+i*.83,v=.16+j*1.30;
      panel([roofPoint(u,v),roofPoint(u+.77,v),roofPoint(u+.77,v+1.23),roofPoint(u,v+1.23)],'#303b4d');
    }
    if(shutters)for(const u of [-.015,w+.015]){
      for(const [v,low,ww,hh] of [[d*.31,h*.76,.51,.62],[d*.56,h*.39,.69,.80]]){
        panel([[u,v,low],[u,v+ww,low],[u,v+ww,low+hh],[u,v,low+hh]],'#4b4c45');
      }
    }
    for(const v of [-.013,d+.013])for(const u of [w*.22,w*.62])for(const floor of [.32,.71]){
      const low=h*floor,right=u+1.16;
      panel([[u,v,low],[right,v,low],[right,v,low+.99],[u,v,low+.99]],'#465352');
      if(shutters)for(const offset of [-.35,1.16]){
        const vv=v+(v<0?-.017:.017);
        panel([[u+offset,vv,low],[u+offset+.34,vv,low],[u+offset+.34,vv,low+.99],[u+offset,vv,low+.99]],'#534439');
      }
    }
  }
  neighbour({x:-13.1,y:9.2,w:12.3,d:9.1,angle:-.57,wall:'#eeebdf',roof:'#858582',h:5.6,rise:2.45,hip:2.3,shutters:true});
  // In the terrace video the opposite house's ridge sits above eye level.
  neighbour({x:19.5,y:18.5,w:13.4,d:12.1,angle:-.58,wall:'#eeebe1',roof:'#5a5451',h:7.7,rise:2.8,hip:2.15,panels:true,shutters:true});
  neighbour({x:.4,y:28.5,w:9.0,d:6.6,angle:1.21,wall:'#79644d',roof:'#a09a8c',h:3.2,rise:1.55});
  neighbour({x:-16.0,y:-14.0,w:11.9,d:10.3,angle:-.48,wall:'#d6ccbd',roof:'#8a7967',h:5.6,rise:2.4,shutters:true});

  // Low stone wall along the lawn above the downhill road bend.
  const wall=[[-1.9,12.8],[.7,13.1],[3.75,12.5]];
  for(let i=1;i<wall.length;i++){
    const a=wall[i-1],b=wall[i],pieces=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.48);
    for(let j=0;j<pieces;j++)for(let row=0;row<4;row++){
      const point=t=>surface(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.1+row*.27);
      const p=point(j/pieces),q=point((j+.98)/pieces);
      const finish=['#a59b89','#928b7e','#b2a995','#807b70'][(i+j*3+row)%4];
      face([p,q,[q[0],q[1],q[2]+.26],[p[0],p[1],p[2]+.26]],finish);
    }
  }
  // Planting on the west side and smaller shrubs by the wall.
  function planting(x,y,h,r){
    const z=height(x,y);
    box(x-.055,y-.055,z,.11,.11,h*.67,'#67503b');
    const leaves=['#566b3e','#667848','#778448','#696f38','#849255'];
    for(let layer=0;layer<4;layer++){
      const radius=r*(layer===0?.50:layer===3?.56:1);
      const bottom=z+h*(.26+layer*.135),top=bottom+h*.25;
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9,b=(i+1)*2*Math.PI/9;
        face([[x+radius*Math.cos(a),y+radius*Math.sin(a),bottom],
          [x+radius*Math.cos(b),y+radius*Math.sin(b),bottom],
          [x+.55*radius*Math.cos(b+.19),y+.55*radius*Math.sin(b+.19),top],
          [x+.55*radius*Math.cos(a+.19),y+.55*radius*Math.sin(a+.19),top]],leaves[(i+layer)%leaves.length]);
      }
    }
  }
  planting(-3.2,3.1,3.5,1.3);
  planting(1.2,10.9,1.65,.77);
  planting(2.8,11.35,1.23,.66);
}
