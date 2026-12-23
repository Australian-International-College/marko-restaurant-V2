// Marko's Restaurant: the one description of the place that every view draws from.
// Metres. x runs away from the service corridor towards the front door, z runs away from the logo wall.
// Outline traced from the evacuation diagram on the wall (read as 1:200) and checked against the photos.
window.PLACE = (() => {
  const H = 3.0;

  // Walls: [x1,z1,x2,z2,material,{y0,y1,t}]
  const walls = [
    // party wall, logo wall
    [19.5,0,16.2,0,'wood'],[16.2,0,9,0,'tile'],[9,0,5.2,0,'paint'],
    // front door face
    [19.5,0,19.5,.35,'tile'],[19.5,.35,19.5,2.05,'frame',{y0:2.45}],[19.5,2.05,19.5,2.75,'tile'],
    [19.5,2.75,19.5,5.85,'tile',{y1:1.0}],[19.5,2.75,19.5,5.85,'blue',{y0:2.3}],[19.5,5.85,19.5,6.4,'tile'],
    // coffee bar end wall and the doorway into the main room
    [19.5,6.4,16.8,6.4,'tile'],[16.8,6.4,16.5,6.4,'tile'],
    // main room street side
    [16.8,6.4,16.8,7.2,'tile'],[16.8,7.2,16.8,8.5,'tile',{y1:.75}],[16.8,7.2,16.8,8.5,'tile',{y0:2.35}],
    [16.8,8.5,16.8,9.7,'tile'],[16.8,9.7,16.8,12.1,'tile',{y1:.75}],[16.8,9.7,16.8,12.1,'tile',{y0:2.35}],
    [16.8,12.1,16.8,13.8,'tile'],[16.8,13.8,15.4,16.2,'tile'],[15.4,16.2,14.2,17.95,'tile'],
    [14.2,17.95,13.7,17.95,'tile'],[13.7,17.95,11.8,17.95,'tile',{y1:.95}],[13.7,17.95,11.8,17.95,'black',{y0:2.35}],
    [11.8,17.95,11.4,17.95,'tile'],
    // lobby doors, set back beside the bar (from the video frames: the bar and the doors face the same way)
    [4.94,15.4,4.94,17.42,'tile',{y0:2.28}],[4.94,15.4,4.94,15.54,'tile'],[4.94,17.3,4.94,17.42,'tile'],[4.94,15.34,5.8,15.34,'marbleWall'],
    [7.62,17.95,7.8,17.95,'tile'],
    // the room behind the bar
    [3.1,15.34,4.94,15.34,'black'],[3.1,12.05,3.1,15.34,'black'],
    // kitchen side
    [5.79,6.94,5.79,9.4,'purple'],[5.79,9.4,5.79,11.49,'wood',{y0:2.2}],
    [5.2,6.94,8.6,6.94,'wood'],[5.2,0,5.2,1.1,'paint'],[5.2,1.1,5.2,2.3,'paint',{y0:2.2}],[5.2,2.3,5.2,6.94,'paint'],
    // function room
    [3.0,18.1,7.8,18.1,'blue'],[3.0,18.1,3.0,24,'blue'],[3.0,24,-2,24,'blue'],[-2,24,-2,30,'stone'],
    [-2,30,2,30,'blue',{y1:.75}],[-2,30,2,30,'blue',{y0:2.55}],[2,30,2.1,28.8,'blue'],[2.1,28.8,5.1,28.8,'blue'],
    [5.1,28.8,7.1,26.6,'blue'],[7.1,26.6,8.35,25.6,'blue'],[8.35,25.6,8.2,22,'blue'],
    [8.2,22,11.2,22.4,'stone'],[11.2,22.4,12.8,21.3,'oak'],[12.8,21.3,11.9,20.9,'blue'],[11.9,20.9,11.9,18,'stone'],
  ].filter(w => Math.hypot(w[2]-w[0], w[3]-w[1]) > .02);

  // Glass: [x1,z1,x2,z2,y0,y1,panels]
  const glass = [
    [19.5,.35,19.5,1.35,0,2.45,1],[19.5,1.35,19.5,2.05,0,2.45,1],
    [19.5,2.75,19.5,5.85,1.0,2.3,4],
    [4.94,15.54,4.94,17.3,0,2.28,2,'steel'],
    [8.65,17.95,11.4,17.95,0,2.6,4],
  ];

  // Solid blocks that belong to the building: [x,z,w,d,h,material,rot,y0]
  const blocks = [
    [12.6,6.3,3.2,.95,H,'tile'],          // picture wall
    [13.9,12.4,1.4,1.1,H,'tile'],         // main column
    [7.52,12.0,.84,1.02,H,'tile'],        // menu pillar
    [5.4,11.77,3.4,.56,H,'tile'],         // wall behind the fridge
    [6.1,12.415,.2,.73,H,'barwood'],      // panel at the end of the bar
    [6.31,17.7,2.62,.54,H,'tile'],        // tiled wall between the lobby doors and the function room
    [7.95,21.95,.5,.5,H,'stone'],         // sandstone column by the screen
    [5.98,15.15,.44,.5,H,'barwood'],      // bar post
  ];

  // Built-in joinery. Stays when the room is cleared.
  const fixed = [
    // coffee bar
    {n:'Order counter',x:18.15,z:2.95,w:2.35,d:.75,h:1.08,m:'quartz'},
    {n:'Street-side bench',x:19.05,z:4.75,w:.68,d:2.6,h:.92,m:'wood',top:'quartz'},
    {n:'Sink bench',x:16.95,z:4.9,w:.62,d:2.4,h:.92,m:'wood',top:'quartz'},
    {n:'Planter wall',x:16.52,z:4.7,w:.14,d:2.9,h:1.1,m:'quartz'},
    // front dining
    {n:'Blue bench seat',x:12.6,z:.38,w:7.0,d:.6,h:.46,m:'blueLeather'},
    {n:'',x:12.6,z:.14,w:7.0,d:.14,h:1.05,m:'blueLeather'},
    // bar
    {n:'Bar',x:5.97,z:13.84,w:.46,d:2.12,h:1.05,m:'barwood',top:'barTop'},
    {n:'Drinks fridge',x:6.76,z:12.37,w:.68,d:.62,h:2.12,m:'black'},
    {n:'Service shelf',x:8.15,z:12.05,w:.42,d:.92,h:.97,m:'barwood'},
    // service
    {n:'Service counter',x:6.0,z:5.6,w:1.5,d:.7,h:1.05,m:'wood',top:'quartz'},
    // stage
    {n:'Stage',x:11.95,z:16.9,w:3.5,d:1.9,h:.38,m:'stage'},
    // function room
    {n:'Banquette',x:3.42,z:21.7,w:.7,d:3.6,h:.46,m:'redLeather'},
    {n:'',x:3.13,z:21.7,w:.12,d:3.7,h:1.05,m:'white'},
    {n:'Buffet cabinets',x:5.83,z:27.42,w:2.9,d:.5,h:.9,m:'maroon',rot:47.7},
    {n:'Buffet cabinets',x:7.48,z:25.87,w:1.35,d:.5,h:.9,m:'maroon',rot:38.7},
    {n:'',x:3.5,z:28.68,w:2.7,d:.2,h:1.0,m:'ledge'},
    {n:'Cabinets',x:-1.72,z:27.3,w:.5,d:4.2,h:.92,m:'maroon'},
    {n:'Tall cupboard',x:-1.72,z:24.6,w:.5,d:1.1,h:2.3,m:'maroon'},
  ];

  // Loose furniture. t: table [x,z,w,d,top,[n,s,e,w] chairs,chair style,rot]
  const tables = [
    // front dining, bench side
    [10.0,1.12,.8,.75,'marble',[0,1,0,0],'k'],[11.45,1.12,1.5,.75,'marble',[0,2,0,0],'k'],
    [13.25,1.12,1.5,.75,'marble',[0,2,0,0],'k'],[15.05,1.12,1.5,.75,'marble',[0,2,0,0],'k'],
    [12.9,4.55,2.5,.75,'marble',[3,3,0,0],'k'],[10.15,2.6,.85,1.2,'marble',[0,0,2,2],'k'],
    [8.05,5.0,.95,1.15,'amber',[0,0,1,2],'k'],
    [7.55,.9,1.2,.75,'marble',[0,2,0,0],'w'],
    // main room, street end
    [12.85,8.15,2.4,.8,'marble',[3,3,0,0],'w'],[12.85,10.35,2.4,.8,'marble',[3,3,0,0],'w'],
    [15.7,7.9,.8,1.2,'cream',[0,0,0,2],'w'],[15.7,10.9,.8,1.2,'amber',[0,0,0,2],'w'],
    // long communal table
    [10.6,10.3,.85,5.6,'amber',[0,0,10,10],'w'],
    // kitchen end
    [8.3,7.75,.78,1.15,'marble',[0,0,2,2],'w'],[8.3,9.45,.78,1.2,'marble',[0,0,2,2],'w'],
    [6.4,7.78,.65,.65,'marble',[1,1,0,0],'w'],[6.4,9.35,.65,.65,'marble',[1,1,0,0],'w'],
    // around the column and stage
    [14.0,14.15,.75,1.1,'cream',[0,1,1,0],'w'],[15.55,14.55,.85,1.3,'cream',[1,0,0,1],'w'],
    [12.55,12.3,.7,.7,'marble',[0,1,0,0],'w'],[9.78,15.25,1.04,1.43,'slat',[0,0,2,2],'w'],[9.45,17.0,1.1,.76,'marble',[2,2,0,1],'w'],
    // bar side
    [6.85,15.05,1.22,.76,'marble',[2,2,0,0],'w'],[7.92,12.93,.64,.8,'marble',[0,0,1,1],'w'],
    // function room
    [9.6,20.1,1.1,2.5,'stoneTop',[0,0,4,4],'k',-12],[4.35,21.6,.75,3.4,'marble',[0,0,5,0],'k'],
    [2.05,26.75,5.1,.85,'marble',[7,7,0,1],'k',4],
  ];
  const rounds = [[12.35,14.75,1.35,6]];
  // single seats: [x,z,rot,style]  rot 0 has its back to +z
  const seats = [
    [16.55,.55,180,'s'],[17.2,.55,180,'s'],[17.85,.55,180,'s'],
    [9.1,18.5,180,'q'],[9.72,18.5,180,'q'],[10.34,18.5,180,'q'],[10.96,18.5,180,'q'],
    [7.5,23.1,100,'arm'],[7.55,24.1,100,'arm'],[7.35,25.0,120,'arm'],
    [-1.3,29.45,0,'k'],[-.75,29.45,0,'k'],[-.2,29.45,0,'k'],[.35,29.45,0,'k'],[.9,29.45,0,'k'],[1.45,29.45,0,'k'],
    [2.6,28.2,0,'k'],[3.25,28.2,0,'k'],
    [-.6,24.45,180,'k'],[0,24.45,180,'k'],[.6,24.45,180,'k'],
    [6.35,17.1,0,'g'],[6.95,17.1,0,'g'],
  ];

  // Loose things that are neither tables nor chairs, cleared as well.
  const loose = [
    {n:'Mixing desk',x:7.35,z:21.35,w:.85,d:.5,h:.9,m:'white',top:'oak'},
    {n:'Trunk',x:7.25,z:22.35,w:.55,d:.9,h:.48,m:'oak'},
    {n:'Trolley',x:9.2,z:6.2,w:.9,d:.45,h:.95,m:'blackPlastic'},
    {n:'Linen table',x:4.3,z:18.5,w:.6,d:.6,h:.75,m:'cloth'},
    {n:'Black-cloth table',x:-.95,z:24.75,w:.6,d:1.2,h:.75,m:'blackPlastic'},
    {n:'Entry mat',x:18.0,z:1.5,w:2.0,d:1.2,h:.015,m:'rubber',flat:1},
  ];

  // Dropped ceilings with blue sides: [x1,z1,x2,z2,height]
  const drops = [
    [16.5,0,19.5,6.4,2.62],[9,0,16.5,.85,2.62],[9,5.55,16.5,6.95,2.62],[5.2,0,9,7.0,2.5],
    [4.88,15.34,7.7,17.98,2.61],[5.7,12.05,9.44,15.34,2.61],[5.7,11.49,9.44,12.05,2.61],[9.44,11.49,13.2,12.95,2.61],
  ];

  const floorMain = [[19.5,0],[19.5,6.4],[16.8,6.4],[16.8,13.8],[15.4,16.2],[14.2,17.95],[7.62,17.95],[7.62,17.42],[5,17.42],[5,15.4],[3.1,15.4],[3.1,11.5],[5.85,11.5],[5.85,7],[5.2,7],[5.2,0]];
  const floorFn = [[3,18.02],[11.9,18.02],[11.9,20.9],[12.8,21.3],[11.2,22.4],[8.2,22],[8.35,25.6],[7.1,26.6],[5.1,28.8],[2.1,28.8],[2,30],[-2,30],[-2,24],[3,24]];
  // the doorway between the main floor and the function room, so the two floors meet
  const doorway = [[7.8,17.85],[8.65,17.85],[8.65,18.15],[7.8,18.15]];
  const barFloor = [[16.5,0],[19.5,0],[19.5,6.4],[16.5,6.4]];

  const rooms = [
    {id:'entry',s:'Coffee bar',n:'Entry and coffee bar',poly:barFloor,at:[18.1,1.75],look:200,lab:[18.0,3.72]},
    {id:'front',s:'Front dining',n:'Front dining',poly:[[9,0],[16.5,0],[16.5,6.4],[9,6.4]],at:[15.6,2.7],look:268,lab:[12.7,2.45]},
    {id:'service',s:'Service area',n:'Service area',poly:[[5.2,0],[9,0],[9,7],[5.2,7]],at:[8.2,3.4],look:110,lab:[7.0,3.3]},
    {id:'main',s:'Main dining',n:'Main dining room',poly:[[5.85,7],[9,7],[9,6.4],[16.8,6.4],[16.8,13.4],[8.4,13.4],[8.4,11.5],[5.85,11.5]],at:[9.4,8.6],look:118,lab:[14.4,11.3]},
    {id:'bar',s:'Bar',n:'Bar and lobby door',poly:[[5,15.4],[5,17.42],[7.62,17.42],[7.62,17.95],[8.7,17.95],[8.7,12.5],[6.2,12.5],[6.2,15.4]],at:[9.0,13.75],look:270,lab:[7.45,14.75]},
    {id:'stage',s:'Stage',n:'Stage side',poly:[[8.7,13.4],[16.8,13.4],[16.8,13.8],[15.4,16.2],[14.2,17.95],[8.7,17.95]],at:[9.1,14.0],look:118,lab:[11.9,16.2]},
    {id:'shrine',s:'Function room',n:'Function room, near end',poly:[[3,18.02],[11.9,18.02],[11.9,20.9],[12.8,21.3],[11.2,22.4],[8.2,22],[8.3,24],[3,24]],at:[8.3,18.7],look:195,lab:[6.1,20.75]},
    {id:'fn',s:'Function room, far end',n:'Function room, far end',poly:[[3,24],[8.3,24],[8.35,25.6],[7.1,26.6],[5.1,28.8],[2.1,28.8],[2,30],[-2,30],[-2,24]],at:[4.9,25.2],look:252,lab:[1.2,25.45]},
  ];

  // Real photos: [file,x,z,heading,pitch,caption]. Heading 0 faces the logo wall, 90 the front door side.
  const photos = [
    ['0994',18.2,1.9,186,-8,'Coffee bar from the front door'],
    ['0995',17.9,1.85,2,-6,"Marko's logo wall"],
    ['0996',19.1,.95,244,-10,'First look in from the door'],
    ['0997',15.8,2.6,272,-6,'Front dining and the blue bench'],
    ['0998',7.6,3.6,78,-6,'Front dining from the service area'],
    ['1001',6.62,8.3,103,-6,'Main dining from the kitchen end'],
    ['1002',5.88,16.92,56.7,-6.6,'Main dining from the lobby door'],
    ['1003',15.6,14.3,262,-8,'Behind the column, facing the stage'],
    ['1004',15.9,9.6,268,-8,'Main dining from the street window'],
    ['1005',3.7,18.8,111,-9,'Function room from its corner'],
    ['1006',9.6,21.3,316,-10,'Function room, facing the glass doors'],
    ['1007',7.9,18.95,126,-9,'Shrine corner and projector screen'],
    ['1008',6.5,22.3,182,-4,'Function room, armchairs and buffet'],
    ['1009',5.1,25.6,249,-7,'Function room, long table'],
    ['1010',5.4,25.4,348,-6,'Function room, banquette side'],
    ['1011',3.4,28.0,285,-9,'Function room, stone wall'],
    ['1012',-1.3,27.0,74,-10,'Function room from the stone wall'],
    ['1013',18.0,6.1,0,-14,'Behind the coffee bar'],
  ];

  // Where each second of the two walk-through videos was filmed: [second,x,z,heading]
  const walkA = [[0,18.3,1.6,82],[1,18.3,1.5,100],[2,18.3,1.5,172],[3,18.1,1.5,225],[4,17.4,1.7,264],[5,16.3,2.0,272],[7,14.4,2.4,264],[9,12.5,2.9,250],[10,11.7,3.3,235],[12,9.4,4.0,192],[13,9.1,4.6,165],[14,9.7,5.4,135],[16,9.8,6.3,118],[17,9.6,7.0,120],[18,9.5,7.6,215],[19,9.5,8.4,265],[20,9.5,9.2,245],[21,9.5,10.1,205],[23,9.4,11.9,185],[24,9.2,12.8,158],[25,9.1,13.1,125],[26,9.1,13.2,110],[27,9.1,13.4,150],[28.2,9.1,13.5,212],[28.7,9.1,13.6,240],[29.4,9.06,13.68,270],[29.8,9.0,13.8,272],[30.2,8.8,14.2,254],[30.6,8.61,14.62,234],[31,8.56,15.11,214],[31.5,8.51,15.59,188],[32.2,8.35,16.7,182],[33,8.22,17.7,182],[34,8.0,18.6,190],[35,7.2,19.3,215],[36,6.1,19.6,240],[38,6.0,20.6,200],[39,6.0,21.6,186],[40,6.0,22.8,200],[41,6.0,23.8,215],[42,5.9,24.7,232],[43,5.6,25.3,248],[45,3.9,25.5,258],[46,2.6,25.5,264],[47,1.6,25.5,270],[48,.9,25.5,255],[49,.4,25.6,235],[50.4,.4,25.6,212]];
  const walkB = [[0,-.6,27.9,112],[1,-1.0,27.7,88],[2,-1.2,27.0,68],[3,-1.1,26.2,22],[4,-.7,25.7,42],[5,.2,25.4,68],[6,1.2,25.4,84],[7,2.0,25.4,88],[8,3.2,25.3,78],[9,4.2,25.1,55],[10,5.6,24.6,2],[11,5.8,24.0,350],[12,5.9,23.4,350],[13,6.0,22.6,2],[14,6.0,21.6,12],[15,6.0,20.8,25],[16,6.7,20.2,75],[17,7.4,19.5,58],[18,7.8,18.9,35],[19,8.15,18.4,40],[20.2,8.42,17.95,65],[21.2,8.2,17.75,30],[22.2,7.81,17.5,0],[23.2,8.0,17.52,309],[24.5,8.05,16.5,300],[25.7,8.1,15.44,290],[26.7,8.25,14.62,285],[27.7,8.64,13.82,312],[28.2,8.74,13.46,327],[29.2,9.02,12.71,321],[30,9.2,12.1,300],[31,9.4,11.4,275],[32,9.5,10.7,305],[33,9.5,10.0,30],[34,9.5,9.4,95],[35,9.5,8.9,60],[36,9.5,8.3,25],[37,9.6,7.5,8],[38,9.8,6.5,350],[39,9.6,5.4,325],[40,9.1,4.4,350],[41,9.2,3.9,55],[42,9.4,3.9,88],[43,10.2,3.9,100],[44,11.5,3.4,86],[46,13.3,3.0,88],[48,15.1,2.7,94],[49,15.9,2.5,96],[50,16.7,2.2,85],[51,17.2,1.9,120],[52.7,17.7,1.6,166]];

  return {H,walls,glass,blocks,fixed,drops,floorMain,floorFn,doorway,barFloor,rooms,photos,walkA,walkB,
    asis:{tables,rounds,seats,loose,items:[],asis:true}};
})();
