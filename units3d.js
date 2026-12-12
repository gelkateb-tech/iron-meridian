// Iron Meridian — pre-rendered 3D unit sprites.
// Every model is an original design built procedurally from three.js primitives, modelled in metres,
// lit and rendered once per direction/animation frame into a sprite atlas, plus a mask of the
// nation-marked parts so each power's units can be tinted at draw time.
(function(){
  'use strict';
  const T = window.THREE;
  const META = {inf:{dirs:8, frames:8}, at:{dirs:8, frames:8}, tank:{dirs:8, frames:6}, ifv:{dirs:8, frames:2}, art:{dirs:8, frames:4}, sam:{dirs:8, frames:2},
                jet:{dirs:16, frames:2, air:true}, int:{dirs:16, frames:2, air:true}, frig:{dirs:16, frames:1, sea:true}, sub:{dirs:16, frames:1, sea:true}, crui:{dirs:16, frames:1, sea:true},
                heli:{dirs:16, frames:4, air:true}, drone:{dirs:16, frames:1, air:true}, carr:{dirs:16, frames:1, sea:true}, mlrs:{dirs:8, frames:3}, spec:{dirs:8, frames:8}};
  const ALIAS = {para:'inf'};
  const BAKE_SZ = 136;
  let SZ = (window.devicePixelRatio || 1) > 1.3 && (window.innerWidth || 1000) > 820 ? 136 : 112;   // pixels per frame
  /*@TEST*/if (window.__BAKE) SZ = BAKE_SZ;/*@ENDTEST*/   // (the bake page renders at the baked size)
  const cache = {};
  let buildFn = null, mapFn = null;
  // the baked map atlases (assets/units/m-<type>.webp): their crop, ground origin and per-direction model boxes, written by tools/bake-assets.js map
  const MAPMETA = {"sol":{"w":276,"h":288,"ox":124,"oy":179.74,"ppm":82.3179,"air":false,"sea":false,"bb":[[67,22,230,241],[61,19,234,238],[42,23,221,228],[33,34,221,234],[35,34,221,238],[45,17,216,234],[43,6,213,223],[38,3,201,227],[18,9,181,238],[14,21,187,242],[27,31,206,241],[27,27,215,233],[27,21,213,217],[32,22,203,213],[35,31,205,228],[47,30,210,238]]},"reb":{"w":304,"h":298,"ox":130,"oy":174.7,"ppm":87.4387,"air":false,"sea":false,"bb":[[68,10,239,238],[55,8,244,236],[42,14,232,224],[34,24,226,231],[40,41,222,235],[30,32,232,232],[22,22,233,221],[30,12,219,224],[21,9,192,236],[16,10,205,239],[28,4,218,239],[34,11,226,232],[39,12,220,216],[28,12,230,211],[27,20,238,226],[41,19,230,236]]},"sat":{"w":302,"h":316,"ox":128,"oy":193.74,"ppm":85.7668,"air":false,"sea":false,"bb":[[37,38,234,238],[33,37,221,247],[42,40,223,253],[59,20,213,252],[58,7,209,242],[52,4,213,226],[37,9,211,238],[22,24,208,246],[22,45,219,248],[35,38,223,246],[33,31,214,238],[43,23,197,249],[47,22,198,255],[43,32,204,253],[45,32,219,245],[48,38,234,234]]},"ssf":{"w":306,"h":288,"ox":134,"oy":166.13,"ppm":83.0024,"air":false,"sea":false,"bb":[[69,7,249,225],[73,7,246,223],[54,14,227,213],[45,26,239,218],[48,43,237,221],[57,34,223,216],[51,20,221,207],[34,10,216,214],[20,7,199,224],[22,7,195,226],[41,15,214,228],[29,11,223,225],[31,2,220,212],[45,4,211,199],[47,18,217,213],[52,11,234,223]]},"hmv":{"w":334,"h":344,"ox":154,"oy":216.05,"ppm":52.2052,"air":false,"sea":false,"bb":[[15,71,295,261],[12,45,298,281],[23,28,287,293],[53,26,257,299],[91,10,217,295],[52,9,255,299],[21,8,285,293],[10,25,296,281],[13,50,293,261],[10,80,295,281],[21,80,285,294],[52,72,256,302],[91,80,217,295],[52,72,256,302],[23,80,287,294],[13,100,299,281]]},"truck":{"w":400,"h":358,"ox":181,"oy":202.54,"ppm":44.8,"air":false,"sea":false,"bb":[[28,74,342,244],[20,48,349,273],[36,21,331,292],[74,10,292,299],[117,16,245,291],[70,10,288,299],[31,21,326,292],[13,48,342,273],[20,74,334,244],[13,41,342,270],[31,14,326,289],[70,3,289,296],[117,8,245,291],[74,3,292,296],[36,14,331,289],[20,41,349,270]]},"tank":{"w":456,"h":368,"ox":218,"oy":196.39,"ppm":29.9518,"air":false,"sea":false,"bb":[[101,89,423,237],[91,74,409,261],[99,76,366,276],[124,71,315,296],[161,78,275,308],[121,71,312,296],[70,76,337,276],[27,74,345,261],[13,82,335,237],[27,94,345,261],[70,46,337,277],[121,14,312,280],[161,2,275,271],[124,14,315,280],[99,46,366,277],[91,94,409,261]]},"ifv":{"w":386,"h":332,"ox":178,"oy":182.73,"ppm":40.2723,"air":false,"sea":false,"bb":[[18,69,341,228],[14,39,344,256],[28,13,328,273],[64,2,292,278],[111,9,245,268],[65,2,292,278],[28,13,328,273],[12,29,343,256],[15,39,338,228],[12,42,342,251],[29,21,328,269],[65,15,292,284],[112,7,244,281],[64,15,291,284],[28,21,327,269],[14,42,344,251]]},"art":{"w":446,"h":430,"ox":192,"oy":250.73,"ppm":30.4988,"air":false,"sea":false,"bb":[[63,104,357,281],[60,150,353,301],[77,135,325,314],[111,126,277,327],[150,128,237,333],[114,130,273,328],[82,138,307,314],[43,158,324,301],[27,129,321,281],[31,83,324,304],[59,43,307,329],[107,15,273,341],[147,2,234,339],[111,5,270,341],[77,25,302,329],[60,60,341,305]]},"mlrs":{"w":390,"h":346,"ox":180,"oy":196.96,"ppm":43.914,"air":false,"sea":false,"bb":[[30,63,339,238],[25,46,347,265],[40,20,330,284],[75,8,291,289],[123,14,237,284],[70,8,285,290],[30,20,320,284],[13,46,335,265],[21,59,329,238],[13,21,334,264],[30,9,320,281],[70,3,286,287],[123,10,237,283],[75,3,290,287],[40,13,330,281],[25,38,347,264]]},"sam":{"w":428,"h":368,"ox":200,"oy":204.4,"ppm":39.7318,"air":false,"sea":false,"bb":[[37,73,384,244],[35,86,388,278],[58,63,364,302],[101,52,316,315],[146,55,254,315],[84,52,299,315],[36,63,342,302],[12,86,365,278],[16,73,363,244],[12,51,365,272],[36,19,342,292],[84,4,299,304],[146,7,254,303],[102,3,316,304],[58,19,364,292],[35,51,388,272]]},"frig":{"w":418,"h":330,"ox":209,"oy":189.32,"ppm":54.4,"air":false,"sea":true,"bb":[[5,68,413,198],[11,74,397,234],[46,32,353,282],[106,6,290,315],[180,2,238,326],[128,6,312,315],[65,32,372,282],[21,74,407,234],[5,68,413,198],[20,62,407,252],[65,46,372,296],[128,14,312,322],[180,3,238,326],[106,14,290,322],[46,46,353,296],[11,62,397,252]]},"lst":{"w":530,"h":392,"ox":265,"oy":229.34,"ppm":54.4,"air":false,"sea":true,"bb":[[45,126,526,244],[48,81,514,295],[85,36,465,343],[149,9,385,379],[227,4,303,388],[145,22,381,379],[65,59,445,343],[16,106,482,295],[4,126,485,244],[16,107,482,302],[65,49,445,349],[145,12,381,375],[227,4,303,378],[149,13,385,375],[85,49,465,349],[48,107,514,302]]},"sub":{"w":448,"h":348,"ox":225,"oy":194.04,"ppm":51.2,"air":false,"sea":true,"bb":[[4,129,416,203],[21,102,401,238],[68,50,361,282],[140,15,300,312],[192,3,258,322],[150,15,310,312],[89,50,382,282],[49,102,429,238],[34,129,446,203],[49,107,429,245],[89,81,382,297],[150,54,310,332],[192,43,258,344],[140,54,300,332],[68,81,361,297],[21,105,401,245]]},"crui":{"w":502,"h":398,"ox":251,"oy":229.3,"ppm":54.4,"air":false,"sea":true,"bb":[[4,102,493,241],[16,102,475,285],[59,51,422,342],[131,17,345,380],[218,3,284,393],[157,17,371,380],[80,51,443,342],[27,102,486,285],[9,102,498,241],[27,96,486,305],[80,66,443,357],[157,28,371,389],[218,15,284,394],[131,28,345,389],[59,66,422,357],[16,96,475,305]]},"carr":{"w":544,"h":426,"ox":272,"oy":237.66,"ppm":48,"air":false,"sea":true,"bb":[[6,83,538,282],[11,69,518,304],[50,23,470,364],[120,3,416,407],[166,11,361,421],[140,12,452,407],[79,38,515,364],[26,89,541,310],[6,123,538,270],[26,103,533,336],[74,59,494,385],[128,21,424,417],[183,6,378,421],[92,21,404,417],[29,56,465,385],[3,95,518,328]]},"jet":{"w":430,"h":384,"ox":203,"oy":207.61,"ppm":20.8,"air":true,"sea":false,"bb":[[32,96,385,271],[33,87,381,258],[48,43,341,293],[83,13,295,327],[94,3,312,333],[110,13,323,325],[65,43,358,293],[25,87,373,258],[22,96,374,271],[25,110,372,280],[65,73,358,307],[111,41,323,318],[94,42,312,323],[83,41,295,318],[48,73,341,307],[34,110,381,280]]},"int":{"w":410,"h":372,"ox":192,"oy":202.61,"ppm":20.8,"air":true,"sea":false,"bb":[[24,85,374,273],[31,54,361,238],[20,40,321,281],[36,13,264,313],[75,3,309,323],[120,13,348,312],[63,40,364,281],[23,54,353,238],[10,85,360,273],[23,122,353,304],[63,75,364,316],[120,44,348,308],[75,33,309,318],[36,44,264,308],[20,75,321,316],[31,122,361,304]]},"asf":{"w":416,"h":346,"ox":203,"oy":176.67,"ppm":19.2,"air":true,"sea":false,"bb":[[54,57,397,263],[40,42,383,251],[50,37,341,268],[55,18,317,302],[73,10,333,313],[89,18,351,302],[65,37,356,268],[23,42,366,250],[9,57,352,263],[23,69,366,278],[65,48,356,280],[89,14,351,289],[73,4,333,282],[55,14,317,289],[50,48,341,280],[40,69,383,278]]},"bomb":{"w":440,"h":392,"ox":204,"oy":208.82,"ppm":7.9521,"air":true,"sea":false,"bb":[[16,51,386,319],[13,31,373,285],[15,35,333,296],[11,13,328,328],[36,2,372,338],[80,13,397,328],[75,35,393,296],[35,31,395,285],[21,51,392,319],[35,86,395,339],[75,90,393,336],[80,59,397,343],[36,48,372,338],[11,59,328,343],[15,90,333,336],[13,86,373,339]]},"stealth":{"w":556,"h":456,"ox":274,"oy":232.2,"ppm":10.2311,"air":true,"sea":false,"bb":[[199,4,384,432],[120,7,376,403],[48,37,434,347],[11,95,506,300],[7,157,541,306],[42,95,537,300],[114,37,500,347],[172,7,428,403],[164,4,349,432],[173,33,428,428],[114,89,500,398],[42,136,537,341],[7,130,541,278],[11,136,506,341],[48,89,435,398],[120,33,375,428]]},"mpa":{"w":420,"h":356,"ox":204,"oy":184.18,"ppm":10.1972,"air":true,"sea":false,"bb":[[7,46,377,298],[21,53,364,294],[57,40,327,272],[56,13,356,296],[46,4,362,305],[52,13,352,296],[81,40,351,273],[44,53,387,294],[31,46,401,298],[43,50,387,291],[80,67,351,282],[52,39,352,311],[46,29,362,323],[56,39,356,311],[57,67,328,282],[21,50,365,291]]},"awacs":{"w":428,"h":384,"ox":198,"oy":204.78,"ppm":7.8846,"air":true,"sea":false,"bb":[[15,53,375,332],[8,42,362,304],[24,45,324,290],[10,14,337,320],[24,3,372,330],[59,14,386,320],[72,45,372,290],[34,42,388,304],[21,53,381,332],[34,81,388,343],[72,87,372,331],[59,58,386,338],[24,47,372,329],[10,58,337,338],[24,87,324,331],[8,81,362,343]]},"heli":{"w":502,"h":438,"ox":238,"oy":230.76,"ppm":24.3715,"air":true,"sea":false,"bb":[[13,110,360,256],[32,89,352,275],[77,54,360,281],[121,16,354,299],[147,3,329,305],[122,16,355,299],[116,54,401,281],[124,89,448,275],[116,110,463,256],[124,91,444,287],[116,85,399,332],[122,92,355,362],[147,110,329,374],[121,92,354,362],[75,85,360,332],[28,91,352,287]]},"drone":{"w":358,"h":300,"ox":174,"oy":153.63,"ppm":19.2,"air":true,"sea":false,"bb":[[64,3,276,271],[66,13,268,263],[53,41,299,237],[18,43,331,215],[6,39,342,221],[17,41,330,215],[49,41,295,237],[80,13,282,263],[72,3,284,271],[80,12,282,262],[49,37,295,234],[17,65,330,243],[6,59,342,248],[18,65,331,242],[53,37,299,234],[66,12,268,262]]},"sdrone":{"w":350,"h":302,"ox":167,"oy":157.62,"ppm":20.8,"air":true,"sea":false,"bb":[[62,18,271,259],[45,4,263,235],[15,9,241,201],[6,33,284,219],[20,59,314,224],[50,33,328,219],[93,9,319,201],[71,4,288,235],[63,18,272,259],[70,44,289,270],[93,82,319,262],[50,64,328,236],[20,58,314,225],[6,64,284,236],[15,82,241,262],[45,45,264,270]]},"swarm":{"w":308,"h":254,"ox":151,"oy":129.56,"ppm":24,"air":true,"sea":false,"bb":[[107,4,221,235],[64,4,222,223],[27,20,255,202],[6,50,281,176],[6,84,296,175],[21,50,296,176],[47,20,275,202],[80,4,238,223],[81,4,195,235],[80,15,238,235],[47,36,275,218],[21,62,296,188],[6,63,296,154],[6,62,281,188],[27,36,255,218],[64,15,222,235]]},"mot":{"w":358,"h":364,"ox":166,"oy":227.48,"ppm":44.7591,"air":false,"sea":false,"bb":[[19,80,310,270],[14,64,314,280],[13,66,315,290],[18,62,311,297],[29,39,301,302],[45,23,286,305],[66,20,267,309],[88,16,245,309],[104,8,227,308],[88,33,250,309],[66,3,272,309],[46,5,291,305],[31,11,306,302],[21,20,314,297],[17,32,318,290],[18,46,315,280],[22,62,312,270],[18,79,318,279],[17,97,319,287],[21,96,314,294],[31,86,303,299],[46,79,287,305],[66,76,267,308],[88,77,244,307],[104,82,227,305],[82,77,244,307],[59,76,266,308],[41,79,286,305],[26,86,301,299],[18,96,311,294],[15,105,315,287],[17,98,314,279]],"dirs":32},"motr":{"w":358,"h":364,"ox":166,"oy":227.48,"ppm":44.7591,"air":false,"sea":false,"bb":[[19,80,310,270],[14,64,314,280],[13,66,315,290],[18,62,311,297],[29,39,301,302],[45,23,286,305],[66,20,267,309],[88,16,245,309],[104,8,227,308],[88,33,250,309],[66,3,272,309],[46,5,291,305],[31,11,306,302],[21,20,314,297],[17,32,318,290],[18,46,315,280],[22,62,312,270],[18,79,318,279],[17,97,319,287],[21,96,314,294],[31,86,303,299],[46,79,287,305],[66,76,267,308],[88,77,244,307],[104,82,227,305],[82,77,244,307],[59,76,266,308],[41,79,286,305],[26,86,301,299],[18,96,311,294],[15,105,315,287],[17,98,314,279]],"dirs":32},"mots":{"w":90,"h":98,"ox":38,"oy":60.45,"ppm":38.4,"air":false,"sea":false,"bb":[[26,7,66,68],[26,6,66,68],[10,7,66,68],[26,6,66,68],[10,7,66,68],[17,19,68,68],[25,8,67,68],[25,7,67,68],[13,8,67,69],[25,7,67,68],[10,8,67,68],[16,20,67,73],[23,9,64,70],[23,8,64,68],[20,9,64,73],[23,8,64,68],[14,9,64,68],[15,21,62,77],[23,10,58,70],[23,8,58,67],[23,10,58,75],[23,8,58,67],[22,10,58,73],[17,22,53,80],[24,10,50,69],[24,9,50,67],[24,10,50,75],[24,9,50,67],[24,10,50,75],[23,22,52,80],[26,10,50,68],[26,8,50,67],[24,10,54,73],[26,8,50,67],[26,10,50,75],[23,20,55,77],[25,9,50,68],[25,8,50,68],[18,9,62,68],[25,8,50,68],[24,9,56,73],[17,19,57,73],[16,8,51,68],[16,7,51,68],[15,8,66,68],[16,7,51,68],[16,8,63,69],[12,20,60,68],[10,7,50,68],[10,6,50,68],[10,7,66,68],[10,6,50,68],[10,7,66,68],[8,19,59,68],[9,6,51,68],[9,5,51,67],[9,6,63,67],[9,5,51,67],[9,6,66,67],[9,18,60,72],[12,5,52,68],[12,3,52,66],[12,5,56,73],[12,3,52,66],[12,5,62,68],[14,16,61,76],[18,4,53,68],[18,2,53,65],[18,4,53,76],[18,2,53,65],[18,4,55,73],[23,15,59,78],[26,4,52,67],[26,2,52,65],[26,4,52,76],[26,2,52,65],[26,4,52,76],[24,13,53,78],[26,4,50,66],[26,2,50,65],[22,4,52,73],[26,2,50,65],[26,4,50,76],[21,13,53,76],[26,5,51,66],[26,3,51,66],[14,5,58,68],[26,3,51,66],[20,5,52,73],[19,16,59,71],[25,6,60,67],[25,5,60,67],[10,6,61,67],[25,5,60,67],[13,6,60,67],[16,18,64,67]],"frames":6},"unkg":{"w":348,"h":308,"ox":159,"oy":172.51,"ppm":54.4,"air":false,"sea":false,"bb":[[20,41,293,217],[14,31,299,239],[26,13,289,253],[57,2,259,258],[98,6,220,253],[59,2,261,258],[29,13,292,253],[19,31,304,239],[25,41,298,217],[19,33,304,239],[29,16,292,253],[59,6,261,258],[98,10,220,253],[57,6,259,258],[26,16,289,253],[14,33,299,239]]},"unks":{"w":416,"h":326,"ox":208,"oy":182.33,"ppm":54.4,"air":false,"sea":true,"bb":[[5,104,412,192],[9,74,396,227],[44,32,352,276],[104,6,286,308],[178,3,238,319],[130,6,312,308],[64,32,372,276],[20,74,407,227],[4,104,411,192],[19,90,407,246],[64,45,372,290],[130,14,312,315],[178,3,238,319],[104,14,286,316],[44,45,352,290],[9,90,397,246]]},"mcr":{"w":90,"h":98,"ox":37,"oy":61.4,"ppm":38.4,"air":false,"sea":false,"bb":[[27,8,64,69],[27,7,65,69],[9,8,64,69],[27,7,65,69],[9,8,64,69],[16,19,66,69],[25,9,66,69],[25,8,66,69],[12,9,66,70],[25,8,66,69],[9,9,66,69],[15,21,66,74],[23,10,63,71],[23,8,63,69],[19,10,63,74],[23,8,63,69],[13,10,63,69],[14,22,61,78],[22,10,57,71],[22,9,57,68],[22,10,57,76],[22,9,57,68],[21,10,57,74],[16,22,52,80],[23,10,49,70],[23,9,49,68],[23,10,49,76],[23,9,49,68],[23,10,49,76],[22,23,51,80],[25,10,49,68],[25,9,49,68],[22,10,53,74],[25,9,49,68],[25,10,49,76],[22,21,54,78],[24,10,48,69],[24,8,48,69],[17,10,61,69],[24,8,48,69],[23,10,55,74],[16,20,56,74],[15,9,47,69],[15,8,47,69],[14,9,65,69],[15,8,47,69],[15,9,62,70],[11,21,59,69],[9,8,47,69],[9,7,47,69],[9,8,65,69],[9,7,47,69],[9,8,65,69],[8,19,58,69],[8,7,49,69],[8,6,49,68],[8,7,62,68],[8,6,49,68],[8,7,65,68],[8,18,59,73],[11,6,51,69],[11,5,51,67],[11,6,55,74],[11,5,51,67],[11,6,61,69],[13,17,60,77],[17,6,52,69],[17,4,52,66],[17,6,52,77],[17,4,52,66],[17,6,54,74],[22,16,58,79],[25,5,51,68],[25,4,51,66],[25,5,51,77],[25,4,51,66],[25,5,51,77],[23,14,52,79],[25,6,49,67],[25,4,49,66],[21,6,51,74],[25,4,49,66],[25,6,49,77],[20,14,52,76],[26,6,50,67],[26,5,50,67],[13,6,57,69],[26,5,50,67],[19,6,51,74],[18,17,58,72],[27,7,59,68],[27,6,59,68],[9,7,60,68],[27,6,59,68],[12,7,59,68],[16,18,63,68]],"frames":6}};
  if (T) (function(){
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); } catch (e){ return; }
  renderer.setPixelRatio(1); renderer.setSize(SZ, SZ); renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping || 0; renderer.toneMappingExposure = 1.05;

  // ---------- materials (colours authored in sRGB, converted to linear for correct lighting)
  const lin = m => { if (m.color && m.color.convertSRGBToLinear) m.color.convertSRGBToLinear(); return m; };
  const std = (c, r, mt) => lin(new T.MeshStandardMaterial({color:c, roughness:r, metalness:mt}));
  const M = {
    steel: std(0x34383a, 0.5, 0.55), dark: std(0x202321, 0.9, 0.05), rubber: std(0x161716, 0.95, 0),
    glass: std(0x3e5a68, 0.12, 0.5), skin: std(0xb08a68, 0.8, 0), gear: std(0x4a4d3a, 0.88, 0), gearD: std(0x34362b, 0.9, 0),
    deck: std(0x55595a, 0.8, 0.2), haze: std(0x7c8388, 0.7, 0.25), hazeD: std(0x5b6266, 0.75, 0.25), white: std(0xbcbab2, 0.7, 0.05),
    exhaust: new T.MeshBasicMaterial({color:0xffa24a}),
  };
  const isTeam = m => m && m.userData && m.userData.team;
  function team(dark){ const m = std(dark ? 0x75756e : 0x9a9a92, 0.85, 0.05); m.userData.team = true; m.userData.dark = !!dark; return m; }
  function mesh(geo, mat, x = 0, y = 0, z = 0){ const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
  const box = (w, h, d, mat, x, y, z) => mesh(new T.BoxGeometry(w, h, d), mat, x, y, z);
  const cyl = (rt, rb, h, mat, seg = 16) => mesh(new T.CylinderGeometry(rt, rb, h, seg), mat);
  const wheel = (r, wdt, mat, x, y, z) => { const w = cyl(r, r, wdt, mat, 18); w.rotation.z = Math.PI/2; w.position.set(x, y, z); return w; };
  function extrudeSide(points, width, mat){
    // side profile in (z, y), extruded along x by width, centred
    const sh = new T.Shape(); sh.moveTo(points[0][0], points[0][1]); for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], points[i][1]); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:width, bevelEnabled:true, bevelThickness:0.05, bevelSize:0.05, bevelSegments:1});
    g.translate(0, 0, -width/2); const o = mesh(g, mat); o.rotation.y = -Math.PI/2; return o;
  }
  function extrudeTop(points, height, mat, bevel = 0.04){
    const sh = new T.Shape(); sh.moveTo(points[0][0], points[0][1]); for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], points[i][1]); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:height, bevelEnabled:bevel > 0, bevelThickness:bevel, bevelSize:bevel, bevelSegments:1});
    const o = mesh(g, mat); o.rotation.x = Math.PI/2; o.position.y = height; return o;
  }
  function trackRun(x, len, mat){
    // tracked running gear seen from the side: top and bottom track runs, end rollers, seven road wheels
    const g = new T.Group();
    g.add(box(0.62, 0.07, len - 0.6, mat, x, 0.98, 0)); g.add(box(0.62, 0.07, len - 1.1, mat, x, 0.04, 0));
    g.add(wheel(0.36, 0.62, mat, x, 0.6, len/2 - 0.35)); g.add(wheel(0.32, 0.62, mat, x, 0.58, -len/2 + 0.32));
    for (let i = 0; i < 7; i++) g.add(wheel(0.33, 0.5, M.dark, x, 0.36, -len/2 + 0.95 + i*(len - 1.9)/6));
    return g;
  }

  // ---------- models (metres; face +z; y up; ground at y = 0)
  function mbt(){
    const g = new T.Group(), t = team(), td = team(true), L = 7.9;
    for (const sx of [-1.48, 1.48]){ g.add(trackRun(sx, L - 0.3, M.rubber)); g.add(box(0.1, 0.42, L - 1.4, td, sx*1.24, 0.9, 0.1)); }
    g.add(extrudeSide([[-3.95, 0.72], [3.2, 0.72], [3.95, 1.0], [3.55, 1.28], [2.6, 1.55], [-3.85, 1.6]], 3.3, t));
    g.add(box(3.0, 0.3, 0.5, M.dark, 0, 1.25, -3.9));
    const tur = new T.Group(); tur.name = 'turret';
    tur.add(extrudeSide([[-2.3, 0], [0.9, 0], [2.25, 0.18], [1.75, 0.82], [-2.05, 0.9]], 3.1, t));
    tur.add(box(2.4, 0.5, 0.9, M.gearD, 0, 0.45, -2.6));                       // bustle rack
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++){ const sd = cyl(0.07, 0.07, 0.35, M.dark, 8); sd.rotation.x = 1.1; sd.position.set(sx*(1.25 + i*0.12), 0.72, 1.35 - i*0.12); tur.add(sd); }
    const cupola = cyl(0.36, 0.42, 0.28, td); cupola.position.set(-0.75, 1.05, -0.5); tur.add(cupola);
    const sight = box(0.45, 0.32, 0.45, M.dark, 0.85, 1.05, 0.55); tur.add(sight);
    const ant = cyl(0.015, 0.015, 2.0, M.dark, 5); ant.position.set(1.1, 1.8, -1.9); tur.add(ant);
    const gun = new T.Group(); gun.name = 'gun';
    const barrel = cyl(0.085, 0.1, 5.4, M.steel); barrel.rotation.x = Math.PI/2; barrel.position.set(0, 0.42, 4.2); gun.add(barrel);
    const fume = cyl(0.16, 0.16, 0.7, M.steel); fume.rotation.x = Math.PI/2; fume.position.set(0, 0.42, 3.6); gun.add(fume);
    const mant = box(0.9, 0.55, 0.45, td, 0, 0.42, 1.65); gun.add(mant);
    tur.add(gun); tur.position.set(0, 1.62, -0.35); g.add(tur);
    return {g, ext:6.6};
  }
  function ifv(){
    // 8x8 wheeled infantry carrier
    const g = new T.Group(), t = team(), td = team(true);
    for (const sx of [-1.38, 1.38]) for (let i = 0; i < 4; i++) g.add(wheel(0.55, 0.42, M.rubber, sx, 0.55, 2.5 - i*1.55));
    g.add(extrudeSide([[-3.7, 0.65], [3.0, 0.65], [3.75, 1.2], [3.1, 1.85], [-3.6, 2.05]], 2.7, t));
    g.add(box(2.4, 1.0, 0.1, td, 0, 1.4, -3.68));
    const tur = new T.Group(); tur.name = 'turret';
    tur.add(extrudeSide([[-0.9, 0], [0.6, 0], [1.0, 0.25], [0.7, 0.62], [-0.9, 0.65]], 1.7, td));
    const gun = new T.Group(); gun.name = 'gun'; const b = cyl(0.045, 0.05, 2.4, M.steel, 10); b.rotation.x = Math.PI/2; b.position.set(0.25, 0.35, 1.9); gun.add(b); tur.add(gun);
    const atgm = box(0.3, 0.3, 1.2, M.gearD, -0.95, 0.5, 0.1); tur.add(atgm);
    tur.position.set(0, 2.05, 0.4); g.add(tur);
    return {g, ext:6.6};
  }
  function arty(){
    // self-propelled howitzer: tracked chassis, big boxy turret, long gun
    const g = new T.Group(), t = team(), td = team(true), L = 7.4;
    for (const sx of [-1.45, 1.45]){ g.add(trackRun(sx, L, M.rubber)); g.add(box(0.1, 0.4, L - 1.3, td, sx*1.24, 0.9, 0)); }
    g.add(extrudeSide([[-3.7, 0.72], [3.0, 0.72], [3.7, 1.05], [3.2, 1.45], [-3.6, 1.5]], 3.2, t));
    const tur = new T.Group(); tur.name = 'turret';
    tur.add(box(3.0, 1.45, 3.9, t, 0, 0.72, -0.6));
    tur.add(box(3.1, 0.12, 4.0, td, 0, 1.48, -0.6));
    const gun = new T.Group(); gun.name = 'gun';
    const b = cyl(0.11, 0.13, 6.4, M.steel); b.rotation.x = Math.PI/2; b.position.set(0, 0, 3.4); gun.add(b);
    const brake = box(0.42, 0.3, 0.5, M.steel, 0, 0, 6.6); gun.add(brake);
    gun.position.set(0, 0.9, 1.3); gun.rotation.x = -0.42; tur.add(gun);
    tur.position.set(0, 1.5, -0.2); g.add(tur);
    return {g, ext:7.2};
  }
  function sam(){
    const g = new T.Group(), t = team(), td = team(true);
    for (const z of [3.4, 2.0, -1.6, -3.0]) for (const sx of [-1.25, 1.25]) g.add(wheel(0.55, 0.4, M.rubber, sx, 0.55, z));
    g.add(box(2.5, 0.45, 9.6, M.dark, 0, 0.95, 0.1));
    g.add(box(2.6, 1.6, 1.9, t, 0, 1.95, 3.85));
    g.add(box(2.3, 0.7, 0.08, M.glass, 0, 2.25, 4.81));
    const lau = new T.Group(); lau.name = 'gun';
    for (let i = 0; i < 4; i++){ const tube = box(0.62, 0.62, 5.8, td, -0.36 + (i % 2)*0.72, (i >> 1)*0.72, 0); lau.add(tube); lau.add(box(0.56, 0.56, 0.05, M.white, -0.36 + (i % 2)*0.72, (i >> 1)*0.72, 2.92)); }
    lau.position.set(0, 1.9, -1.2); lau.rotation.x = -0.55; g.add(lau);
    const radar = box(1.4, 0.9, 0.12, M.white, 0.6, 3.1, 3.4); radar.rotation.x = -0.3; g.add(radar);
    return {g, ext:7.8};
  }
  function soldier(t, tube){
    const s = new T.Group(), k = 1.16;
    const legL = new T.Group(), legR = new T.Group(); legL.name = 'legL'; legR.name = 'legR';
    for (const L of [legL, legR]){ L.add(box(0.17*k, 0.66*k, 0.2*k, M.gear, 0, -0.33*k, 0)); L.add(box(0.18*k, 0.11*k, 0.28*k, M.dark, 0, -0.66*k, 0.04)); }
    legL.position.set(-0.12*k, 0.72*k, 0); legR.position.set(0.12*k, 0.72*k, 0); s.add(legL, legR);
    s.add(box(0.46*k, 0.6*k, 0.28*k, t, 0, 1.03*k, 0));
    s.add(box(0.5*k, 0.32*k, 0.32*k, M.gearD, 0, 0.98*k, 0));                    // webbing / vest
    s.add(box(0.36*k, 0.44*k, 0.2*k, M.gear, 0, 1.06*k, -0.24*k));
    s.add(mesh(new T.SphereGeometry(0.135*k, 12, 10), M.skin, 0, 1.47*k, 0.02));
    s.add(mesh(new T.SphereGeometry(0.165*k, 12, 8, 0, Math.PI*2, 0, Math.PI/2), team(true), 0, 1.5*k, 0));
    const armR = new T.Group(); armR.name = 'armR'; armR.add(box(0.13*k, 0.52*k, 0.13*k, t, 0, -0.23*k, 0)); armR.position.set(0.3*k, 1.27*k, 0); s.add(armR);
    const armL = new T.Group(); armL.name = 'armL'; armL.add(box(0.13*k, 0.52*k, 0.13*k, t, 0, -0.23*k, 0)); armL.position.set(-0.3*k, 1.27*k, 0); s.add(armL);
    if (tube){ const tb = cyl(0.1, 0.1, 1.3, M.gear, 10); tb.rotation.x = Math.PI/2; tb.position.set(0.22, 1.48*k, 0.05); s.add(tb); }
    else { const rifle = box(0.07, 0.1, 0.95, M.dark, 0.2, 1.08*k, 0.36); rifle.rotation.x = -0.22; s.add(rifle); armR.rotation.x = -0.95; armL.rotation.x = -0.75; }
    return s;
  }
  function mlrs(){
    const g = new T.Group(), t = team(), td = team(true);
    for (const z of [2.2, 0.9, -0.6, -1.9]) for (const sx of [-1.15, 1.15]){ const w = cyl(0.55, 0.55, 0.42, M.rubber, 14); w.rotation.z = Math.PI/2; w.position.set(sx, 0.55, z); g.add(w); const hub = cyl(0.22, 0.22, 0.44, M.gearD, 8); hub.rotation.z = Math.PI/2; hub.position.set(sx, 0.55, z); g.add(hub); }
    g.add(box(2.1, 0.5, 6.0, td, 0, 1.0, 0.1));                                       // chassis
    g.add(extrudeSide([[1.9, 1.25], [3.25, 1.25], [3.25, 2.1], [2.9, 2.75], [1.9, 2.75]], 2.2, t));   // cab
    g.add(box(1.9, 0.5, 0.06, M.glass, 0, 2.35, 2.98));
    const pod = new T.Group(); pod.name = 'pod'; pod.position.set(0, 1.55, -0.9);
    const body = box(1.9, 1.0, 3.2, t, 0, 0.5, 0); pod.add(body);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++){ const tb = cyl(0.17, 0.17, 0.08, M.dark, 10); tb.rotation.x = Math.PI/2; tb.position.set(-0.6 + c*0.6, 0.28 + r*0.46, 1.62); pod.add(tb); }
    const flame = mesh(new T.ConeGeometry(0.35, 1.6, 10), M.exhaust); flame.rotation.x = Math.PI/2; flame.position.set(0, 0.5, -2.1); flame.name = 'flame'; flame.castShadow = false; pod.add(flame);
    g.add(pod);
    return {g, ext:4.6};
  }
  function squad(tube, spec){
    const g = new T.Group(), t = team();
    const spots = tube ? [[-1.1, 0.4], [0.2, -0.6], [1.3, 0.5]] : [[-2.0, 0.6], [-0.9, -0.7], [0.2, 0.5], [1.3, -0.6], [2.3, 0.4]];
    const sp = spec ? [[-1.0, 0.3], [0.1, -0.5], [1.1, 0.4]] : spots;
    sp.forEach(([x, z], i) => { const s = soldier(spec ? team(true) : t, tube && i !== 1); s.position.set(x, 0, z); s.rotation.y = (i % 2 ? 0.25 : -0.2); s.userData.ph = i*1.7; s.name = 'soldier'; if (spec){ s.scale.set(1, 0.9, 1); s.rotation.x = 0.12; } g.add(s); });
    return {g, ext:4.2};
  }
  function jet(kind){
    const g = new T.Group(), t = team(), td = team(true), s = 2.9;          // ~16-18 m long fighter
    const prof = []; for (let i = 0; i <= 14; i++){ const u = i/14; prof.push(new T.Vector2((0.06 + Math.sin(Math.min(1, u*1.6)*Math.PI/2)*0.42*(1 - Math.max(0, u - 0.85)*3))*s, (u - 0.5)*5.6*s)); }
    const fus = mesh(new T.LatheGeometry(prof, 18), t); fus.rotation.x = Math.PI/2; g.add(fus);
    const nose = mesh(new T.ConeGeometry(0.2*s, 0.9*s, 16), M.hazeD); nose.rotation.x = Math.PI/2; nose.position.z = 3.2*s; g.add(nose);
    const can = mesh(new T.SphereGeometry(0.28*s, 16, 10), M.glass); can.scale.set(0.8, 0.62, 2.0); can.position.set(0, 0.36*s, 1.4*s); g.add(can);
    const wing = kind === 'int' ? [[0, 1.3], [3.0, -1.6], [3.0, -2.0], [0, -1.7], [-3.0, -2.0], [-3.0, -1.6]] : [[0, 1.0], [2.9, -0.7], [2.9, -1.3], [0.4, -1.1], [-0.4, -1.1], [-2.9, -1.3], [-2.9, -0.7]];
    g.add(extrudeTop(wing.map(([x, z]) => [x*s, z*s]), 0.12, td));
    g.add(extrudeTop([[0, -1.9], [1.3, -2.8], [1.3, -3.0], [0, -2.8], [-1.3, -3.0], [-1.3, -2.8]].map(([x, z]) => [x*s, z*s]), 0.08, td)).position.y = 0.1;
    for (const sx of kind === 'int' ? [-0.38, 0.38] : [0]){ const fin = extrudeSide([[-2.9, 0], [-1.9, 0], [-2.4, 1.0], [-2.9, 1.05]].map(([z, y]) => [z*s, y*s]), 0.1, t); fin.position.x = sx*s; fin.rotation.z = sx*0.5; g.add(fin); }
    if (kind === 'int'){ for (const sx of [-3.0, 3.0]){ const m = cyl(0.07*s, 0.07*s, 1.3*s, M.white, 8); m.rotation.x = Math.PI/2; m.position.set(sx*s, -0.03*s, -1.3*s); g.add(m); } }
    else { for (const sx of [-1.5, 1.5]){ const bomb = cyl(0.15*s, 0.15*s, 1.0*s, M.dark, 10); bomb.rotation.x = Math.PI/2; bomb.position.set(sx*s, -0.24*s, -0.4*s); g.add(bomb); } }
    const flame = mesh(new T.ConeGeometry(0.24*s, 1.1*s, 12), M.exhaust); flame.rotation.x = -Math.PI/2; flame.position.z = -3.35*s; flame.name = 'flame'; flame.castShadow = false; g.add(flame);
    return {g, ext:9.8, air:true};
  }
  // attack helicopter (~17 m): slim fuselage, stepped tandem canopy, stub wings with pods, tail boom; frames spin the rotor
  function heli(){
    const g = new T.Group(), t = team(), td = team(true), s = 1.6;
    const prof = []; for (let i = 0; i <= 12; i++){ const u = i/12; prof.push(new T.Vector2((0.1 + Math.sin(Math.min(1, u*1.3)*Math.PI*0.5)*0.55*(1 - Math.max(0, u - 0.7)*2.6))*s, (u - 0.5)*5.0*s)); }
    const fus = mesh(new T.LatheGeometry(prof, 16), t); fus.rotation.x = Math.PI/2; fus.scale.set(0.8, 1, 1.15); g.add(fus);
    const can = mesh(new T.SphereGeometry(0.42*s, 14, 10), M.glass); can.scale.set(0.7, 0.75, 2.1); can.position.set(0, 0.42*s, 1.0*s); g.add(can);
    const boom = cyl(0.12*s, 0.24*s, 4.2*s, t, 10); boom.rotation.x = Math.PI/2; boom.position.set(0, 0.2*s, -3.3*s); g.add(boom);
    const fin = extrudeSide([[-5.4, 0], [-4.9, 0], [-5.2, 1.2], [-5.6, 1.25]].map(([z, y]) => [z*s, y*s]), 0.08, td); fin.position.y = 0.15*s; g.add(fin);
    g.add(extrudeTop([[0.0, -4.6], [0.9, -4.9], [0.9, -5.1], [-0.9, -5.1], [-0.9, -4.9]].map(([x, z]) => [x*s, z*s]), 0.06, td)).position.y = 0.3*s;
    g.add(extrudeTop([[0, 0.5], [1.6, 0.2], [1.6, -0.4], [-1.6, -0.4], [-1.6, 0.2]].map(([x, z]) => [x*s, z*s]), 0.08, td)).position.y = -0.1*s;
    for (const sx of [-1.35, 1.35]){ const pod = cyl(0.17*s, 0.17*s, 1.1*s, M.dark, 10); pod.rotation.x = Math.PI/2; pod.position.set(sx*s, -0.3*s, 0); g.add(pod); }
    const mast = cyl(0.1*s, 0.1*s, 0.5*s, M.dark, 8); mast.position.set(0, 0.85*s, 0.1*s); g.add(mast);
    const rotor = new T.Group(); rotor.name = 'rotor'; rotor.position.set(0, 1.1*s, 0.1*s);
    for (let i = 0; i < 4; i++){ const bl = box(0.28*s, 0.04*s, 7.2*s, M.dark, 0, 0, 0); bl.rotation.y = i*Math.PI/2 + Math.PI/4; bl.castShadow = false; rotor.add(bl); }
    const disc = mesh(new T.CircleGeometry(3.6*s, 32), new T.MeshBasicMaterial({color:0x111111, transparent:true, opacity:0.18})); disc.rotation.x = -Math.PI/2; disc.castShadow = false; rotor.add(disc);
    g.add(rotor);
    const tr = box(0.05*s, 0.9*s, 0.12*s, M.dark, 0.18*s, 0.8*s, -5.3*s); tr.name = 'trotor'; g.add(tr);
    return {g, ext:6.6, air:true};
  }
  // recon drone (~11 m span): long straight wings, V-tail, rear pusher prop, sensor ball
  function drone(){
    const g = new T.Group(), t = team(), td = team(true), s = 1.0;
    const prof = []; for (let i = 0; i <= 12; i++){ const u = i/12; prof.push(new T.Vector2((0.08 + Math.sin(Math.min(1, u*2.2)*Math.PI/2)*0.42*(1 - Math.max(0, u - 0.8)*3.5))*s, (u - 0.5)*7.6*s)); }
    const fus = mesh(new T.LatheGeometry(prof, 14), t); fus.rotation.x = Math.PI/2; g.add(fus);
    g.add(extrudeTop([[0, 0.7], [5.6, 0.35], [5.6, -0.15], [0, 0.05], [-5.6, -0.15], [-5.6, 0.35]].map(([x, z]) => [x*s, z*s]), 0.07, td));
    for (const sx of [-1, 1]){ const v = extrudeSide([[-3.6, 0], [-2.8, 0], [-3.5, 1.0], [-3.9, 1.0]].map(([z, y]) => [z*s, y*s]), 0.06, td); v.position.x = sx*0.15*s; v.rotation.z = sx*0.75; g.add(v); }
    const ball = mesh(new T.SphereGeometry(0.28*s, 12, 8), M.glass); ball.position.set(0, -0.32*s, 2.8*s); g.add(ball);
    const prop = box(1.4*s, 0.04*s, 0.12*s, M.dark, 0, 0, -3.9*s); g.add(prop);
    return {g, ext:6.4, air:true};
  }
  function hullShape(L, B){ return [[0, L/2], [B*0.42, L*0.3], [B/2, 0], [B*0.48, -L*0.38], [B*0.38, -L/2], [-B*0.38, -L/2], [-B*0.48, -L*0.38], [-B/2, 0], [-B*0.42, L*0.3]]; }
  function ship(kind){
    // haze-grey hulls; only the funnel band and deck roundel carry the nation colour
    const g = new T.Group(), t = team();
    if (kind === 'sub'){
      const prof = []; for (let i = 0; i <= 14; i++){ const u = i/14; prof.push(new T.Vector2(Math.sin(u*Math.PI)*0.6 + 0.02, (u - 0.5)*8)); }
      const hull = mesh(new T.LatheGeometry(prof, 18), M.dark); hull.rotation.x = Math.PI/2; hull.position.y = 0.2; hull.scale.y = 0.75; g.add(hull);
      g.add(box(0.4, 0.8, 1.3, M.dark, 0, 0.85, 0.9)); g.add(box(0.42, 0.14, 0.5, t, 0, 1.2, 0.9));
      g.add(box(1.6, 0.06, 0.32, M.dark, 0, 1.0, 0.9)); g.add(box(0.06, 0.7, 0.55, M.dark, 0, 0.35, -3.7));
      return {g, ext:5.2, sea:true};
    }
    if (kind === 'carr'){
      // ~300 m carrier: wide flat flight deck with an angled landing strip, starboard island, a few aircraft on deck
      const L = 10.5, B = 1.7;
      const hull = extrudeTop(hullShape(L, B), 0.7, M.hazeD); hull.position.y = 0.55; g.add(hull);
      const deck = extrudeTop([[0, L*0.5], [B*0.95, L*0.36], [B*1.15, -L*0.2], [B*0.9, -L*0.5], [-B*0.95, -L*0.5], [-B*1.05, L*0.05], [-B*0.6, L*0.42]], 0.12, M.deck, 0); deck.position.y = 1.25; g.add(deck);
      const strip = extrudeTop([[-B*0.15, L*0.32], [B*0.15, L*0.34], [-B*0.55, -L*0.42], [-B*0.85, -L*0.4]], 0.01, M.white, 0); strip.position.y = 1.38; g.add(strip);
      g.add(box(0.5, 1.1, 1.6, M.haze, B*0.85, 1.95, -L*0.08)); g.add(box(0.42, 0.5, 0.9, M.haze, B*0.85, 2.7, -L*0.08));
      g.add(box(0.44, 0.14, 0.92, t, B*0.85, 3.0, -L*0.08));
      const mast = cyl(0.05, 0.07, 1.1, M.dark, 6); mast.position.set(B*0.85, 3.5, -L*0.08); g.add(mast);
      for (const [x, z, r] of [[-0.5, L*0.28, 0.2], [0.4, L*0.18, -0.3], [-0.7, -L*0.25, 0.9], [0.1, -L*0.36, 1.1]]){ const pl = new T.Group();
        pl.add(box(0.16, 0.12, 1.0, M.white, 0, 0, 0)); pl.add(box(0.95, 0.04, 0.32, M.white, 0, 0, -0.05)); pl.add(box(0.4, 0.04, 0.16, M.white, 0, 0, -0.42));
        pl.position.set(x, 1.45, z); pl.rotation.y = r; g.add(pl); }
      return {g, ext:6.6, sea:true};
    }
    const big = kind === 'crui', L = big ? 8.6 : 7.2, B = big ? 1.55 : 1.3;
    const hull = extrudeTop(hullShape(L, B), 0.6, M.hazeD); hull.position.y = 0.6; g.add(hull);
    g.add(extrudeTop(hullShape(L*0.96, B*0.92), 0.03, M.deck, 0)).position.y = 0.65;
    g.add(box(B*0.72, 0.75, L*0.22, M.haze, 0, 1.02, -0.2));
    g.add(box(B*0.52, 0.5, L*0.14, M.haze, 0, 1.62, -0.1));
    const fun = box(B*0.32, 0.55, 0.5, M.hazeD, 0, 1.75, -L*0.12); g.add(fun); g.add(box(B*0.34, 0.14, 0.52, t, 0, 1.92, -L*0.12));
    const mast = cyl(0.06, 0.08, 1.5, M.dark, 6); mast.position.set(0, 2.3, -0.1); g.add(mast);
    g.add(box(0.75, 0.08, 0.18, M.white, 0, 2.75, -0.1));
    for (const z of big ? [L*0.32, -L*0.33] : [L*0.32]){ const tu = new T.Group(); tu.add(cyl(0.34, 0.4, 0.32, M.haze, 14)); const b = cyl(0.05, 0.05, 1.05, M.steel, 8); b.rotation.x = Math.PI/2; b.position.set(0, 0.07, z > 0 ? 0.58 : -0.58); tu.add(b); tu.position.set(0, 0.84, z); g.add(tu); }
    if (big) g.add(box(B*0.5, 0.12, 0.85, M.dark, 0, 0.7, L*0.12));
    else { g.add(box(B*0.85, 0.02, 1.05, M.deck, 0, 0.68, -L*0.38)); const rd = cyl(0.3, 0.3, 0.02, t, 16); rd.position.set(0, 0.7, -L*0.38); g.add(rd); }
    return {g, ext:big ? 5.6 : 4.9, sea:true};
  }

  const BUILDERS = {tank:mbt, ifv, art:arty, sam, inf:() => squad(false), at:() => squad(true), jet:() => jet('jet'), int:() => jet('int'), frig:() => ship('frig'), sub:() => ship('sub'), crui:() => ship('crui'), carr:() => ship('carr'), heli, drone, mlrs, spec:() => squad(false, true)};
  const SPEC = {inf:{dirs:8, frames:8}, at:{dirs:8, frames:8}, tank:{dirs:8, frames:6}, ifv:{dirs:8, frames:2}, art:{dirs:8, frames:4}, sam:{dirs:8, frames:2},
                jet:{dirs:16, frames:2}, int:{dirs:16, frames:2}, frig:{dirs:16, frames:1}, sub:{dirs:16, frames:1}, crui:{dirs:16, frames:1}, carr:{dirs:16, frames:1}, heli:{dirs:16, frames:4}, drone:{dirs:16, frames:1}, mlrs:{dirs:8, frames:3}, spec:{dirs:8, frames:8}};

  // ---------- scene
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xcfdbe6, 0x2b2f24, 0.7));
  const sun = new T.DirectionalLight(0xfff0d8, 1.6); sun.position.set(-7, 14, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = sc.bottom = -12; sc.right = sc.top = 12; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.001; sun.shadow.radius = 3; scene.add(sun);
  const fill = new T.DirectionalLight(0x9fb6c8, 0.35); fill.position.set(8, 6, -6); scene.add(fill);
  const ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({opacity:0.2})); ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const blackMat = new T.MeshBasicMaterial({color:0x000000}), whiteMat = new T.MeshBasicMaterial({color:0xffffff});

  function pose(model, type, frame){
    const g = model.g;
    if (type === 'inf' || type === 'at' || type === 'spec'){ g.traverse(o => { if (o.name !== 'soldier') return; const ph = frame/8*Math.PI*2 + (o.userData.ph || 0), sw = Math.sin(ph)*0.55;
      o.getObjectByName('legL').rotation.x = sw; o.getObjectByName('legR').rotation.x = -sw; o.position.y = Math.abs(Math.cos(ph))*0.07;
      const aL = o.getObjectByName('armL'), aR = o.getObjectByName('armR'); if (aL && aR && frame){ aL.rotation.x = -0.75 - sw*0.25; aR.rotation.x = -0.95 + sw*0.2; } }); }
    const pod = g.getObjectByName('pod'); if (pod) pod.rotation.x = frame ? -0.55 : 0;
    const gun = g.getObjectByName('gun'), tur = g.getObjectByName('turret');
    if (gun && (type === 'tank' || type === 'art' || type === 'ifv')){
      if (gun.userData.z0 === undefined) gun.userData.z0 = gun.position.z;
      const rec = type === 'tank' ? [0, 0.6, 0.45, 0.25, 0.1, 0][frame] : type === 'art' ? [0, 0.8, 0.4, 0.15][frame] : [0, 0.12][frame];
      gun.position.z = gun.userData.z0 - (rec || 0);
      if (tur && type === 'tank') tur.rotation.x = [0, -0.035, -0.02, -0.01, 0, 0][frame] || 0;
    }
    if (type === 'sam'){ const l = g.getObjectByName('gun'); if (l) l.rotation.x = frame ? -0.75 : -0.55; }
    const fl = g.getObjectByName('flame'); if (fl) fl.visible = type === 'mlrs' ? frame === 2 : frame === 1;
    const ro = g.getObjectByName('rotor'); if (ro) ro.rotation.y = frame*Math.PI/8;
    const tro = g.getObjectByName('trotor'); if (tro) tro.rotation.x = frame*Math.PI/4;
  }
  function build(type){
    if (cache[type]) return cache[type];
    const spec = SPEC[type], model = BUILDERS[type]();
    const {dirs, frames} = spec, base = document.createElement('canvas'), mask = document.createElement('canvas');
    base.width = mask.width = SZ*frames; base.height = mask.height = SZ*dirs;
    const bc = base.getContext('2d'), mc = mask.getContext('2d', {willReadFrequently:true});
    scene.add(model.g); ground.visible = !model.air;
    const half = model.ext; cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.updateProjectionMatrix();
    const dist = 60, el = model.air ? 1.3 : 0.8;
    cam.position.set(0, Math.sin(el)*dist, Math.cos(el)*dist); cam.lookAt(0, model.air ? 0 : 0.9, 0);
    const mats = []; model.g.traverse(o => { if (o.isMesh) mats.push([o, o.material]); });
    for (let d = 0; d < dirs; d++){
      model.g.rotation.y = Math.PI/2 - d*Math.PI*2/dirs;
      for (let f = 0; f < frames; f++){
        pose(model, type, f);
        for (const [o, m] of mats) o.material = m;
        renderer.render(scene, cam); bc.drawImage(renderer.domElement, f*SZ, d*SZ);
        for (const [o, m] of mats) o.material = isTeam(m) ? whiteMat : (m === M.exhaust ? blackMat : blackMat);
        const gv = ground.visible; ground.visible = false; renderer.render(scene, cam); mc.drawImage(renderer.domElement, f*SZ, d*SZ); ground.visible = gv;
      }
    }
    for (const [o, m] of mats) o.material = m;
    scene.remove(model.g);
    const id = mc.getImageData(0, 0, mask.width, mask.height), px = id.data;
    for (let i = 0; i < px.length; i += 4){ const v = px[i]; px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = px[i + 3] ? v : 0; }
    mc.putImageData(id, 0, 0);
    return (cache[type] = {base, mask, dirs, frames, air:!!model.air, sea:!!model.sea});
  }
  buildFn = build;

  // ---------- map models (troops standing on the map beside their counters, tools/bake-assets.js map). Original designs, modelled in metres with
  // rounded edges and many small parts, finished in shader-made camouflage (a three-tone disruptive pattern in the model's own space, so it stays put
  // on the hull in every direction), fine grain, dust on the lower parts and varied roughness; lit by a warm north-west sun plus several weak sky
  // lights that each cast a soft shadow (a cheap ambient occlusion: dark under turrets, between wheels, inside the cab), rendered at twice the size
  // and filtered down. Ships are cut at the waterline.
  const CU = {inv:{value:new T.Matrix4()}};
  const GLN = `varying vec3 vMP;
float h3(vec3 p){ p = fract(p*0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float fbm(vec3 p){ return 0.5*n3(p) + 0.28*n3(p*2.07 + 7.1) + 0.14*n3(p*4.13 + 3.3) + 0.08*n3(p*8.3 + 1.7); }
`;
  const lv = hex => { const c = new T.Color(hex); c.convertSRGBToLinear(); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  // o: {camo:[c1, c2, c3] (patches over the base colour), cs: patch size (m), grain, dust, dh: dust height (m), wear: lighter worn edges}
  function pbr(col, rough, metal, o = {}){
    const m = lin(new T.MeshStandardMaterial({color:col, roughness:rough, metalness:metal})), key = 'pbr' + JSON.stringify(o);
    m.customProgramCacheKey = () => key; m.userData.pbr = true;
    m.onBeforeCompile = sh => {
      sh.uniforms.uInv = CU.inv;
      sh.vertexShader = 'uniform mat4 uInv;\nvarying vec3 vMP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMP = (uInv*modelMatrix*vec4(transformed, 1.0)).xyz;');
      let code = '';
      if (o.camo){ const s = (1/(o.cs || 1.4)).toFixed(4);
        code += `{ vec3 q = vMP*${s}; float a = fbm(q), b = fbm(q*1.15 + vec3(11.3, 4.7, 2.1)), c = fbm(q*0.9 + vec3(-5.2, 9.1, 3.7)); vec3 col = diffuseColor.rgb;
  col = mix(col, ${lv(o.camo[0])}, smoothstep(0.5, 0.53, a));
  col = mix(col, ${lv(o.camo[1])}, smoothstep(0.55, 0.58, b));
  col = mix(col, ${lv(o.camo[2])}, smoothstep(0.6, 0.63, c)*${(o.k3 ?? 1).toFixed(2)});
  diffuseColor.rgb = col; }\n`; }
      const gr = (o.grain ?? 0.16).toFixed(3), du = (o.dust ?? 0.3).toFixed(3), dh = (o.dh ?? 1.0).toFixed(3), gs = (o.gs ?? 9).toFixed(2);
      code += `{ float g = n3(vMP*${gs})*0.6 + n3(vMP*${gs}*3.1)*0.4; diffuseColor.rgb *= 1.0 - ${gr}*0.5 + ${gr}*g;
  float d = (1.0 - smoothstep(0.0, ${dh}, vMP.y))*(0.45 + 0.55*n3(vMP*vec3(2.1, 5.0, 2.1))); diffuseColor.rgb = mix(diffuseColor.rgb, ${lv(o.dc || 0x8a7d62)}, clamp(d, 0.0, 1.0)*${du}); }\n`;
      sh.fragmentShader = GLN + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + code)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (n3(vMP*6.0) - 0.5)*0.24, 0.04, 1.0);');
    };
    return m; }
  const CAMO_LAND = {camo:[0x2c341f, 0x463b29, 0x1b1c16], cs:1.5}, CAMO_SEA = {camo:[0x737b80, 0x5a6166, 0x6a7277], cs:2.2, k3:0.6, dust:0.06, grain:0.1}, CAMO_AIR = {camo:[0x535b61, 0x6c747a, 0x4a5257], cs:2.6, k3:0.6, dust:0.04, grain:0.08};
  const P = {
    olive:pbr(0x515a37, 0.78, 0.08, CAMO_LAND), oliveD:pbr(0x444b2e, 0.85, 0.08, Object.assign({}, CAMO_LAND, {k3:0.6})),
    uni:pbr(0x5f6445, 0.95, 0, {camo:[0x40472d, 0x6d6448, 0x2e2f22], cs:0.16, gs:30, dust:0.35, dh:0.5}),
    gear:pbr(0x56583e, 0.92, 0, {grain:0.2, gs:24, dust:0.2, dh:0.5}), gearD:pbr(0x3b3d2c, 0.92, 0, {grain:0.2, gs:24, dust:0.15, dh:0.5}),
    tarp:pbr(0x55573b, 0.97, 0, {camo:[0x41482d, 0x655c43, 0x2f3123], cs:1.3, grain:0.22, gs:14}),
    skin:pbr(0xa07a5a, 0.75, 0, {grain:0.05, dust:0}), boot:pbr(0x2c2a24, 0.85, 0, {dust:0.15, dh:0.2}),
    steel:pbr(0x3a3d3c, 0.42, 0.7, {grain:0.12, dust:0.15}), gun:pbr(0x232524, 0.5, 0.6, {grain:0.08, dust:0}),
    rubber:pbr(0x1d1e1c, 0.96, 0, {grain:0.12, gs:20, dust:0.45, dh:0.9}), track:pbr(0x2b2a26, 0.7, 0.45, {grain:0.3, gs:30, dust:0.5, dh:1.2, dc:0x7d6f55}),
    dark:pbr(0x262724, 0.8, 0.2, {dust:0.1}), glass:pbr(0x1f3442, 0.06, 0.9, {grain:0, dust:0}), lamp:pbr(0xd8d4c0, 0.2, 0.3, {grain:0, dust:0}),
    navy:pbr(0x7d858a, 0.62, 0.25, CAMO_SEA), navyD:pbr(0x5d656a, 0.66, 0.25, CAMO_SEA), deck:pbr(0x4d5254, 0.85, 0.15, {grain:0.18, gs:6, dust:0}), hullR:pbr(0x5a2b25, 0.7, 0.1, {dust:0}),
    sub:pbr(0x222628, 0.55, 0.2, {grain:0.1, dust:0}), white:pbr(0xd9d7cc, 0.7, 0.05, {grain:0.06, dust:0}),
    air:pbr(0x5d666c, 0.52, 0.35, CAMO_AIR), airD:pbr(0x464d52, 0.56, 0.35, CAMO_AIR), rotor:pbr(0x4a4f4a, 0.6, 0.3, {dust:0}),
    // the big aircraft: the fighters' grey camouflage in broad patches (bombers), a plain light grey (AWACS, maritime patrol), an even dark grey (stealth)
    airB:pbr(0x5f676c, 0.5, 0.35, Object.assign({}, CAMO_AIR, {cs:7})), airBD:pbr(0x474e53, 0.55, 0.35, Object.assign({}, CAMO_AIR, {cs:7})),
    airL:pbr(0x8e959a, 0.46, 0.3, {grain:0.06, dust:0.02}), airLD:pbr(0x6c7479, 0.5, 0.3, {grain:0.06, dust:0.02}),
    stl:pbr(0x3c4146, 0.6, 0.25, {grain:0.07, dust:0.02}), stlD:pbr(0x2c3034, 0.64, 0.25, {grain:0.06, dust:0.02}),
    heli:pbr(0x4c5536, 0.6, 0.2, {camo:[0x2f3621, 0x66704a, 0x23281a], cs:1.7, k3:0.85, dust:0.06, grain:0.14}), heliD:pbr(0x363d27, 0.66, 0.2, {camo:[0x272d1c, 0x4f5838, 0x1d2116], cs:1.7, k3:0.7, dust:0.05, grain:0.14}),
    blade:pbr(0x1c1f1c, 0.5, 0.35, {grain:0.06, dust:0}), tipY:pbr(0xc9a23a, 0.6, 0.1, {grain:0.04, dust:0}),
    bolt:pbr(0x2e302a, 0.55, 0.5, {grain:0.05, dust:0.1}),
    // the squads' kit: a light multi-terrain camouflage that reads on green land and on sand, coyote gear; special forces in dark grey and black
    uniS:pbr(0x7b7552, 0.95, 0, {camo:[0x5a5a3b, 0x978b68, 0x46432f], cs:0.14, gs:30, dust:0.3, dh:0.5}), gearS:pbr(0x6f6447, 0.9, 0, {grain:0.2, gs:24, dust:0.2, dh:0.5}),
    gearSD:pbr(0x4f4834, 0.92, 0, {grain:0.2, gs:24, dust:0.15, dh:0.5}), helS:pbr(0x6d6849, 0.82, 0.04, {camo:[0x56553a, 0x8a7f5e, 0x45422f], cs:0.09, gs:24, dust:0.1}),
    uniF:pbr(0x3a3e3d, 0.95, 0, {camo:[0x2b2e2e, 0x4a4e4c, 0x222423], cs:0.14, gs:30, dust:0.2, dh:0.5}), gearF:pbr(0x262826, 0.9, 0, {grain:0.18, gs:24, dust:0.1, dh:0.5}),
    gearFD:pbr(0x1b1c1b, 0.92, 0, {grain:0.18, gs:24, dust:0.08, dh:0.5}), helF:pbr(0x2c2f2e, 0.7, 0.08, {grain:0.1, gs:24, dust:0.05}),
    tube:pbr(0x535a3a, 0.8, 0.1, {grain:0.12, dust:0.1}),
    // the rebels' clothes (irregular fighters, no uniform): jackets and trousers in mixed colours, a khaki chest rig, AK furniture in wood, a cap, a
    // checked head scarf, dark hair; the RPG's olive tube and its warhead
    jkO:pbr(0x5b5636, 0.95, 0, {grain:0.2, gs:26, dust:0.3, dh:0.5}), jkB:pbr(0x2d2a28, 0.85, 0, {grain:0.16, gs:26, dust:0.25, dh:0.5}), jkS:pbr(0x6a4e34, 0.9, 0, {grain:0.2, gs:26, dust:0.3, dh:0.5}),
    jnB:pbr(0x3e4c66, 0.95, 0, {grain:0.22, gs:30, dust:0.35, dh:0.6}), jnK:pbr(0x6e6550, 0.95, 0, {grain:0.2, gs:30, dust:0.35, dh:0.6}), jnD:pbr(0x34363a, 0.95, 0, {grain:0.2, gs:30, dust:0.35, dh:0.6}),
    rig:pbr(0x7a6c4a, 0.92, 0, {grain:0.2, gs:24, dust:0.2, dh:0.5}), wood:pbr(0x7a4a26, 0.6, 0, {grain:0.25, gs:40, dust:0.05}), hair:pbr(0x221b16, 0.9, 0, {grain:0.1, dust:0}),
    // the Contract Riflemen's kit (docs/MERCENARIES.md 7, one look for every nation): mixed, unmarked clothes, no camouflage pattern and no
    // nation colour: a tan shirt, grey work trousers, a ranger-green plate carrier, an olive boonie hat, dark glasses
    ctrJ:pbr(0x8a7b5a, 0.95, 0, {grain:0.2, gs:26, dust:0.3, dh:0.5}), ctrL:pbr(0x4b4a45, 0.95, 0, {grain:0.2, gs:30, dust:0.35, dh:0.6}),
    ctrG:pbr(0x4a5240, 0.92, 0, {grain:0.2, gs:24, dust:0.2, dh:0.5}), ctrGD:pbr(0x363c30, 0.92, 0, {grain:0.2, gs:24, dust:0.15, dh:0.5}), ctrH:pbr(0x676548, 0.95, 0, {grain:0.22, gs:24, dust:0.15}),
    capB:pbr(0x6c2c22, 0.9, 0, {grain:0.12, dust:0.1}), scarf:pbr(0xb8b29c, 0.95, 0, {camo:[0x8e8a74, 0xc4bea8, 0x7a5a48], cs:0.03, gs:40, dust:0.1}),
    foam:new T.MeshBasicMaterial({color:0xe9f2f4, transparent:true, opacity:0.32, depthWrite:false}),
  };
  const ad = (p, o) => { p.add(o); return o; };
  const mk = (geo, mat, x = 0, y = 0, z = 0) => mesh(geo, mat, x, y, z);
  // a box with rounded edges and corners (r: radius)
  function rbox(w, h, d, r, mat, x = 0, y = 0, z = 0){ r = Math.max(0.005, Math.min(r, w/2 - 0.002, h/2 - 0.002, d/2 - 0.002));
    const W = w/2 - r, H = h/2 - r, c = Math.min(r, W*0.9, H*0.9), sh = new T.Shape();
    sh.moveTo(-W + c, -H); sh.lineTo(W - c, -H); sh.quadraticCurveTo(W, -H, W, -H + c); sh.lineTo(W, H - c); sh.quadraticCurveTo(W, H, W - c, H); sh.lineTo(-W + c, H); sh.quadraticCurveTo(-W, H, -W, H - c); sh.lineTo(-W, -H + c); sh.quadraticCurveTo(-W, -H, -W + c, -H);
    const g = new T.ExtrudeGeometry(sh, {depth:Math.max(0.001, d - 2*r), bevelEnabled:true, bevelThickness:r, bevelSize:r, bevelSegments:2, curveSegments:3}); g.translate(0, 0, -Math.max(0.001, d - 2*r)/2);
    return mk(g, mat, x, y, z); }
  // a side profile [(z, y)...] extruded across x (width), rounded edges
  function side(points, width, mat, bev = 0.06){ const sh = new T.Shape(); sh.moveTo(points[0][0], points[0][1]); for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], points[i][1]); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:Math.max(0.001, width - 2*bev), bevelEnabled:bev > 0, bevelThickness:bev, bevelSize:bev, bevelSegments:2}); g.translate(0, 0, -(width - 2*bev)/2); const o = mk(g, mat); o.rotation.y = -Math.PI/2; return o; }
  // a plan outline [(x, z)...] extruded upward from y0 by h
  function plan(points, h, mat, y0 = 0, bev = 0.05){ const sh = new T.Shape(); sh.moveTo(points[0][0], -points[0][1]); for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], -points[i][1]); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:Math.max(0.001, h - 2*bev), bevelEnabled:bev > 0, bevelThickness:bev, bevelSize:bev, bevelSegments:2}); g.rotateX(-Math.PI/2); g.translate(0, y0 + bev, 0); return mk(g, mat); }
  const cy = (rt, rb, h, mat, seg = 16, x = 0, y = 0, z = 0) => mk(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
  const cyX = (r, len, mat, x, y, z, seg = 14) => { const o = cy(r, r, len, mat, seg, x, y, z); o.rotation.z = Math.PI/2; return o; };
  const cyZ = (rt, rb, len, mat, x, y, z, seg = 14) => { const o = cy(rt, rb, len, mat, seg, x, y, z); o.rotation.x = Math.PI/2; return o; };
  const sph = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mk(new T.SphereGeometry(r, 16, 12), mat, x, y, z); o.scale.set(sx, sy, sz); return o; };
  // a road tyre with a dished rim and a hub (axis along x)
  function tyre(r, w, x, y, z, rimMat){ const g = new T.Group(), ri = r*0.6, pr = [];
    for (let i = 0; i <= 10; i++){ const a = -Math.PI/2 + i/10*Math.PI; pr.push(new T.Vector2(ri + (r - ri)*0.5 + Math.cos(a)*(r - ri)*0.5 + Math.cos(a)*0.02, Math.sin(a)*w/2)); }
    const t = mk(new T.LatheGeometry([new T.Vector2(ri, -w/2), ...pr, new T.Vector2(ri, w/2)], 24), P.rubber); t.rotation.z = Math.PI/2; g.add(t);
    const rim = cy(ri, ri, w*0.8, rimMat || P.oliveD, 18); rim.rotation.z = Math.PI/2; g.add(rim);
    const hub = cy(ri*0.45, ri*0.55, w*0.92, P.dark, 10); hub.rotation.z = Math.PI/2; g.add(hub);
    for (let i = 0; i < 16; i++){ const a = i/16*Math.PI*2, l = rbox(w*0.86, 0.045, r*0.2, 0.012, P.rubber, 0, Math.cos(a)*(r - 0.008), Math.sin(a)*(r - 0.008)); l.rotation.x = -a + (i % 2 ? 0.35 : -0.35); l.castShadow = false; g.add(l); }   // tread lugs
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; g.add(cyX(0.022, 0.03, P.bolt, s*w*0.42, Math.cos(a)*ri*0.66, Math.sin(a)*ri*0.66, 6)); }   // wheel nuts
    g.position.set(x, y, z); return g; }
  // a tracked running gear (one side): road wheels, drive sprocket, idler, return rollers, and the track as a loop of links
  function tracks(x, len, h, wR, n, w){ const g = new T.Group(), zF = len/2 - wR*1.1, zR = -len/2 + wR*1.05, yB = 0.04, rF = wR*0.95, yA = h - rF - 0.02;
    for (let i = 0; i < n; i++){ const z = zR + wR*0.9 + i*(zF - zR - wR*1.8)/(n - 1); g.add(tyreRW(wR*0.92, w*0.8, x, wR*0.92 + yB + 0.03, z)); }
    g.add(tyreRW(rF*0.9, w*0.7, x, yA, zF + 0.05)); g.add(tyreRW(rF*0.85, w*0.7, x, yA - 0.04, zR - 0.02));
    const pts = []; const N = 120, segs = [[zR, yB, zF, yB], [zF, yB, zF + rF*0.9, yA - rF*0.6], [zF + rF*0.9, yA - rF*0.6, zF, yA + rF], [zF, yA + rF, zR, yA + rF], [zR, yA + rF, zR - rF*0.95, yA - rF*0.3], [zR - rF*0.95, yA - rF*0.3, zR, yB]];
    const L = segs.reduce((s, q) => s + Math.hypot(q[2] - q[0], q[3] - q[1]), 0);
    for (let i = 0; i < N; i++){ let d = i/N*L; for (const q of segs){ const sl = Math.hypot(q[2] - q[0], q[3] - q[1]); if (d <= sl){ const u = d/sl; pts.push([q[0] + (q[2] - q[0])*u, q[1] + (q[3] - q[1])*u, Math.atan2(q[3] - q[1], q[2] - q[0])]); break; } d -= sl; } }
    for (const [z, y, a] of pts){ const l = rbox(w, 0.075, L/N*0.86, 0.015, P.track, x, y, z); l.rotation.x = -a; g.add(l); }
    return g; }
  function tyreRW(r, w, x, y, z){ const g = new T.Group(); const t = cy(r, r, w, P.rubber, 20); t.rotation.z = Math.PI/2; g.add(t);
    for (const s of [-1, 1]){ const d = cy(r*0.8, r*0.86, 0.04, P.oliveD, 20, s*w/2, 0, 0); d.rotation.z = Math.PI/2; g.add(d); const hb = cy(r*0.26, r*0.3, 0.08, P.dark, 8, s*(w/2 + 0.03), 0, 0); hb.rotation.z = Math.PI/2; g.add(hb); }
    g.position.set(x, y, z); return g; }
  const ant = (x, y, z, l) => { const a = cy(0.012, 0.018, l, P.dark, 5, x, y + l/2, z); a.castShadow = false; return a; };
  const jerry = (x, y, z, ry = 0) => { const j = rbox(0.17, 0.46, 0.34, 0.03, P.oliveD, x, y, z); j.rotation.y = ry; return j; };
  const smokeL = (x, y, z, ry) => { const g = new T.Group(); for (let i = 0; i < 4; i++){ const t = cyZ(0.05, 0.05, 0.28, P.dark, 0, i*0.11, 0, 8); t.rotation.x = Math.PI/2 - 0.5; g.add(t); } g.position.set(x, y, z); g.rotation.y = ry; return g; };

  // the squads on the map (original designs): two or three soldiers of about 1.8 m in a loose group, standing and walking, each with his own soft
  // contact shade at his feet (no shade under the whole group: they stand on the ground, not on a disc). The head and helmet are a little larger
  // than life and the rifles a little thicker, so a soldier a dozen pixels tall still reads as a soldier. o: walk (a stride), kit 'sf' (dark
  // kit, an assault pack, a suppressed carbine), tube (an anti-tank launcher on the right shoulder, the rifle slung), radio, aim (rifle raised)
  function mSoldier(o = {}){
    const sf = o.kit === 'sf', C = o.kit === 'ctr', R = o.reb, U = R ? R.j : C ? P.ctrJ : sf ? P.uniF : P.uniS, UL = R ? R.l : C ? P.ctrL : U, GR = R ? P.rig : C ? P.ctrG : sf ? P.gearF : P.gearS, GD = R ? P.gearSD : C ? P.ctrGD : sf ? P.gearFD : P.gearSD, HM = sf ? P.helF : P.helS, g = new T.Group();   // (o.kit 'ctr': a contractor, MERCENARIES 7)
    const limb = (r0, r1, l, mat) => { const q = new T.Group(), c = cy(r0, r1, l, mat, 10, 0, -l/2, 0); q.add(c); q.add(sph(r0*1.02, mat, 0, 0, 0)); return q; };
    const leg = (sx, fw, bd) => { const hip = new T.Group(); hip.position.set(sx*0.115, 0.93, 0); const th = limb(0.095, 0.075, 0.46, UL); hip.add(th); th.rotation.x = -fw;
      const kn = new T.Group(); kn.position.y = -0.46; th.add(kn); const shn = limb(0.074, 0.056, 0.44, UL); kn.add(shn); const bend = bd ?? Math.max(0.05, fw*0.9) + 0.06; shn.rotation.x = bend;
      if (!R) kn.add(rbox(0.11, 0.12, 0.08, 0.03, GD, 0, -0.04, 0.065));   // knee pad
      const bt = rbox(0.12, 0.12, 0.28, 0.04, P.boot, 0, -0.47, 0.05); shn.add(bt); bt.rotation.x = -bend + fw;
      return hip; };
    const st = o.stride || (o.walk ? [0.46, -0.36] : o.aim ? [0.34, -0.12] : [0.24, -0.06]);   // (o.stride: a walk-cycle frame's two thighs; o.kneel: the left knee up, the right on the ground)
    if (o.kneel) g.add(leg(-1, 1.42, 1.5), leg(1, 0.12, 1.62)); else g.add(leg(-1, st[0], o.bend && o.bend[0]), leg(1, st[1], o.bend && o.bend[1]));
    g.add(sph(0.17, UL, 0, 0.95, 0, 1.15, 0.8, 0.85));                                   // hips
    const torso = new T.Group(); torso.position.set(0, 0.97, 0); torso.rotation.x = o.walk ? 0.17 : o.aim ? 0.14 : 0.1; g.add(torso);
    const tb = mk(new T.CylinderGeometry(0.205, 0.165, 0.56, 14), U, 0, 0.3, 0); tb.scale.set(1.05, 1, 0.68); torso.add(tb);
    if (R){ torso.add(rbox(0.36, 0.17, 0.08, 0.03, GR, 0, 0.2, 0.15));   // a chest rig (no plate carrier): a low pouch row on two crossed straps
      for (const x of [-0.12, 0, 0.12]) torso.add(rbox(0.09, 0.15, 0.06, 0.02, GR, x, 0.25, 0.19));
      for (const sx of [-1, 1]){ const st0 = rbox(0.05, 0.42, 0.03, 0.01, GR, sx*0.08, 0.38, 0.13); st0.rotation.z = sx*0.35; torso.add(st0); }
      torso.add(rbox(0.07, 0.6, 0.02, 0.01, R.j === P.jkB ? P.jkS : P.jkB, 0, 0.32, 0.14)); }   // the jacket's open front
    else { torso.add(rbox(0.4, 0.4, 0.14, 0.04, GR, 0, 0.32, 0.1)); torso.add(rbox(0.38, 0.38, 0.1, 0.04, GR, 0, 0.33, -0.11));   // plate carrier
      for (const x of [-0.13, 0, 0.13]) torso.add(rbox(0.1, 0.13, 0.07, 0.02, GD, x, 0.2, 0.185)); }   // magazine pouches
    if (R){ if (R.bag) torso.add(rbox(0.26, 0.3, 0.14, 0.06, P.capB, 0.04, 0.3, -0.2)); }   // a shoulder bag
    else if (sf || C) torso.add(rbox(0.28, 0.3, 0.14, 0.05, GD, 0, 0.36, -0.22));          // a small assault pack
    else { torso.add(rbox(0.34, 0.38, 0.2, 0.06, GD, 0, 0.32, -0.24)); torso.add(rbox(0.32, 0.1, 0.13, 0.04, P.tarp, 0, 0.54, -0.26)); }   // pack and bed roll
    if (o.radio){ torso.add(rbox(0.14, 0.2, 0.08, 0.02, P.dark, -0.1, 0.36, -0.36)); torso.add(ant(-0.13, 0.42, -0.38, 0.75)); }
    torso.add(sph(0.215, U, 0, 0.55, 0, 1.15, 0.55, 0.75));                               // shoulders
    torso.add(cy(0.055, 0.065, 0.1, P.skin, 10, 0, 0.64, 0.01));
    const head = new T.Group(); head.position.set(0, 0.79, 0.02); head.rotation.x = o.aim ? 0.05 : -0.16; head.scale.setScalar(1.18); torso.add(head);
    head.add(sph(0.105, P.skin, 0, 0, 0.01, 0.9, 1.05, 1));
    if (R){   // no helmet: dark hair, a cap or a checked head scarf
      const hr = mk(new T.SphereGeometry(0.113, 16, 10, 0, Math.PI*2, 0, Math.PI*0.5), P.hair, 0, 0.012, -0.006); hr.scale.set(1, 0.9, 1.05); head.add(hr);
      if (R.h === 'cap'){ const cp = mk(new T.SphereGeometry(0.118, 16, 10, 0, Math.PI*2, 0, Math.PI*0.48), P.capB, 0, 0.03, -0.004); cp.scale.set(1, 0.85, 1.05); head.add(cp);
        const bl = rbox(0.15, 0.015, 0.1, 0.006, P.capB, 0, 0.035, 0.12); bl.rotation.x = -0.12; head.add(bl); }
      else if (R.h === 'scarf'){ const sc = mk(new T.SphereGeometry(0.128, 16, 12, 0, Math.PI*2, 0, Math.PI*0.62), P.scarf, 0, 0.01, -0.012); sc.scale.set(1, 1, 1.06); head.add(sc);
        head.add(mk(new T.CylinderGeometry(0.1, 0.12, 0.08, 14), P.scarf, 0, -0.1, -0.005));   // wrapped round the neck and chin
        const tl = rbox(0.12, 0.2, 0.04, 0.02, P.scarf, 0, -0.09, -0.12); tl.rotation.x = 0.25; head.add(tl); } }
    else if (C){   // no helmet: an olive boonie hat (its crown and a soft brim) over dark hair, dark glasses
      const hr = mk(new T.SphereGeometry(0.113, 16, 10, 0, Math.PI*2, 0, Math.PI*0.5), P.hair, 0, 0.012, -0.006); hr.scale.set(1, 0.9, 1.05); head.add(hr);
      head.add(mk(new T.CylinderGeometry(0.105, 0.122, 0.11, 16), P.ctrH, 0, 0.075, -0.005)); head.add(mk(new T.CylinderGeometry(0.175, 0.185, 0.014, 20), P.ctrH, 0, 0.03, -0.005));
      head.add(rbox(0.15, 0.03, 0.03, 0.01, P.dark, 0, 0.0, 0.1)); }
    else {
    const hel = mk(new T.SphereGeometry(0.14, 18, 12, 0, Math.PI*2, 0, Math.PI*0.56), HM, 0, 0.02, -0.005); hel.scale.set(1, 0.95, 1.08); head.add(hel);
    const rim = mk(new T.TorusGeometry(0.133, 0.013, 6, 24), sf ? P.gearFD : P.gearSD, 0, 0.0, -0.005); rim.rotation.x = Math.PI/2; rim.scale.set(1, 1.08, 1); head.add(rim);
    head.add(rbox(0.13, 0.04, 0.05, 0.015, P.dark, 0, 0.075, 0.125));                    // goggles on the helmet
    if (sf) head.add(rbox(0.07, 0.06, 0.05, 0.012, P.dark, 0, 0.12, 0.13)); }            // night sight mount
    // the rifle: across the body at the ready, raised to the shoulder when aiming, slung on the back under a launcher
    const rf = new T.Group(); torso.add(rf);
    if (o.tube){ rf.position.set(0.05, 0.36, -0.3); rf.rotation.set(0.2, 0, 1.1); }
    else if (o.aim){ rf.position.set(0.09, 0.5, 0.2); rf.rotation.set(-0.06, 0.03, 0); }
    else { rf.position.set(0.02, 0.27, 0.28); rf.rotation.set(0.32, 0.48, 0); }
    if (R){   // an AK-pattern rifle: wooden handguard and stock, the long curved magazine, no optic
      rf.add(rbox(0.055, 0.08, 0.32, 0.012, P.gun, 0, 0, 0)); rf.add(cyZ(0.016, 0.016, 0.3, P.gun, 0, 0.015, 0.33, 8)); rf.add(rbox(0.062, 0.062, 0.2, 0.014, P.wood, 0, 0.0, 0.25));
      for (let i = 0; i < 3; i++) ad(rf, rbox(0.042, 0.075, 0.06, 0.012, P.dark, 0, -0.08 - i*0.055, 0.11 + i*0.022)).rotation.x = 0.28 + i*0.12;   // the curved magazine
      ad(rf, rbox(0.05, 0.1, 0.24, 0.015, P.wood, 0, -0.04, -0.27)).rotation.x = 0.12; }   // stock
    else {
    rf.add(rbox(0.06, 0.09, 0.36, 0.012, P.gun, 0, 0, 0)); rf.add(cyZ(0.017, 0.017, sf ? 0.42 : 0.34, P.gun, 0, 0.01, sf ? 0.36 : 0.33, 8)); rf.add(rbox(0.065, 0.065, 0.2, 0.012, P.dark, 0, 0.0, 0.26));
    ad(rf, rbox(0.04, 0.17, 0.07, 0.012, P.dark, 0, -0.11, 0.13)).rotation.x = 0.2; rf.add(rbox(0.05, 0.1, 0.18, 0.015, P.dark, 0, -0.02, -0.25));   // magazine, stock
    rf.add(cyZ(0.026, 0.026, 0.12, P.dark, 0, 0.08, 0.08, 10)); }                       // optic
    // the launcher: a long olive tube on the right shoulder, sight block on its left
    if (o.tube && R){ const L = new T.Group(); L.position.set(0.17, 0.6, 0.02); L.rotation.x = -0.06; torso.add(L);   // an RPG: a thin tube, a wooden grip guard, the warhead's cone out front
      L.add(cyZ(0.042, 0.042, 0.95, P.tube, 0, 0, 0.0, 12)); L.add(cyZ(0.05, 0.05, 0.22, P.wood, 0, 0, 0.05, 12)); L.add(cyZ(0.06, 0.07, 0.12, P.tube, 0, 0, -0.5, 12));
      L.add(cyZ(0.03, 0.03, 0.18, P.oliveD, 0, 0, 0.55, 10)); const wh = mk(new T.ConeGeometry(0.085, 0.3, 12), P.oliveD, 0, 0, 0.78); wh.rotation.x = Math.PI/2; L.add(wh);
      L.add(rbox(0.035, 0.12, 0.05, 0.01, P.dark, 0, -0.1, 0.12)); }
    else if (o.tube){ const L = new T.Group(); L.position.set(0.17, 0.6, 0.02); L.rotation.x = -0.06; torso.add(L);
      L.add(cyZ(0.075, 0.075, 1.15, P.tube, 0, 0, 0.12, 14)); L.add(cyZ(0.085, 0.085, 0.12, P.dark, 0, 0, 0.66, 14)); L.add(cyZ(0.085, 0.08, 0.1, P.dark, 0, 0, -0.44, 14));
      L.add(rbox(0.06, 0.08, 0.14, 0.015, P.dark, -0.1, 0.05, 0.2)); L.add(rbox(0.035, 0.12, 0.05, 0.01, P.dark, 0, -0.1, 0.24)); }
    // arms: at the ready (right hand on the grip, left on the handguard), raised to aim, or holding the launcher
    const arm = (sx, a1, b1, a2) => { const sh = new T.Group(); sh.position.set(sx*0.21, 0.52, 0); torso.add(sh); const up = limb(0.064, 0.055, 0.28, U); sh.add(up); up.rotation.set(a1, 0, b1);
      const el = new T.Group(); el.position.y = -0.28; up.add(el); const fo = limb(0.055, 0.045, 0.26, U); el.add(fo); fo.rotation.x = a2; fo.add(sph(0.045, sf ? P.gearFD : P.skin, 0, -0.27, 0)); };
    if (o.tube){ arm(1, 1.9, 0.1, -1.7); arm(-1, 0.95, -0.25, -1.1); }
    else if (o.aim){ arm(1, 1.3, 0.35, -1.25); arm(-1, 1.45, -0.3, -0.55); }
    else { arm(1, 0.35, 0.18, -1.45); arm(-1, 0.85, -0.3, -1.25); }
    if (o.kneel || o.bob){ const w = new T.Group(); w.add(g); g.position.y = o.kneel ? -0.43 : o.bob; return w; }   // (kneeling: the whole man lower, the right knee on the ground; a walk frame's bob)
    return g; }
  // a soft dark ellipse on the ground at (x, z), w x d metres (a soldier's own contact shade)
  function footShade(g, x, z, w, d){ const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map:aoTex(), color:0x000000, transparent:true, opacity:0.62, depthWrite:false}));
    m.rotation.x = -Math.PI/2; m.scale.set(w, d, 1); m.position.set(x, 0.012, z); m.renderOrder = -1; g.add(m); }
  // kind: 'inf' a rifle squad (three riflemen, one walking, one with the radio), 'at' an anti-tank team (two launchers and a rifleman), 'sf' a
  // special forces team (dark kit: one aiming, two at the ready)
  function mSquad(kind){ const g = new T.Group();
    const S0 = kind === 'at' ? [[-0.45, 0.45, 0.12, {tube:true}], [0.62, 0.02, -0.18, {tube:true}], [-0.15, -0.72, 0.25, {radio:true}]]
      : kind === 'sf' ? [[0.05, 0.55, 0.05, {kit:'sf', aim:true}], [-0.72, -0.1, -0.3, {kit:'sf'}], [0.7, -0.3, 0.35, {kit:'sf', walk:true}]]
      : kind === 'reb' ? [[0.1, 0.56, 0.1, {walk:true, reb:{j:P.jkO, l:P.jnB, h:'scarf'}}], [-0.74, -0.12, -0.3, {tube:true, reb:{j:P.jkB, l:P.jnK, h:'bare', bag:true}}], [0.7, -0.34, 0.32, {aim:true, reb:{j:P.jkS, l:P.jnD, h:'cap'}}]]
      : [[0.08, 0.58, 0.08, {walk:true}], [-0.76, -0.1, -0.28, {radio:true}], [0.72, -0.36, 0.3, {}]];
    for (const [x, z, r, o] of S0){ const s0 = mSoldier(o); s0.position.set(x, 0, z); s0.rotation.y = r; g.add(s0); footShade(g, x, z + 0.04, 0.78, 0.62); }
    return {g, ext:2.4, ppm:64, look:0.85, shade:false}; }

  // a modern main battle tank (~9.8 m with the gun): skirted hull, wedge turret with stowage basket, cupola sight, MG, smoke dischargers
  function mTank(){
    const g = new T.Group(), L = 7.6;
    for (const sx of [-1, 1]) g.add(tracks(sx*1.52, L - 0.2, 1.05, 0.36, 7, 0.62));
    g.add(side([[-3.75, 0.5], [3.0, 0.5], [3.85, 0.95], [3.9, 1.12], [2.7, 1.5], [-3.6, 1.52], [-3.85, 1.25]], 2.4, P.olive, 0.05));       // lower hull
    g.add(side([[-3.8, 1.2], [3.55, 1.2], [3.9, 1.36], [2.75, 1.62], [-3.75, 1.62]], 3.64, P.olive, 0.05));                                    // upper hull over the tracks
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++){ const p = rbox(0.06, 0.48, 1.12, 0.02, i < 2 ? P.oliveD : P.olive, sx*1.86, 0.98, 2.75 - i*1.15); p.rotation.z = sx*0.06; g.add(p); }   // side skirts
    for (let i = 0; i < 7; i++) g.add(rbox(1.4, 0.05, 0.14, 0.02, P.dark, 0, 1.64, -2.1 - i*0.22));   // engine deck grilles
    g.add(rbox(0.7, 0.06, 0.7, 0.03, P.oliveD, 0, 1.63, 2.45)); g.add(cy(0.24, 0.24, 0.06, P.oliveD, 14, -0.55, 1.65, 2.2));
    for (const sx of [-1.2, 1.2]){ g.add(rbox(0.26, 0.16, 0.12, 0.03, P.dark, sx, 1.36, 3.72)); g.add(rbox(0.18, 0.1, 0.04, 0.02, P.lamp, sx, 1.36, 3.79)); }
    g.add(jerry(-1.45, 1.86, -3.3)); g.add(jerry(-1.05, 1.86, -3.3)); g.add(rbox(0.9, 0.35, 0.5, 0.06, P.tarp, 1.0, 1.8, -3.25));
    for (const sx of [-1, 1]){ g.add(rbox(0.66, 0.05, 0.75, 0.02, P.oliveD, sx*1.55, 1.24, 3.55));   // track guards over the front idlers
      for (let i = 0; i < 2; i++){ const c = cyZ(0.035, 0.035, 4.4, P.steel, sx*(1.5 + i*0.08), 1.66, -0.5, 8); g.add(c); }   // tow cables along the deck edge
      g.add(rbox(0.08, 0.06, 0.45, 0.02, P.dark, sx*1.0, 1.66, 3.1)); }   // headlight guards
    for (let i = 0; i < 5; i++) g.add(rbox(2.6, 0.035, 0.05, 0.01, P.dark, 0, 1.4 - i*0.07, -3.86));   // rear exhaust grille
    for (const [x, z] of [[-0.9, 1.4], [0.9, 1.4], [-0.9, -1.1], [0.9, -1.1]]) g.add(cy(0.04, 0.04, 0.04, P.bolt, 6, x, 1.64, z));
    const tur = new T.Group(); tur.position.set(0, 1.62, -0.25); g.add(tur);
    tur.add(plan([[-1.68, -2.0], [1.68, -2.0], [1.8, 0.5], [1.15, 2.05], [0.35, 2.3], [-0.35, 2.3], [-1.15, 2.05], [-1.8, 0.5]], 0.82, P.olive, 0, 0.07));
    tur.add(plan([[-1.5, -1.8], [1.5, -1.8], [1.6, 0.4], [0.9, 1.9], [-0.9, 1.9], [-1.6, 0.4]], 0.12, P.oliveD, 0.8, 0.04));
    const bk = new T.Group(); bk.position.set(0, 0.25, -2.35); tur.add(bk);   // stowage basket with rolls and boxes
    bk.add(rbox(3.3, 0.06, 0.8, 0.02, P.dark, 0, 0, 0)); for (const x of [-1.6, 1.6]) bk.add(rbox(0.05, 0.4, 0.8, 0.02, P.dark, x, 0.2, 0)); bk.add(rbox(3.3, 0.05, 0.05, 0.02, P.dark, 0, 0.4, -0.4));
    bk.add(cyX(0.2, 1.1, P.tarp, -0.85, 0.24, 0.05)); bk.add(rbox(0.9, 0.36, 0.5, 0.05, P.gearD, 0.35, 0.21, 0)); bk.add(rbox(0.45, 0.3, 0.45, 0.04, P.oliveD, 1.1, 0.18, 0.05));
    const cup = new T.Group(); cup.position.set(-0.7, 0.92, -0.45); tur.add(cup); cup.add(cy(0.36, 0.4, 0.2, P.oliveD, 16)); cup.add(cy(0.3, 0.3, 0.08, P.dark, 16, 0, 0.12, 0));
    const mg = new T.Group(); mg.position.set(0, 0.22, 0.25); cup.add(mg); mg.add(rbox(0.1, 0.12, 0.5, 0.02, P.gun, 0, 0.1, 0)); mg.add(cyZ(0.018, 0.018, 0.6, P.gun, 0, 0.12, 0.5, 6));
    tur.add(rbox(0.5, 0.42, 0.5, 0.06, P.oliveD, 0.85, 1.05, 0.65)); tur.add(rbox(0.4, 0.22, 0.04, 0.03, P.glass, 0.85, 1.1, 0.91));   // gunner's sight
    tur.add(rbox(0.34, 0.3, 0.34, 0.05, P.oliveD, -0.85, 1.25, 0.35)); tur.add(rbox(0.26, 0.15, 0.03, 0.02, P.glass, -0.85, 1.28, 0.53));   // commander's panoramic sight
    tur.add(cy(0.3, 0.3, 0.05, P.oliveD, 14, 0.75, 0.86, -0.85));   // loader's hatch
    tur.add(smokeL(1.55, 0.6, 0.9, 0.5)); tur.add(smokeL(-1.55, 0.6, 0.9, -0.5));
    tur.add(ant(-1.2, 0.82, -1.6, 1.9)); tur.add(ant(1.25, 0.82, -1.7, 1.5));
    for (const sx of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++){ const e = rbox(0.42, 0.28, 0.3, 0.03, c % 2 ? P.olive : P.oliveD, sx*(0.55 + c*0.36), 0.22 + r*0.3, 2.08 - c*0.2); e.rotation.y = -sx*0.5; tur.add(e); }   // ERA blocks on the turret cheeks
    for (let i = 0; i < 6; i++) tur.add(cy(0.035, 0.035, 0.04, P.bolt, 6, -0.7 + Math.cos(i*1.05)*0.42, 1.03, -0.45 + Math.sin(i*1.05)*0.42));   // cupola ring bolts
    const gun = new T.Group(); gun.position.set(0, 0.42, 2.2); tur.add(gun);
    gun.add(rbox(0.82, 0.58, 0.5, 0.08, P.oliveD, 0, 0, 0.05));   // mantlet
    gun.add(cyZ(0.13, 0.14, 1.6, P.oliveD, 0, 0, 1.0, 14)); gun.add(cyZ(0.12, 0.13, 1.6, P.olive, 0, 0, 2.6, 14)); gun.add(cyZ(0.17, 0.17, 0.55, P.oliveD, 0, 0, 2.0, 14));
    gun.add(cyZ(0.105, 0.11, 1.45, P.oliveD, 0, 0, 4.1, 14)); gun.add(cyZ(0.12, 0.12, 0.12, P.dark, 0, 0, 4.85, 14));
    return {g, ext:5.4, ppm:30}; }

  // an 8x8 infantry fighting vehicle (~8 m): faceted hull, remote turret with a 30 mm cannon and missiles, big tyres, stowage, periscopes
  function mIfv(){
    const g = new T.Group();
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) g.add(tyre(0.6, 0.48, sx*1.32, 0.6, 2.55 - i*1.5 - (i > 1 ? 0.25 : 0)));
    g.add(side([[-3.8, 0.62], [2.9, 0.62], [3.95, 1.25], [3.6, 1.6], [2.6, 2.05], [-3.7, 2.1], [-3.9, 1.8]], 2.2, P.olive, 0.06));
    g.add(side([[-3.75, 1.2], [3.3, 1.2], [3.7, 1.45], [2.55, 2.12], [-3.7, 2.18]], 3.02, P.olive, 0.07));      // the sponsons over the wheels
    for (const sx of [-1, 1]){ for (let i = 0; i < 3; i++) g.add(rbox(0.12, 0.42, 1.0, 0.04, P.oliveD, sx*1.55, 1.55, 1.4 - i*1.4)); g.add(rbox(0.07, 0.35, 0.3, 0.02, P.dark, sx*1.52, 1.55, 2.75)); }
    for (const sx of [-0.9, 0.9]){ g.add(rbox(0.28, 0.14, 0.1, 0.03, P.dark, sx, 1.45, 3.82)); g.add(rbox(0.2, 0.08, 0.03, 0.02, P.lamp, sx, 1.45, 3.88)); }
    g.add(rbox(0.6, 0.08, 0.6, 0.03, P.oliveD, -0.7, 2.14, 2.2)); for (const x of [-0.95, -0.7, -0.45]) g.add(rbox(0.12, 0.08, 0.05, 0.02, P.glass, x, 2.18, 2.5));   // driver's hatch and periscopes
    for (let i = 0; i < 4; i++) g.add(rbox(0.9, 0.05, 0.13, 0.02, P.dark, 0.9, 2.15, 1.9 - i*0.2));
    for (const sx of [-1, 1]){ for (let i = 0; i < 9; i++) g.add(cyX(0.028, 0.04, P.bolt, sx*1.53, 1.9, 2.2 - i*0.62, 6)); ad(g, rbox(0.06, 0.12, 0.2, 0.02, P.dark, sx*1.6, 2.05, 3.3)).rotation.y = sx*0.3; }
    g.add(rbox(1.3, 1.0, 0.06, 0.03, P.oliveD, 0, 1.45, -3.87)); g.add(rbox(0.08, 0.1, 0.06, 0.02, P.dark, 0.5, 1.45, -3.91));   // rear door and handle
    g.add(rbox(1.2, 0.08, 0.8, 0.03, P.oliveD, 0, 2.17, -2.6)); g.add(rbox(0.7, 0.3, 0.45, 0.05, P.tarp, 0.9, 2.3, -3.1)); g.add(jerry(-1.2, 2.4, -3.3)); g.add(jerry(-0.95, 2.4, -3.3));
    const tur = new T.Group(); tur.position.set(0, 2.15, -0.15); g.add(tur);
    tur.add(plan([[-1.0, -1.1], [1.0, -1.1], [1.1, 0.3], [0.6, 1.1], [-0.6, 1.1], [-1.1, 0.3]], 0.62, P.olive, 0, 0.06));
    tur.add(rbox(0.44, 0.3, 0.34, 0.05, P.oliveD, 0.6, 0.78, 0.4)); tur.add(rbox(0.3, 0.16, 0.03, 0.02, P.glass, 0.6, 0.8, 0.58));
    tur.add(rbox(0.32, 0.32, 1.3, 0.05, P.oliveD, -1.25, 0.45, -0.1)); ad(tur, cy(0.11, 0.11, 0.02, P.dark, 10, -1.25, 0.45, 0.56)).rotation.x = Math.PI/2;   // missile pod
    tur.add(smokeL(1.05, 0.35, 0.65, 0.6)); tur.add(ant(-0.8, 0.62, -0.9, 1.6));
    const gun = new T.Group(); gun.position.set(0, 0.32, 1.05); tur.add(gun); gun.add(rbox(0.38, 0.3, 0.4, 0.05, P.oliveD, 0, 0, 0.1));
    gun.add(cyZ(0.07, 0.07, 1.2, P.oliveD, 0, 0, 0.8, 10)); gun.add(cyZ(0.042, 0.045, 1.3, P.gun, 0, 0, 2.0, 10)); gun.add(cyZ(0.06, 0.06, 0.16, P.gun, 0, 0, 2.62, 10));
    return {g, ext:4.6, ppm:30}; }

  // a light 4x4 utility vehicle (~4.9 m): wide low body, sloped bonnet with grille, armoured cab, roof gunner's ring with a shield and MG
  function mHmv(){
    const g = new T.Group();
    for (const sx of [-1, 1]) for (const z of [1.48, -1.5]) g.add(tyre(0.47, 0.4, sx*0.98, 0.47, z));
    g.add(side([[-2.45, 0.55], [2.2, 0.55], [2.5, 0.8], [2.42, 1.12], [1.0, 1.3], [-2.45, 1.3]], 2.18, P.olive, 0.06));
    for (const sx of [-1, 1]){ ad(g, side([[1.0, 0.75], [2.15, 0.8], [2.35, 1.05], [0.95, 1.12]], 0.3, P.oliveD, 0.03)).position.x = sx*0.98; ad(g, side([[-2.0, 0.75], [-0.95, 0.75], [-0.95, 1.12], [-2.15, 1.1]], 0.3, P.oliveD, 0.03)).position.x = sx*0.98; }
    g.add(side([[-1.5, 1.26], [0.95, 1.26], [0.55, 1.95], [-1.5, 1.98]], 2.02, P.olive, 0.06));
    const ws = rbox(1.7, 0.6, 0.04, 0.02, P.glass, 0, 1.62, 0.78); ws.rotation.x = -0.52; g.add(ws);
    for (const sx of [-1, 1]) for (const z of [0.25, -0.75]) g.add(rbox(0.03, 0.38, 0.6, 0.02, P.glass, sx*1.02, 1.62, z));
    for (let i = 0; i < 6; i++) g.add(rbox(0.1, 0.24, 0.03, 0.01, P.dark, -0.55 + i*0.22, 0.95, 2.46));
    for (const sx of [-0.8, 0.8]) g.add(rbox(0.16, 0.12, 0.04, 0.02, P.lamp, sx, 1.02, 2.46));
    g.add(rbox(1.98, 0.1, 0.85, 0.03, P.oliveD, 0, 1.33, -2.0)); g.add(rbox(1.2, 0.28, 0.5, 0.05, P.tarp, 0.2, 1.5, -2.05)); g.add(jerry(-0.8, 1.55, -2.25)); ad(g, cyX(0.3, 0.2, P.rubber, 0, 0.98, -2.55)).rotation.set(Math.PI/2, 0, 0);
    const tr = new T.Group(); tr.position.set(0, 1.98, -0.45); g.add(tr); tr.add(cy(0.42, 0.44, 0.16, P.oliveD, 16));
    tr.add(side([[0.3, 0.05], [0.42, 0.05], [0.42, 0.52], [0.3, 0.52]], 0.9, P.oliveD, 0.02)); tr.add(rbox(0.14, 0.14, 0.55, 0.03, P.gun, 0, 0.3, 0.35)); tr.add(cyZ(0.022, 0.022, 0.6, P.gun, 0, 0.3, 0.85, 6));
    g.add(ant(-0.85, 1.95, -1.9, 1.8)); g.add(ant(0.85, 1.95, -1.95, 1.2));
    for (const sx of [-1, 1]){ g.add(rbox(0.04, 0.3, 0.04, 0.01, P.dark, sx*1.15, 1.55, 0.85)); g.add(rbox(0.04, 0.2, 0.14, 0.02, P.glass, sx*1.18, 1.62, 0.85)); }
    g.add(rbox(1.9, 0.16, 0.18, 0.04, P.dark, 0, 0.66, 2.5)); g.add(cyX(0.1, 0.5, P.steel, 0, 0.72, 2.6));   // bumper and winch
    return {g, ext:2.9, ppm:34}; }

  // ---- the one-figure test (index.html ?fig=1) ----
  // a cross-section [(x, y)...] extruded along z (len), rounded edges: a hull's V-shaped belly, a sloped roof line
  function sect(points, len, mat, bev = 0.05){ const sh = new T.Shape(); sh.moveTo(points[0][0], points[0][1]); for (let i = 1; i < points.length; i++) sh.lineTo(points[i][0], points[i][1]); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, {depth:Math.max(0.001, len - 2*bev), bevelEnabled:bev > 0, bevelThickness:bev, bevelSize:bev, bevelSegments:2}); g.translate(0, 0, -(len - 2*bev)/2); return mk(g, mat); }
  // Motorized Infantry's transport (an original generic design, not any real vehicle): a 4x4 armoured troop carrier of about 6.2 m, a boxy body on
  // a V-shaped belly, a sloped nose with two armoured windscreens, four big off-road tyres under squared wheel arches, a rear troop door with a
  // spare wheel, vision blocks along both sides, stowage bins, a jerrycan, two antennas and a roof hatch with a small machine-gun ring. o.rider:
  // a rifleman standing in the hatch (the vehicle on the move: he rides). Baked at 32 directions (the figure turns smoothly)
  function mApc4(o = {}){
    const g = new T.Group(), O = P.olive, OD = P.oliveD;
    for (const sx of [-1, 1]) for (const z of [1.72, -1.55]) g.add(tyre(0.56, 0.44, sx*1.08, 0.56, z));
    ad(g, sect([[-0.5, 0.34], [0.5, 0.34], [1.02, 0.86], [-1.02, 0.86]], 5.4, P.dark, 0.04)).position.z = 0.05;   // the V-shaped belly
    g.add(side([[-2.9, 0.82], [2.42, 0.82], [3.08, 1.12], [3.02, 1.42], [2.05, 2.02], [1.05, 2.22], [-2.9, 2.22]], 2.3, O, 0.07));   // the body: sloped nose, raised crew cab
    ad(g, sect([[-1.15, 0], [1.15, 0], [0.98, 0.22], [-0.98, 0.22]], 3.7, O, 0.05)).position.set(0, 2.2, -1.05);   // the troop compartment's roof, its sides sloped in
    for (const sx of [-1, 1]){ for (const z of [1.72, -1.55]){ const ar = side([[z - 0.78, 1.18], [z + 0.78, 1.18], [z + 0.66, 1.42], [z - 0.66, 1.42]], 0.34, OD, 0.03); ar.position.x = sx*1.12; g.add(ar); }   // squared wheel arches
      for (const z of [0.72, -0.15, -1.0, -1.85]) g.add(rbox(0.05, 0.2, 0.3, 0.02, P.glass, sx*1.17, 1.88, z));   // vision blocks
      g.add(rbox(0.22, 0.42, 1.05, 0.04, OD, sx*1.24, 1.42, -0.55)); g.add(rbox(0.24, 0.05, 1.07, 0.02, P.dark, sx*1.25, 1.64, -0.55));   // stowage bins
      g.add(rbox(0.05, 0.3, 0.5, 0.02, P.dark, sx*1.18, 1.88, 1.42)); g.add(rbox(0.04, 0.22, 0.4, 0.02, P.glass, sx*1.2, 1.9, 1.42)); }   // the cab's side windows
    for (const sx of [-1, 1]){ const ws = rbox(0.92, 0.5, 0.06, 0.03, P.glass, sx*0.5, 1.75, 2.53); ws.rotation.x = -0.92; g.add(ws); const fr = rbox(0.98, 0.56, 0.04, 0.02, P.dark, sx*0.5, 1.74, 2.5); fr.rotation.x = -0.92; g.add(fr); }   // armoured windscreens
    g.add(rbox(2.1, 0.22, 0.2, 0.05, P.dark, 0, 0.92, 3.02)); for (const sx of [-0.78, 0.78]) g.add(rbox(0.2, 0.13, 0.05, 0.02, P.lamp, sx, 1.24, 3.06));   // bumper, lights
    for (let i = 0; i < 5; i++) g.add(rbox(0.32, 0.04, 0.03, 0.01, P.dark, 0, 1.08 + i*0.06, 3.07));   // the grille
    g.add(cyX(0.11, 0.6, P.steel, 0, 0.98, 3.1));   // the winch
    g.add(rbox(1.1, 1.18, 0.08, 0.05, OD, 0.25, 1.48, -2.95)); g.add(rbox(0.06, 0.1, 0.12, 0.02, P.dark, 0.7, 1.45, -3.02)); g.add(rbox(0.3, 0.16, 0.05, 0.02, P.glass, 0.25, 1.85, -3.0));   // the rear troop door, its handle and vision block
    ad(g, cyZ(0.46, 0.46, 0.32, P.rubber, -0.62, 1.42, -3.1, 20)); g.add(cyZ(0.27, 0.27, 0.34, OD, -0.62, 1.42, -3.1, 14));   // the spare wheel
    g.add(jerry(0.95, 1.35, -3.06, Math.PI/2)); g.add(jerry(1.12, 1.35, -3.06, Math.PI/2));   // jerrycans
    g.add(rbox(1.3, 0.22, 0.7, 0.05, P.tarp, -0.35, 2.52, -2.25)); g.add(rbox(0.5, 0.16, 0.42, 0.04, OD, 0.55, 2.48, -2.45));   // roof stowage
    g.add(ant(-0.95, 2.4, -2.6, 2.0)); g.add(ant(0.95, 2.4, -2.62, 1.4));
    // the roof hatch: a ring mount with a small machine gun and its shield
    const hz = -0.45, ring = new T.Group(); ring.position.set(0, 2.42, hz); g.add(ring);
    ad(ring, mk(new T.TorusGeometry(0.42, 0.06, 8, 24), OD, 0, 0.02, 0)).rotation.x = Math.PI/2; ring.add(cy(0.36, 0.36, 0.04, P.dark, 18, 0, -0.01, 0));
    ring.add(side([[0.2, 0.05], [0.34, 0.05], [0.34, 0.52], [0.2, 0.46]], 0.78, OD, 0.02)); ring.add(rbox(0.1, 0.1, 0.62, 0.02, P.gun, 0.12, 0.34, 0.45)); ring.add(cyZ(0.022, 0.022, 0.5, P.gun, 0.12, 0.36, 0.95, 6));
    const lid = rbox(0.78, 0.06, 0.74, 0.03, OD, 0, 2.66, hz - 0.68); lid.rotation.x = -1.2; g.add(lid);   // the hatch lid, raised
    if (o.rider){ const m = mSoldier({}); m.position.set(0, 2.42 - 1.05, hz - 0.1); m.rotation.y = 0.15; g.add(m); }   // the rifleman riding in the hatch (only his chest, arms and helmet show above the roof)
    return {g, ext:3.4, ppm:30, dirs:32}; }
  // Motorized Infantry's rifleman alone, a little over his transport's scale: frame 0 standing at the ready, 1-4 a walk cycle (both thighs swing,
  // a slight bob), 5 kneeling, aiming. Each frame is a soldier of its own, only that one shown while it is rendered
  // (kit 'ctr': the Contract Riflemen's one figure, a contractor in mixed, unmarked kit and a boonie hat, the same for every nation: MERCENARIES 7)
  function mRifleman(kit){ const g = new T.Group(), F = [];
    const add = o => { const s0 = mSoldier(Object.assign({kit}, o)); s0.visible = false; g.add(s0); F.push(s0); };
    add({}); for (let i = 0; i < 4; i++){ const ph = i/4*Math.PI*2, sw = Math.sin(ph)*0.5; add({stride:[sw, -sw], bend:[0.08 + Math.max(0, -sw)*0.9, 0.08 + Math.max(0, sw)*0.9], bob:Math.abs(Math.cos(ph))*0.05}); }
    add({kneel:true, aim:true}); footShade(g, 0, 0.04, 0.8, 0.64);
    return {g, ext:1.25, ppm:24, look:0.85, shade:false, frames:F.length, pose:f => F.forEach((s0, i) => { s0.visible = i === f; })}; }
  // an unidentified army close in: a neutral shape that tells nothing of what it is (fog of war): on land a low load under a plain grey tarp on
  // a hidden chassis, at sea a plain grey hull with a low block on it. Same size for every army; no team colour, no camouflage
  const NEU = {tarp:pbr(0x55585a, 0.97, 0, {grain:0.2, gs:12, dust:0.2}), body:pbr(0x45484a, 0.8, 0.1, {grain:0.12, dust:0.15}), hull:pbr(0x5e6467, 0.65, 0.2, {grain:0.08, dust:0})};
  function mUnk(sea){ const g = new T.Group();
    if (sea){ g.add(plan(hullPts(7.4, 1.05), 0.95, NEU.hull, -0.1, 0.03)); g.add(plan(hullPts(7.0, 0.95), 0.03, P.deck, 1.03, 0)); g.add(foam(7.4, 1.05));
      g.add(rbox(0.7, 0.55, 2.2, 0.08, NEU.hull, 0, 1.3, -0.4)); g.add(rbox(0.5, 0.35, 0.9, 0.06, NEU.hull, 0, 1.75, -0.2)); return {g, ext:4.4, ppm:34, sea:true}; }
    g.add(rbox(2.0, 0.5, 4.8, 0.1, NEU.body, 0, 0.62, 0)); for (const sx of [-1, 1]) for (const z of [1.6, 0, -1.6]) g.add(cyX(0.42, 0.34, P.rubber, sx*0.95, 0.42, z));
    g.add(rbox(2.2, 1.1, 5.0, 0.32, NEU.tarp, 0, 1.4, -0.05)); const top = cyZ(1.1, 1.1, 4.9, NEU.tarp, 0, 1.92, -0.05, 22); top.scale.set(1, 0.32, 1); g.add(top);
    for (let i = 0; i < 4; i++) g.add(rbox(2.24, 0.05, 0.06, 0.02, P.dark, 0, 1.2, 1.8 - i*1.2));   // tie-down straps
    return {g, ext:3.2, ppm:34}; }

  // a 6x6 supply truck (~8 m): forward cab with windows and grille, cargo bed under a camouflaged tilt with hoops, spare wheel, fuel tank
  function mTruck(){
    const g = new T.Group();
    for (const sx of [-1, 1]) for (const z of [2.4, -0.95, -2.25]) g.add(tyre(0.55, 0.42, sx*1.05, 0.55, z));
    g.add(rbox(1.5, 0.3, 6.6, 0.04, P.dark, 0, 0.88, -0.1));
    g.add(side([[1.6, 0.95], [3.45, 0.95], [3.52, 1.75], [3.25, 2.75], [1.6, 2.8]], 2.36, P.olive, 0.07));
    ad(g, rbox(2.0, 0.6, 0.04, 0.02, P.glass, 0, 2.25, 3.32)).rotation.x = -0.1; for (const sx of [-1, 1]) g.add(rbox(0.03, 0.5, 0.8, 0.02, P.glass, sx*1.19, 2.3, 2.6));
    for (let i = 0; i < 7; i++) g.add(rbox(0.12, 0.42, 0.03, 0.01, P.dark, -0.6 + i*0.2, 1.4, 3.52));
    for (const sx of [-1, 1]){ g.add(rbox(0.1, 0.35, 0.1, 0.02, P.dark, sx*1.28, 2.35, 3.2)); g.add(rbox(0.5, 0.1, 0.9, 0.03, P.oliveD, sx*1.05, 1.15, 2.4)); }
    g.add(rbox(2.4, 0.42, 4.7, 0.04, P.oliveD, 0, 1.2, -1.05));
    g.add(rbox(2.36, 1.12, 4.6, 0.06, P.tarp, 0, 1.96, -1.05)); const roof = cyZ(1.18, 1.18, 4.6, P.tarp, 0, 2.48, -1.05, 22); roof.scale.set(1, 0.24, 1); g.add(roof);
    for (let i = 0; i < 5; i++) g.add(rbox(2.4, 0.07, 0.06, 0.02, P.gear, 0, 2.52 + (i % 4 ? 0.06 : 0), 1.2 - i*1.12));
    g.add(cyX(0.28, 0.85, P.dark, -1.0, 0.95, 0.6)); ad(g, cyX(0.5, 0.36, P.rubber, 0, 1.35, 1.25)).rotation.set(0, 0, 0);
    for (const sx of [-1, 1]){ g.add(rbox(0.05, 0.4, 0.04, 0.01, P.dark, sx*1.38, 2.45, 3.0)); g.add(rbox(0.04, 0.26, 0.16, 0.02, P.glass, sx*1.4, 2.5, 3.0));   // mirrors
      g.add(rbox(0.5, 0.42, 0.03, 0.01, P.rubber, sx*1.05, 0.62, -2.95)); for (let i = 0; i < 4; i++) g.add(rbox(0.03, 1.0, 0.05, 0.01, P.gearD, sx*1.2, 1.95, 0.6 - i*1.1)); }   // mud flaps, tie straps
    return {g, ext:4.4, ppm:28}; }

  function mArt(){   // a wheeled self-propelled howitzer: 6x6 truck chassis, armoured cab, a turntable at the back and a long 155 mm barrel raised high over the cab
    const g = new T.Group();
    for (const sx of [-1, 1]) for (const z of [2.45, -0.75, -2.15]) g.add(tyre(0.6, 0.46, sx*1.12, 0.6, z));
    g.add(rbox(1.6, 0.36, 7.0, 0.05, P.dark, 0, 0.98, -0.15));
    g.add(side([[1.55, 0.98], [3.55, 0.98], [3.65, 1.75], [3.2, 2.6], [1.55, 2.62]], 2.5, P.olive, 0.07));   // armoured cab
    ad(g, rbox(2.0, 0.42, 0.04, 0.02, P.glass, 0, 2.2, 3.4)).rotation.x = -0.5; for (const sx of [-1, 1]) g.add(rbox(0.03, 0.36, 0.7, 0.02, P.glass, sx*1.26, 2.2, 2.55));
    for (let i = 0; i < 7; i++) g.add(rbox(0.12, 0.4, 0.03, 0.01, P.dark, -0.6 + i*0.2, 1.42, 3.62));
    for (const sx of [-1, 1]) g.add(rbox(0.5, 0.1, 0.95, 0.03, P.oliveD, sx*1.12, 1.24, 2.45));   // mudguards
    g.add(rbox(2.5, 0.34, 4.9, 0.05, P.oliveD, 0, 1.32, -1.15));   // the gun deck
    for (const sx of [-1, 1]){ g.add(rbox(0.36, 0.5, 1.5, 0.05, P.olive, sx*1.0, 1.72, -0.2)); g.add(rbox(0.06, 0.34, 1.2, 0.02, P.dark, sx*1.2, 1.72, -0.2)); }   // ammunition lockers
    const sp = new T.Group(); sp.position.set(0, 1.0, -3.7); sp.rotation.x = 0.55; g.add(sp); sp.add(rbox(2.3, 1.1, 0.16, 0.04, P.oliveD, 0, -0.35, 0));   // the recoil spade, raised for the road
    const mount = new T.Group(); mount.position.set(0, 1.5, -2.1); g.add(mount);
    mount.add(cy(0.85, 0.95, 0.3, P.oliveD, 18, 0, 0.15, 0));
    for (const sx of [-1, 1]) mount.add(side([[-0.7, 0.25], [0.8, 0.25], [0.35, 1.45], [-0.45, 1.45]], 0.16, P.olive, 0.03)).position.x = sx*0.55;   // trunnion cheeks
    const gun = new T.Group(); gun.position.set(0, 1.25, 0.05); gun.rotation.x = -0.42; mount.add(gun);   // raised ~24 degrees
    gun.add(rbox(0.8, 0.62, 1.7, 0.08, P.oliveD, 0, 0, -0.15)); gun.add(cyZ(0.21, 0.22, 1.5, P.olive, 0, 0.02, 1.2, 14));   // cradle and recuperators
    gun.add(cyZ(0.13, 0.15, 6.6, P.olive, 0, 0.05, 4.45, 14)); gun.add(cyZ(0.2, 0.2, 0.3, P.oliveD, 0, 0.05, 3.0, 12));   // the long barrel and its fume extractor
    gun.add(rbox(0.5, 0.34, 0.62, 0.05, P.dark, 0, 0.05, 7.85));   // muzzle brake
    g.add(rbox(1.1, 0.36, 0.7, 0.05, P.tarp, -0.7, 1.68, -3.2)); g.add(jerry(0.95, 1.72, -3.25)); g.add(ant(-1.0, 2.6, 1.8, 1.4));
    return {g, ext:6.2, ppm:28}; }

  // a rocket launcher on a 6x6 truck: armoured cab, launcher with two six-tube pods raised a little
  function mMlrs(){
    const g = new T.Group();
    for (const sx of [-1, 1]) for (const z of [2.3, -0.9, -2.2]) g.add(tyre(0.56, 0.44, sx*1.08, 0.56, z));
    g.add(rbox(1.6, 0.36, 6.6, 0.05, P.dark, 0, 0.92, -0.1));
    g.add(side([[1.5, 0.95], [3.45, 0.95], [3.55, 1.7], [3.15, 2.75], [1.5, 2.78]], 2.5, P.olive, 0.07));
    ad(g, rbox(2.0, 0.45, 0.04, 0.02, P.glass, 0, 2.3, 3.32)).rotation.x = -0.45; for (const sx of [-1, 1]) g.add(rbox(0.03, 0.4, 0.7, 0.02, P.glass, sx*1.26, 2.3, 2.5));
    for (let i = 0; i < 7; i++) g.add(rbox(0.12, 0.4, 0.03, 0.01, P.dark, -0.6 + i*0.2, 1.4, 3.52));
    g.add(rbox(2.5, 0.3, 4.6, 0.05, P.oliveD, 0, 1.25, -1.0)); g.add(cy(0.6, 0.7, 0.35, P.oliveD, 16, 0, 1.55, -1.6));
    const pod = new T.Group(); pod.position.set(0, 1.85, -1.4); pod.rotation.x = -0.18; g.add(pod);
    for (const sx of [-0.62, 0.62]){ pod.add(rbox(1.15, 1.0, 4.0, 0.06, P.olive, sx, 0.55, 0.2)); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++){ const t = cyZ(0.14, 0.14, 0.04, P.dark, sx - 0.36 + c*0.36, 0.32 + r*0.46, 2.21, 12); pod.add(t); } pod.add(rbox(1.0, 0.06, 3.6, 0.02, P.oliveD, sx, 1.07, 0.2)); }
    g.add(ant(-1.0, 2.75, 1.8, 1.4));
    return {g, ext:4.3, ppm:28}; }

  // a self-propelled air defence launcher on an 8x8: cab, four canisters raised on a frame, a folding radar panel
  function mSam(){
    const g = new T.Group();
    for (const sx of [-1, 1]) for (const z of [3.2, 1.9, -1.4, -2.7]) g.add(tyre(0.56, 0.42, sx*1.15, 0.56, z));
    g.add(rbox(2.0, 0.42, 8.6, 0.05, P.dark, 0, 0.95, 0.2));
    g.add(side([[2.75, 1.0], [4.45, 1.0], [4.55, 1.75], [4.2, 2.65], [2.75, 2.7]], 2.55, P.olive, 0.07));
    ad(g, rbox(2.1, 0.5, 0.04, 0.02, P.glass, 0, 2.28, 4.35)).rotation.x = -0.4; for (let i = 0; i < 7; i++) g.add(rbox(0.12, 0.42, 0.03, 0.01, P.dark, -0.6 + i*0.2, 1.4, 4.52));
    g.add(rbox(2.5, 0.35, 5.8, 0.05, P.oliveD, 0, 1.28, -0.4));
    const lau = new T.Group(); lau.position.set(0, 1.6, -3.0); lau.rotation.x = -0.32; g.add(lau);
    for (let i = 0; i < 4; i++){ const x = -0.84 + i*0.56; lau.add(cyZ(0.26, 0.26, 5.4, P.olive, x, 0.3, 2.7, 16)); lau.add(cyZ(0.27, 0.27, 0.12, P.oliveD, x, 0.3, 5.35, 16)); lau.add(cyZ(0.27, 0.27, 0.12, P.oliveD, x, 0.3, 0.1, 16)); }
    lau.add(rbox(2.4, 0.12, 0.3, 0.03, P.dark, 0, 0.0, 1.0)); lau.add(rbox(2.4, 0.12, 0.3, 0.03, P.dark, 0, 0.0, 4.0));
    const rad = rbox(1.5, 1.0, 0.14, 0.04, P.oliveD, 0, 3.15, 2.3); rad.rotation.x = -0.35; g.add(rad); g.add(rbox(0.15, 0.6, 0.15, 0.03, P.dark, 0, 2.7, 2.35));
    return {g, ext:5.4, ppm:26}; }

  // naval: the hull is cut at the waterline (a clipping plane at y = WL) and a faint foam line hugs it
  const WL = 0.32;
  function hullPts(L, B, bowK = 0.32){ const o = []; for (let i = 0; i <= 12; i++){ const u = i/12, z = L/2 - u*L*bowK, x = B/2*Math.sin(u*Math.PI/2); o.push([x, z]); }
    o.push([B/2, -L*0.3], [B*0.46, -L/2]); const l = o.length; for (let i = l - 1; i >= 0; i--) o.push([-o[i][0], o[i][1]]); return o; }
  function foam(L, B, hp = hullPts){ const pts = hp(L*1.02, B*1.12), sh = new T.Shape(); sh.moveTo(pts[0][0], -pts[0][1]); for (const p of pts) sh.lineTo(p[0], -p[1]);
    const hole = new T.Path(); const q = hp(L*0.97, B*0.9); hole.moveTo(q[0][0], -q[0][1]); for (const p of q.slice().reverse()) hole.lineTo(p[0], -p[1]); sh.holes.push(hole);
    const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI/2); const m = mk(g, P.foam, 0, WL + 0.01, 0); m.castShadow = false; m.receiveShadow = false; return m; }
  // a modern warship (frigate, or the longer cruiser with two superstructures, two guns and two missile fields): a dark hull with a black boot top,
  // a knuckle strake and a pale deck edge, a stepped superstructure with bridge windows, radar faces, a mast with a radome, close-in guns, canted
  // anti-ship missile racks, a hangar and a marked flight deck, boats in their davits
  function mShip(kind){
    const g = new T.Group(), big = kind === 'crui', L = big ? 8.8 : 7.4, B = big ? 1.12 : 1.0;
    g.add(plan(hullPts(L, B), 0.95, P.navyD, -0.1, 0.03));
    g.add(plan(hullPts(L*1.004, B*1.014), 0.13, P.dark, WL - 0.05, 0.02));   // boot top
    g.add(plan(hullPts(L*1.0, B*1.02), 0.3, P.navy, 0.75, 0.03));
    g.add(plan(hullPts(L*1.006, B*1.035), 0.035, P.navyD, 0.73, 0.01));   // knuckle strake
    g.add(plan(hullPts(L*0.985, B*0.975), 0.012, P.white, 1.045, 0));   // pale deck edge (the lifelines)
    g.add(plan(hullPts(L*0.96, B*0.9), 0.02, P.deck, 1.052, 0));
    g.add(foam(L, B));
    for (const sx of [-1, 1]) g.add(rbox(0.05, 0.08, 0.14, 0.01, P.dark, sx*B*0.33, 0.92, L*0.4));   // hawse pipes
    // a close-in gun mount: pedestal and radome
    const ciws = (par, x, y, z) => { par.add(cy(0.09, 0.11, 0.1, P.navy, 10, x, y + 0.05, z)); par.add(cy(0.08, 0.08, 0.12, P.white, 12, x, y + 0.16, z)); par.add(sph(0.08, P.white, x, y + 0.22, z, 1, 0.9, 1)); par.add(cyZ(0.012, 0.012, 0.16, P.dark, x, y + 0.13, z + 0.12, 6)); };
    // a superstructure block: two stepped tiers, bridge windows, radar faces on its front corners
    const block = (z0, len, wide, tall, bridge) => { const sup = new T.Group(); sup.position.set(0, 1.05, z0); g.add(sup); const hw = B*wide;
      sup.add(plan([[-hw, -len/2], [hw, -len/2], [hw, len*0.35], [hw*0.68, len/2], [-hw*0.68, len/2], [-hw, len*0.35]], tall, P.navy, 0, 0.03));
      sup.add(plan([[-hw*0.8, -len*0.2], [hw*0.8, -len*0.2], [hw*0.8, len*0.3], [hw*0.55, len*0.42], [-hw*0.55, len*0.42], [-hw*0.8, len*0.3]], tall*0.78, P.navy, tall, 0.03));
      if (bridge){ ad(sup, rbox(hw*1.15, 0.06, 0.03, 0.008, P.glass, 0, tall*1.6, len*0.43)).rotation.x = -0.35;
        for (const sx of [-1, 1]){ const f = rbox(0.02, tall*0.55, len*0.22, 0.004, P.dark, sx*hw*0.74, tall*1.32, len*0.3); f.rotation.y = sx*0.5; sup.add(f); } }   // radar faces
      for (const sx of [-1, 1]) sup.add(rbox(0.012, 0.03, len*0.7, 0.004, P.navyD, sx*(hw + 0.004), tall*0.55, -len*0.05));   // panel line
      return sup; };
    const mast = (par, y, z, hi) => { const m = new T.Group(); m.position.set(0, y, z); par.add(m); m.add(plan([[-0.17, -0.22], [0.17, -0.22], [0.11, 0.18], [-0.11, 0.18]], 0.55*hi, P.navy, 0, 0.02));
      m.add(cy(0.025, 0.04, 0.55*hi, P.dark, 6, 0, 0.82*hi, 0)); m.add(rbox(0.48, 0.035, 0.06, 0.01, P.dark, 0, 0.92*hi, 0)); m.add(rbox(0.3, 0.03, 0.05, 0.01, P.dark, 0, 1.02*hi, 0));
      m.add(sph(0.13, P.white, 0, 0.62*hi, 0, 1, 1.05, 1)); m.add(rbox(0.26, 0.12, 0.03, 0.01, P.dark, 0, 0.75*hi, 0.12)); return m; };
    const gun = (z, back) => { const t = new T.Group(); t.position.set(0, 1.06, z); t.rotation.y = back ? Math.PI : 0; g.add(t);
      t.add(plan([[-0.2, -0.24], [0.2, -0.24], [0.17, 0.16], [0, 0.3], [-0.17, 0.16]], 0.22, P.navy, 0, 0.03)); t.add(cyZ(0.032, 0.04, 0.8, P.navyD, 0, 0.13, 0.62, 8)); t.add(cy(0.24, 0.26, 0.04, P.navyD, 14, 0, 0.0, 0)); };
    const vls = (z, nx, nz) => { g.add(rbox(nx*0.15 + 0.08, 0.04, nz*0.15 + 0.08, 0.01, P.dark, 0, 1.07, z)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.add(rbox(0.11, 0.015, 0.11, 0.004, P.navyD, (i - (nx - 1)/2)*0.15, 1.095, z + (j - (nz - 1)/2)*0.15)); };
    const racks = (z) => { for (const sx of [-1, 1]) for (let i = 0; i < 2; i++){ const r = rbox(0.1, 0.1, 0.62, 0.02, P.navyD, sx*(0.1 + i*0.12), 1.16, z); r.rotation.x = -0.32; r.rotation.y = sx*0.25; g.add(r); } };
    const funnel = (par, z, y) => { const f = plan([[-0.19, -0.28], [0.19, -0.28], [0.16, 0.24], [-0.16, 0.24]], 0.46, P.navyD, y, 0.03); f.position.z = z; par.add(f); par.add(rbox(0.28, 0.035, 0.42, 0.01, P.dark, 0, y + 0.47, z)); };
    if (!big){
      gun(L*0.33); vls(L*0.2, 4, 2);
      const sup = block(0.15, 2.7, 0.38, 0.5, true); mast(sup, 0.88, 0.25, 1.15); ciws(sup, 0, 0.9, 1.0); funnel(sup, -0.7, 0.5); racks(-0.75 + 0.15 - 0.2);
      sup.add(rbox(B*0.5, 0.36, 0.02, 0.01, P.dark, 0, 0.22, -1.36)); ciws(sup, 0, 0.5, -1.15);   // hangar door, aft gun mount
      for (const sx of [-1, 1]) g.add(rbox(0.16, 0.12, 0.5, 0.04, P.white, sx*B*0.42, 1.2, -0.1));   // boats
    } else {
      gun(L*0.36); vls(L*0.25, 4, 4); gun(-L*0.4, true); vls(-L*0.29, 4, 3);
      const fwd = block(L*0.06, 2.0, 0.4, 0.55, true); mast(fwd, 0.95, -0.15, 1.25); ciws(fwd, 0, 0.98, 0.75); funnel(fwd, -0.75, 0.55);
      const aft = block(-L*0.13, 1.4, 0.34, 0.45, false); mast(aft, 0.78, -0.1, 0.9); funnel(aft, 0.35, 0.45); ciws(aft, 0, 0.45, -0.6); racks(-L*0.04);
      for (const sx of [-1, 1]) g.add(rbox(0.16, 0.12, 0.5, 0.04, P.white, sx*B*0.43, 1.2, -L*0.02));   // boats
    }
    if (!big){ const hd = new T.Group(); hd.position.set(0, 1.07, -L*0.38); g.add(hd); hd.add(rbox(B*0.84, 0.02, 1.15, 0.01, P.deck, 0, 0, 0));
      ad(hd, mk(new T.RingGeometry(0.26, 0.31, 24), P.white, 0, 0.02, 0)).rotation.x = -Math.PI/2; hd.add(rbox(0.03, 0.005, 0.5, 0.002, P.white, 0, 0.02, 0.5)); }
    return {g, ext:big ? 4.9 : 4.2, ppm:34, sea:true}; }
  // a military landing ship (amphibious transport, the map's look of troops at sea): a grey blunt-bowed hull, the lowered bow ramp, an open vehicle deck
  // with trucks, a tank and containers lashed on it, a small bridge, funnel and mast aft, a crane and boats
  function lstPts(L, B){ const bw = B*0.3, o = [[bw, L/2], [B*0.47, L/2 - L*0.06], [B/2, L/2 - L*0.16], [B/2, -L*0.3], [B*0.46, -L/2]]; const l = o.length; for (let i = l - 1; i >= 0; i--) o.push([-o[i][0], o[i][1]]); return o; }
  function mLst(){
    const g = new T.Group(), L = 8.0, B = 1.3;
    g.add(plan(lstPts(L, B), 0.95, P.navyD, -0.1, 0.03));
    g.add(plan(lstPts(L*1.004, B*1.014), 0.13, P.dark, WL - 0.05, 0.02));
    g.add(plan(lstPts(L*1.0, B*1.02), 0.3, P.navy, 0.75, 0.03));
    g.add(plan(lstPts(L*1.006, B*1.035), 0.035, P.navyD, 0.73, 0.01));
    g.add(plan(lstPts(L*0.985, B*0.975), 0.012, P.white, 1.045, 0));
    g.add(plan(lstPts(L*0.96, B*0.9), 0.02, P.deck, 1.052, 0));
    g.add(foam(L, B, lstPts));
    // the bow ramp, lowered a little over the bow, with its hinge arms, lashing bars and a pale edge
    const rp = new T.Group(); rp.position.set(0, 1.1, L/2 - 0.12); rp.rotation.x = 0.28; g.add(rp);
    rp.add(rbox(B*0.58, 0.05, 1.0, 0.02, P.navyD, 0, 0, 0.42)); rp.add(rbox(B*0.58, 0.012, 0.04, 0.004, P.white, 0, 0.03, 0.92));
    for (let i = 0; i < 4; i++) rp.add(rbox(B*0.5, 0.012, 0.025, 0.004, P.dark, 0, 0.03, 0.15 + i*0.2));
    for (const sx of [-1, 1]){ rp.add(rbox(0.04, 0.1, 1.0, 0.01, P.navy, sx*B*0.3, 0.04, 0.42)); g.add(rbox(0.05, 0.3, 0.05, 0.01, P.dark, sx*B*0.22, 1.2, L/2 - 0.4)); }
    g.add(rbox(B*0.74, 0.06, 0.16, 0.02, P.navy, 0, 1.12, L/2 - 0.16));   // the bow door frame
    // the open vehicle deck: a low rail along both sides and what it carries
    for (const sx of [-1, 1]) g.add(rbox(0.025, 0.1, L*0.58, 0.008, P.white, sx*B*0.45, 1.12, L*0.14));
    const truck = (x, z, r, mat) => { const t = new T.Group(); t.position.set(x, 1.06, z); t.rotation.y = r; g.add(t);
      t.add(rbox(0.38, 0.22, 0.78, 0.03, mat, 0, 0.17, -0.12)); t.add(rbox(0.34, 0.3, 0.26, 0.04, P.oliveD, 0, 0.21, 0.42)); ad(t, rbox(0.3, 0.07, 0.02, 0.01, P.glass, 0, 0.3, 0.56));
      t.add(rbox(0.36, 0.2, 0.62, 0.05, P.tarp, 0, 0.36, -0.2)); for (const sx of [-1, 1]) for (const z2 of [0.35, -0.3]) t.add(cyX(0.07, 0.06, P.rubber, sx*0.18, 0.08, z2)); };
    const tank = (x, z, r) => { const t = new T.Group(); t.position.set(x, 1.06, z); t.rotation.y = r; g.add(t);
      t.add(rbox(0.46, 0.16, 0.92, 0.04, P.olive, 0, 0.14, 0)); for (const sx of [-1, 1]) t.add(rbox(0.1, 0.13, 0.96, 0.04, P.track, sx*0.22, 0.1, 0));
      t.add(rbox(0.34, 0.14, 0.42, 0.05, P.olive, 0, 0.29, -0.05)); t.add(cyZ(0.025, 0.025, 0.62, P.gun, 0, 0.3, 0.5, 8)); };
    const cont = (x, z, mat, h = 1) => { const c = rbox(0.4, 0.3, 0.9, 0.02, mat, x, 1.21, z); g.add(c); if (h > 1) g.add(rbox(0.4, 0.3, 0.9, 0.02, mat === P.hullR ? P.olive : P.hullR, x, 1.51, z)); g.add(rbox(0.012, 0.3, 0.9, 0.004, P.dark, x - 0.1, 1.21, z)); g.add(rbox(0.012, 0.3, 0.9, 0.004, P.dark, x + 0.1, 1.21, z)); };
    truck(-0.3, L*0.31, 0, P.olive); tank(0.3, L*0.3, 0); truck(0.31, L*0.1, 0, P.oliveD); truck(-0.3, L*0.12, 0, P.olive); tank(-0.3, -L*0.07, 0); truck(0.3, -L*0.08, 0, P.olive);
    cont(0, L*0.2 - 0.05, P.steel, 0);
    // the superstructure aft: bridge with windows, a funnel, a mast with radar, a crane and boats
    const sup = new T.Group(); sup.position.set(0, 1.05, -L*0.33); g.add(sup); const hw = B*0.36;
    sup.add(plan([[-hw, -0.8], [hw, -0.8], [hw, 0.6], [hw*0.7, 0.8], [-hw*0.7, 0.8], [-hw, 0.6]], 0.55, P.navy, 0, 0.03));
    sup.add(plan([[-hw*0.82, -0.5], [hw*0.82, -0.5], [hw*0.82, 0.55], [hw*0.55, 0.7], [-hw*0.55, 0.7], [-hw*0.82, 0.55]], 0.42, P.navy, 0.55, 0.03));
    ad(sup, rbox(hw*1.5, 0.07, 0.03, 0.008, P.glass, 0, 0.82, 0.7)).rotation.x = -0.3; ad(sup, rbox(hw*1.6, 0.06, 0.03, 0.008, P.glass, 0, 0.36, 0.82)).rotation.x = -0.2;
    for (const sx of [-1, 1]) sup.add(rbox(0.012, 0.03, 1.0, 0.004, P.navyD, sx*(hw + 0.004), 0.3, 0.0));
    sup.add(plan([[-0.19, -0.26], [0.19, -0.26], [0.15, 0.22], [-0.15, 0.22]], 0.5, P.navyD, 0.97, 0.03)).position.z = -0.35; sup.add(rbox(0.28, 0.035, 0.4, 0.01, P.dark, 0, 1.48, -0.35));
    sup.add(cy(0.025, 0.04, 0.6, P.dark, 6, 0, 1.25, 0.3)); sup.add(rbox(0.5, 0.035, 0.06, 0.01, P.dark, 0, 1.45, 0.3)); sup.add(rbox(0.26, 0.03, 0.12, 0.01, P.dark, 0, 1.58, 0.3));
    const cr = new T.Group(); cr.position.set(B*0.32, 1.06, -L*0.46); g.add(cr); cr.add(cy(0.05, 0.07, 0.8, P.navyD, 8, 0, 0.4, 0)); const ar = rbox(0.06, 0.06, 1.0, 0.01, P.navyD, 0, 0.8, 0.4); ar.rotation.x = 0.3; cr.add(ar);
    for (const sx of [-1, 1]) g.add(rbox(0.15, 0.1, 0.46, 0.04, P.white, sx*B*0.46, 1.17, -L*0.18));   // boats
    return {g, ext:4.6, ppm:34, sea:true}; }
  function mSub(){
    const g = new T.Group(), pr = [];
    for (let i = 0; i <= 20; i++){ const u = i/20, r = Math.pow(Math.sin(Math.min(1, u*1.6)*Math.PI/2), 0.6)*(u > 0.75 ? 1 - Math.pow((u - 0.75)/0.25, 2)*0.92 : 1)*0.56 + 0.01; pr.push(new T.Vector2(r, (u - 0.5)*8.6)); }
    const hull = mk(new T.LatheGeometry(pr, 28), P.sub); hull.rotation.x = -Math.PI/2; hull.position.y = WL - 0.2; hull.scale.set(1, 1, 1); g.add(hull);
    const sail = plan([[-0.16, -0.6], [0.16, -0.6], [0.16, 0.35], [0.0, 0.72], [-0.16, 0.35]], 0.95, P.sub, WL + 0.18, 0.05); sail.position.z = 1.6; g.add(sail);
    g.add(rbox(1.3, 0.05, 0.3, 0.02, P.sub, 0, WL + 0.75, 1.75)); g.add(cy(0.03, 0.03, 0.4, P.dark, 6, 0, WL + 1.3, 1.5)); g.add(cy(0.04, 0.04, 0.3, P.dark, 6, 0.06, WL + 1.25, 1.75));
    const fin = rbox(0.06, 0.7, 0.6, 0.02, P.sub, 0, WL + 0.2, -4.0); g.add(fin);
    g.add(foam(7.4, 0.8));
    return {g, ext:4.6, ppm:32, sea:true}; }
  function mCarr(){
    const g = new T.Group(), L = 11, B = 1.75;
    g.add(plan(hullPts(L, B, 0.25), 1.1, P.navyD, -0.1, 0.03));
    g.add(plan([[0, L*0.5], [B*0.8, L*0.4], [B*1.05, L*0.05], [B*1.05, -L*0.48], [-B*0.7, -L*0.48], [-B*1.25, -L*0.1], [-B*1.25, L*0.12], [-B*0.6, L*0.42]], 0.16, P.deck, 1.0, 0.02));
    g.add(foam(L, B));
    const ln = (x0, z0, x1, z1, w, mat) => { const l = Math.hypot(x1 - x0, z1 - z0), o = rbox(w, 0.01, l, 0.003, mat, (x0 + x1)/2, 1.165, (z0 + z1)/2); o.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(o); };
    ln(-B*0.1, L*0.47, -B*0.1, L*0.05, 0.04, P.white); ln(B*0.45, L*0.4, B*0.45, L*0.05, 0.04, P.white); ln(-B*1.0, -L*0.0, B*0.1, -L*0.45, 0.04, P.white); ln(-B*0.6, -L*0.05, B*0.5, -L*0.45, 0.03, P.white);
    const isl = new T.Group(); isl.position.set(B*0.85, 1.16, -L*0.08); g.add(isl);
    isl.add(plan([[-0.22, -0.9], [0.22, -0.9], [0.22, 0.8], [-0.22, 0.8]], 0.85, P.navy, 0, 0.03)); isl.add(plan([[-0.2, -0.45], [0.2, -0.45], [0.2, 0.55], [-0.2, 0.55]], 0.45, P.navy, 0.85, 0.03));
    isl.add(rbox(0.42, 0.06, 0.04, 0.01, P.glass, 0, 1.15, 0.56)); isl.add(cy(0.03, 0.04, 0.7, P.dark, 6, 0, 1.6, 0)); isl.add(rbox(0.5, 0.05, 0.1, 0.01, P.dark, 0, 1.7, 0)); isl.add(rbox(0.3, 0.2, 0.2, 0.03, P.white, 0, 1.45, 0.25));
    const jetOn = (x, z, r) => { const p = new T.Group(); p.position.set(x, 1.2, z); p.rotation.y = r; g.add(p);
      p.add(cyZ(0.07, 0.09, 1.15, P.air, 0, 0.04, 0, 10)); p.add(plan([[0, 0.25], [0.48, -0.25], [0.48, -0.36], [-0.48, -0.36], [-0.48, -0.25]], 0.03, P.air, 0.02, 0.01)); p.add(plan([[0, -0.38], [0.2, -0.58], [-0.2, -0.58]], 0.02, P.air, 0.03, 0.005)); };
    jetOn(-0.6, L*0.3, 0.1); jetOn(0.3, L*0.22, -0.2); jetOn(-0.9, -L*0.28, 0.9); jetOn(-0.3, -L*0.38, 0.95); jetOn(B*0.55, -L*0.32, 0);
    return {g, ext:6.2, ppm:30, sea:true}; }

  // aircraft parked on their gear (they cast a short shadow under them). Every type its own original, generic shape (nothing copies a real
  // aircraft's exact outline), told apart first by its silhouette from above: the Strike Fighter has one fin and bombs and tanks under its wings,
  // the Air Superiority Fighter two canted fins and missiles on its wingtips, the Interceptor a canard delta; the Heavy Bomber a long body under a
  // swept high wing with four engine pods, the Stealth Bomber a flat flying wing with a saw-tooth trailing edge, the AWACS an airliner with its radar
  // disc on struts, the Maritime Patrol Aircraft four propellers on a straight wing and a long tail sting; the Strike Drone a cranked delta with a
  // pusher propeller, the Swarm Drones a cluster of quadcopters. Nose along +z.
  function gear(g, pts, h, r = 0.16){ for (const [x, z] of pts){ g.add(cy(0.05*r/0.16, 0.05*r/0.16, h, P.dark, 6, x, h/2, z)); g.add(cyX(r, r*0.75, P.rubber, x, r, z)); } }
  // a body of revolution along z: f(u) its radius from the nose (u = 0) to the tail (u = 1), centred at height y, from z0 - L/2 to z0 + L/2
  function tube(L, f, mat, y, z0 = 0, seg = 22, n = 24){ const pr = []; for (let i = 0; i <= n; i++){ const u = i/n; pr.push(new T.Vector2(Math.max(0.02, f(u)), (u - 0.5)*L)); }
    const o = mk(new T.LatheGeometry(pr, seg), mat); o.rotation.x = -Math.PI/2; o.position.set(0, y, z0); return o; }
  // the radius of a body: a rounded nose over the first share n, a tail cone over the last share t (to tail times the radius), full in between
  const ogive = (R, n, t, tail = 0.25, tip = 0.06) => u => u < n ? R*(tip + (1 - tip)*Math.sin(u/n*Math.PI/2)) : u > 1 - t ? R*(1 - (1 - tail)*((u - 1 + t)/t)**1.4) : R;
  // a wing (or tailplane) from its half outline [(x >= 0, z)...] mirrored, root on the axis
  const both = half => half.concat(half.slice().reverse().map(([x, z]) => [-x, z]));
  const fin = (pts, w, mat, x, y, cant = 0) => { const o = new T.Group(); o.add(side(pts, w, mat, 0.02)); o.position.set(x, y, 0); o.rotation.z = cant; return o; };   // (canted out round its root)
  // a jet engine pod: a nacelle with a dark intake and nozzle on a pylon down from the wing (wy: the wing's underside)
  function pod(g, x, wy, z, r, len, mat){ const y = wy - r - 0.35; g.add(cyZ(r*0.95, r*0.85, len, mat, x, y, z, 16)); g.add(cyZ(r*0.82, r*0.82, 0.06, P.dark, x, y, z + len/2, 14));
    g.add(cyZ(r*0.55, r*0.7, 0.5, P.dark, x, y, z - len/2 - 0.15, 12)); g.add(rbox(0.22, 0.5, len*0.7, 0.06, mat, x, wy - 0.25, z - len*0.05)); }
  // a store under a wing: a tank or a bomb (with its fins) on a short pylon
  function store(g, x, y, z, r, len, mat, fins){ g.add(cyZ(r*0.35, r, len*0.22, mat, x, y, z + len*0.39, 12)); g.add(cyZ(r, r, len*0.56, mat, x, y, z, 12)); g.add(cyZ(r, r*0.5, len*0.22, mat, x, y, z - len*0.39, 12));
    g.add(rbox(0.06, 0.2, len*0.3, 0.02, P.dark, x, y + r + 0.06, z)); if (fins) for (const a of [0, Math.PI/2]){ const f = rbox(r*2.6, 0.03, len*0.16, 0.01, P.dark, x, y, z - len*0.42); f.rotation.z = a + Math.PI/4; g.add(f); } }
  // the Strike Fighter (~16.5 m): one fin, a trapezoid wing with two bombs and two tanks under it and a tank on the centre line, side intakes
  function mStrike(){
    const g = new T.Group(), H = 1.2, A = P.air, AD = P.airD, Y = H + 0.75;
    g.add(tube(16.2, ogive(0.78, 0.36, 0.2, 0.55, 0.04), A, Y, 0.4)); g.children[g.children.length - 1].scale.set(1.15, 1, 0.95);
    g.add(sph(0.5, P.glass, 0, Y + 0.62, 3.6, 0.72, 0.66, 2.4)); g.add(rbox(0.12, 0.08, 1.8, 0.03, AD, 0, Y + 0.95, 3.4));
    for (const sx of [-1, 1]){ g.add(rbox(0.7, 0.85, 3.4, 0.16, AD, sx*0.95, Y - 0.12, 1.4)); g.add(rbox(0.6, 0.7, 0.06, 0.1, P.dark, sx*0.95, Y - 0.12, 3.12)); }
    g.add(plan(both([[0.6, 2.2], [5.2, -1.2], [5.2, -2.4], [0.6, -3.4]]), 0.16, A, Y - 0.12, 0.04));
    g.add(plan(both([[0.5, -5.2], [2.9, -6.7], [2.9, -7.6], [0.5, -7.6]]), 0.08, A, Y - 0.05, 0.02));
    g.add(fin([[-4.4, 0], [-7.6, 0], [-8.2, 3.0], [-7.0, 3.0]], 0.14, AD, 0, Y + 0.45));
    g.add(cyZ(0.48, 0.42, 0.7, P.dark, 0, Y, -7.8, 14));
    for (const sx of [-1, 1]){ store(g, sx*2.4, Y - 0.62, -0.6, 0.32, 3.4, AD, false); store(g, sx*3.9, Y - 0.5, -1.2, 0.2, 2.2, P.dark, true); g.add(cyZ(0.05, 0.05, 1.4, P.white, sx*5.15, Y - 0.12, -1.6, 6)); }
    store(g, 0, Y - 0.95, 0.6, 0.3, 3.0, AD, false);
    g.add(cyZ(0.015, 0.04, 1.0, P.dark, 0, Y, 8.9, 6));
    gear(g, [[0, 5.0], [-1.5, -1.6], [1.5, -1.6]], H);
    return {g, ext:8.8, ppm:13, air:true}; }
  // the Air Superiority Fighter (~19.5 m): a broad swept wing, two engines side by side, two fins canted out, missiles on the wingtips and under the body
  function mAsf(){
    const g = new T.Group(), H = 1.25, A = P.air, AD = P.airD;
    const prof = []; for (let i = 0; i <= 18; i++){ const u = i/18, r = (0.08 + Math.sin(Math.min(1, u*1.45)*Math.PI/2)*0.62*(1 - Math.max(0, u - 0.82)*2.2)); prof.push(new T.Vector2(r, (u - 0.5)*15.5)); }
    const fus = mk(new T.LatheGeometry(prof, 22), A); fus.rotation.x = -Math.PI/2; fus.scale.set(1.1, 1, 0.8); fus.position.set(0, H + 0.35, 1.2); g.add(fus);
    g.add(sph(0.5, P.glass, 0, H + 0.82, 4.7, 0.72, 0.62, 2.5));
    g.add(plan([[0, 3.2], [6.6, -2.4], [6.6, -3.5], [1.8, -3.8], [0, -4.2], [-1.8, -3.8], [-6.6, -3.5], [-6.6, -2.4]], 0.16, A, H + 0.18, 0.04));
    for (const sx of [-1, 1]){ g.add(plan([[sx*1.0, -5.0], [sx*3.5, -6.9], [sx*3.5, -7.7], [sx*1.0, -7.4]], 0.08, A, H + 0.26, 0.02));
      g.add(fin([[-4.4, 0], [-6.9, 0], [-7.7, 2.6], [-6.7, 2.6]], 0.12, AD, sx*1.25, H + 0.5, sx*0.42));
      g.add(rbox(1.0, 0.75, 3.0, 0.14, AD, sx*1.12, H + 0.25, 1.6)); g.add(rbox(1.0, 0.8, 7.2, 0.3, AD, sx*0.82, H + 0.3, -3.6)); g.add(cyZ(0.46, 0.4, 0.6, P.dark, sx*0.82, H + 0.3, -7.45, 14));
      g.add(cyZ(0.08, 0.08, 3.0, P.white, sx*6.65, H + 0.2, -2.4, 8)); g.add(cyZ(0.01, 0.08, 0.3, P.dark, sx*6.65, H + 0.2, -0.75, 8));
      g.add(cyZ(0.1, 0.1, 3.4, P.white, sx*0.55, H - 0.15, 0.4, 8)); }
    g.add(cyZ(0.02, 0.26, 1.3, AD, 0, H + 0.35, 9.5, 14));
    gear(g, [[0, 6.0], [-1.7, -1.0], [1.7, -1.0]], H);
    return {g, ext:9.8, ppm:12, air:true}; }
  // the Interceptor (~17 m): a canard delta with one tall fin, a long pointed nose, two long-range missiles under the body
  function mInt(){
    const g = new T.Group(), H = 1.25, A = P.air, AD = P.airD, Y = H + 0.7;
    g.add(tube(16.4, ogive(0.74, 0.42, 0.14, 0.62, 0.03), A, Y, 0.6)); g.children[g.children.length - 1].scale.set(1.1, 1, 0.95);
    g.add(sph(0.48, P.glass, 0, Y + 0.6, 3.9, 0.7, 0.66, 2.2));
    for (const sx of [-1, 1]){ g.add(rbox(0.75, 0.8, 4.2, 0.16, AD, sx*0.88, Y - 0.15, 0.6)); g.add(rbox(0.62, 0.66, 0.06, 0.1, P.dark, sx*0.88, Y - 0.15, 2.72)); }
    g.add(plan(both([[0.6, 1.4], [5.6, -5.4], [5.6, -6.0], [0.6, -6.6]]), 0.16, A, Y - 0.12, 0.04));
    g.add(plan(both([[0.6, 2.8], [2.3, 1.7], [2.3, 1.3], [0.6, 1.5]]), 0.07, AD, Y + 0.2, 0.02));
    g.add(fin([[-3.2, 0], [-6.7, 0], [-7.6, 3.4], [-6.3, 3.4]], 0.14, AD, 0, Y + 0.45));
    g.add(cyZ(0.5, 0.44, 0.7, P.dark, 0, Y, -7.75, 14));
    for (const sx of [-1, 1]){ g.add(cyZ(0.14, 0.14, 3.8, P.white, sx*0.55, Y - 0.82, -0.6, 8)); g.add(cyZ(0.01, 0.14, 0.4, P.dark, sx*0.55, Y - 0.82, 1.5, 8)); g.add(cyZ(0.06, 0.06, 1.5, P.white, sx*5.55, Y - 0.15, -5.2, 6)); }
    gear(g, [[0, 5.0], [-1.6, -2.4], [1.6, -2.4]], H);
    return {g, ext:8.8, ppm:13, air:true}; }
  // the Heavy Bomber (~46 m long, 42 m span): a long slender body, a high wing swept well back with four engine pods under it, a tall swept fin
  function mBomb(){
    const g = new T.Group(), H = 1.5, A = P.airB, AD = P.airBD, R = 1.75, Y = H + R;
    g.add(tube(46, ogive(R, 0.17, 0.26, 0.22, 0.03), A, Y));
    g.add(rbox(1.5, 0.5, 1.6, 0.22, P.glass, 0, Y + R*0.72, 17.5)); g.add(rbox(1.9, 0.35, 2.4, 0.15, A, 0, Y + R*0.72, 15.6));
    const wy = Y + R*0.82;   // (a high wing: on top of the body)
    g.add(plan(both([[0.5, 4.0], [21, -10.2], [21, -12.4], [0.5, -5.0]]), 0.42, A, wy, 0.1));
    g.add(rbox(3.0, 0.7, 8.5, 0.3, A, 0, wy + 0.1, -0.4));   // (the wing's fairing on the body)
    for (const [x, z] of [[6.4, -0.8], [12.2, -4.8]]) for (const sx of [-1, 1]) pod(g, sx*x, wy, z, 0.82, 4.4, AD);
    g.add(plan(both([[0.4, -16.4], [8.0, -21.2], [8.0, -22.6], [0.4, -21.4]]), 0.22, A, Y + 0.3, 0.05));
    g.add(fin([[-15.6, 0], [-21.6, 0], [-23.6, 7.6], [-21.2, 7.6]], 0.36, AD, 0, Y + R*0.6));
    g.add(rbox(0.3, 0.12, 9.0, 0.05, AD, 0, Y + R + 0.02, 7.0)); g.add(ant(0, Y + R - 0.05, 3.0, 0.9)); g.add(ant(0, Y + R - 0.05, -6.0, 0.7));
    for (const z of [-2.5, 3.0]) g.add(rbox(0.04, 0.04, 6.0, 0.01, P.dark, 0, Y - R + 0.02, z));   // (the bomb bay doors' seams)
    gear(g, [[0, 15.0], [-1.6, -0.4], [1.6, -0.4], [-1.6, -2.2], [1.6, -2.2]], H, 0.42);
    return {g, ext:24, ppm:8, air:true}; }
  // the Stealth Bomber (~52 m span, 21 m long): a flat flying wing, leading edges straight to the tips, a saw-tooth trailing edge (three teeth a
  // side and a short beaver tail), a low hump for the crew and two engine humps with their intakes on top, in an even dark grey
  function mStealth(){
    const g = new T.Group(), H = 1.5, A = P.stl, AD = P.stlD, y0 = H + 0.55;
    g.add(plan(both([[0, 10.6], [26, -4.0], [25.4, -5.6], [19.5, -2.6], [14.5, -6.2], [9.5, -2.4], [4.4, -6.4], [1.6, -5.2], [0, -7.2]]), 0.55, A, y0, 0.12));
    g.add(plan(both([[0, 9.4], [9.0, 1.2], [8.0, -2.0], [4.0, -4.4], [0, -5.0]]), 0.5, A, y0 + 0.3, 0.2));   // (the thicker middle)
    g.add(sph(1, A, 0, y0 + 0.8, 2.2, 3.4, 0.62, 7.4)); g.add(rbox(1.7, 0.12, 0.8, 0.05, P.glass, 0, y0 + 1.36, 5.0)); g.add(rbox(1.4, 0.1, 0.5, 0.04, P.glass, 0, y0 + 1.4, 4.2));
    for (const sx of [-1, 1]){ g.add(sph(1, A, sx*3.6, y0 + 0.8, -1.0, 2.0, 0.4, 4.8)); g.add(rbox(1.8, 0.16, 0.3, 0.06, P.dark, sx*3.6, y0 + 1.06, 2.9));
      g.add(rbox(2.4, 0.08, 1.2, 0.04, AD, sx*3.6, y0 + 0.9, -5.2)); }
    gear(g, [[0, 4.0], [-6.2, -1.0], [6.2, -1.0]], H, 0.4);
    return {g, ext:24, ppm:8, air:true}; }
  // a propeller seen nose on: a spinner and four blades (axis along z)
  function prop(g, x, y, z, r){ g.add(cyZ(0.02, 0.28, 0.8, P.dark, x, y, z + 0.4, 12));
    for (let i = 0; i < 4; i++){ const b = rbox(0.28, r, 0.07, 0.03, P.blade, 0, r/2, 0), a = new T.Group(); a.add(b); a.position.set(x, y, z + 0.1); a.rotation.z = i*Math.PI/2 + 0.4; g.add(a); } }
  // the Maritime Patrol Aircraft (~36 m long, 31 m span): a stout body, a low straight wing with four turboprops, a conventional tail and a long sting
  // (the magnetic detector boom) out behind it, a sensor turret under the nose
  function mMpa(){
    const g = new T.Group(), H = 1.1, A = P.airL, AD = P.airLD, R = 1.6, Y = H + R;
    g.add(tube(32, ogive(R, 0.14, 0.3, 0.3, 0.12), A, Y, 1.0));
    g.add(rbox(1.6, 0.4, 1.0, 0.18, P.glass, 0, Y + R*0.62, 15.3)); g.add(sph(0.45, P.dark, 0, Y - R + 0.15, 13.2));
    const wy = Y - R*0.55;
    g.add(plan(both([[0.5, 3.6], [15.4, 1.6], [15.4, -0.6], [0.5, -1.6]]), 0.36, A, wy, 0.08));
    for (const x of [4.8, 9.8]) for (const sx of [-1, 1]){ const nx = sx*x, ny = wy + 0.3; g.add(cyZ(0.62, 0.7, 6.2, AD, nx, ny, 2.0, 14)); g.add(cyZ(0.68, 0.3, 1.4, AD, nx, ny, -1.7, 12)); prop(g, nx, ny + 0.05, 5.1, 2.0); }
    g.add(plan(both([[0.4, -11.4], [6.0, -13.0], [6.0, -14.4], [0.4, -14.6]]), 0.18, A, Y + 0.5, 0.04));
    g.add(fin([[-10.4, 0], [-14.2, 0], [-15.4, 5.4], [-13.4, 5.4]], 0.32, AD, 0, Y + R*0.55));
    g.add(cyZ(0.12, 0.32, 4.4, AD, 0, Y + 0.45, -17.1, 10));   // (the sting)
    for (const z of [-4, 0, 4, 8]) for (const sx of [-1, 1]) g.add(sph(0.22, P.glass, sx*R*0.92, Y + 0.3, z, 0.4, 1, 1));   // (observation windows)
    g.add(ant(0, Y + R - 0.05, 6.0, 0.6)); g.add(ant(0, Y + R - 0.05, -2.0, 0.6));
    gear(g, [[0, 12.5], [-4.8, 0.6], [4.8, 0.6]], H, 0.42);
    return {g, ext:20, ppm:9, air:true}; }
  // the AWACS (~46 m long, 44 m span): an airliner body, a swept low wing with four engine pods, and the big radar disc on two struts over the rear body
  function mAwacs(){
    const g = new T.Group(), H = 1.4, A = P.airL, AD = P.airLD, R = 1.9, Y = H + R;
    g.add(tube(45, ogive(R, 0.12, 0.27, 0.2, 0.1), A, Y));
    g.add(rbox(1.8, 0.4, 0.9, 0.2, P.glass, 0, Y + R*0.55, 20.6));
    const wy = Y - R*0.5;
    g.add(plan(both([[0.5, 6.0], [22, -7.2], [22, -9.0], [6.0, -5.6], [0.5, -6.6]]), 0.42, A, wy, 0.1));
    for (const [x, z] of [[7.8, 2.6], [14.4, -2.0]]) for (const sx of [-1, 1]) pod(g, sx*x, wy, z, 0.88, 4.6, AD);
    g.add(plan(both([[0.4, -16.0], [8.4, -21.2], [8.4, -22.6], [0.4, -21.6]]), 0.22, A, Y + 0.4, 0.05));
    g.add(fin([[-15.0, 0], [-20.6, 0], [-23.2, 7.4], [-20.8, 7.4]], 0.36, AD, 0, Y + R*0.6));
    const ry = Y + R + 2.4, rz = -8.6;   // the radar disc: a flat drum, a dark band round its rim, a lighter top
    g.add(cy(4.8, 4.8, 0.95, A, 28, 0, ry, rz)); g.add(cy(4.85, 4.85, 0.32, P.dark, 28, 0, ry, rz)); g.add(cy(3.2, 4.6, 0.12, P.white, 28, 0, ry + 0.52, rz));
    for (const sx of [-1, 1]){ const s = rbox(0.4, 2.8, 1.4, 0.12, AD, sx*1.1, Y + R + 0.7, rz); s.rotation.z = -sx*0.32; g.add(s); }
    for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) g.add(rbox(0.04, 0.3, 0.26, 0.02, P.dark, sx*R*0.97, Y + 0.45, 14 - i*2.2));   // (cabin windows)
    gear(g, [[0, 17.0], [-2.6, -1.2], [2.6, -1.2]], H, 0.45);
    return {g, ext:24, ppm:8, air:true}; }
  // the Strike Drone (~10 m long, 14 m span): a cranked delta with small upturned tips, a sensor ball under the nose, a pusher propeller and two
  // missiles under the wings
  function mSdrone(){
    const g = new T.Group(), H = 0.75, A = P.air, AD = P.airD, Y = H + 0.5;
    g.add(tube(9.6, ogive(0.5, 0.32, 0.22, 0.4, 0.15), A, Y, 0.2));
    g.add(sph(0.3, P.glass, 0, Y - 0.38, 3.6));
    g.add(plan(both([[0.4, 2.2], [2.6, -0.6], [7.0, -2.4], [7.0, -3.2], [0.4, -3.6]]), 0.14, A, Y - 0.05, 0.04));
    for (const sx of [-1, 1]){ g.add(fin([[-2.2, 0], [-3.2, 0], [-3.5, 0.9], [-2.9, 0.9]], 0.06, AD, sx*7.0, Y + 0.05, sx*0.25));
      g.add(cyZ(0.12, 0.12, 1.7, P.white, sx*3.4, Y - 0.32, -0.6, 8)); g.add(cyZ(0.01, 0.12, 0.22, P.dark, sx*3.4, Y - 0.32, 0.36, 8)); }
    g.add(cyZ(0.16, 0.1, 0.4, P.dark, 0, Y, -4.75, 10)); g.add(rbox(2.4, 0.05, 0.16, 0.02, P.rotor, 0, Y, -4.95));
    gear(g, [[0, 2.6], [-1.3, -1.2], [1.3, -1.2]], H);
    return {g, ext:8.0, ppm:13, air:true}; }
  // the Swarm Drones: five small quadcopters (each ~1.8 m across, arms crossed, four rotor discs) standing in a loose arrowhead
  function mSwarm(){
    const g = new T.Group(), A = P.air, AD = P.airD;
    const quad = (x, z, r) => { const q = new T.Group(); q.position.set(x, 0, z); q.rotation.y = r; g.add(q); const y = 0.42;
      q.add(rbox(0.7, 0.36, 1.05, 0.13, A, 0, y, 0)); q.add(sph(0.12, P.glass, 0, y - 0.06, 0.5));
      for (const a of [Math.PI/4, -Math.PI/4]){ const arm = rbox(1.9, 0.08, 0.12, 0.03, AD, 0, y + 0.1, 0); arm.rotation.y = a; q.add(arm); }
      for (const [dx, dz] of [[0.67, 0.67], [-0.67, 0.67], [0.67, -0.67], [-0.67, -0.67]]){ q.add(cy(0.07, 0.08, 0.16, P.dark, 8, dx, y + 0.2, dz));
        q.add(cy(0.44, 0.44, 0.03, P.blade, 18, dx, y + 0.3, dz)); }
      for (const [dx, dz] of [[0.25, 0.3], [-0.25, 0.3], [0.25, -0.3], [-0.25, -0.3]]) q.add(cy(0.025, 0.025, 0.28, P.dark, 4, dx, 0.14, dz)); };
    quad(0, 1.8, 0); quad(-2.4, 0.5, 0.12); quad(2.4, 0.5, -0.12); quad(-4.8, -0.6, 0.2); quad(4.8, -0.6, -0.2);
    return {g, ext:6.4, ppm:15, air:true}; }
  function mHeli(){
    const g = new T.Group(), H = 0.55, A = P.heli, AD = P.heliD;   // ~17 m attack helicopter on its wheels, in a dark olive disruptive scheme with black blades
    const prof = []; for (let i = 0; i <= 14; i++){ const u = i/14, r = 0.12 + Math.sin(Math.min(1, u*1.25)*Math.PI*0.5)*0.85*(1 - Math.max(0, u - 0.62)*2.3); prof.push(new T.Vector2(Math.max(0.1, r), (u - 0.5)*8.0)); }
    const fus = mk(new T.LatheGeometry(prof, 22), A); fus.rotation.x = -Math.PI/2; fus.scale.set(0.95, 1.1, 1); fus.position.set(0, H + 0.95, 0.6); g.add(fus);
    // stepped tandem canopy with its frame (two seats, a bar between them and a frame round each pane)
    const can = sph(0.55, P.glass, 0, H + 1.45, 2.6, 0.62, 0.62, 1.9); g.add(can); g.add(rbox(0.1, 0.1, 1.6, 0.04, AD, 0, H + 1.8, 2.3));
    for (const z of [1.7, 2.75, 3.55]){ const f = rbox(0.74, 0.07, 0.08, 0.03, AD, 0, H + 1.62 - (z - 2.6)*0.18, z); f.rotation.x = (z - 2.6)*0.32; g.add(f); }
    g.add(rbox(0.06, 0.62, 0.06, 0.02, AD, 0, H + 1.5, 2.15));
    // nose sensor turret and chin gun
    g.add(sph(0.3, P.dark, 0, H + 0.78, 4.15)); g.add(sph(0.12, P.glass, 0.12, H + 0.8, 4.4)); g.add(sph(0.12, P.glass, -0.12, H + 0.8, 4.4));
    g.add(sph(0.2, P.dark, 0, H + 0.45, 2.7)); g.add(cyZ(0.06, 0.06, 1.1, P.gun, 0, H + 0.4, 3.25, 6));
    // tail boom with a darker spine, fin, stabiliser and tail rotor housing
    g.add(cyZ(0.14, 0.34, 6.4, A, 0, H + 1.25, -5.0, 14)); g.add(rbox(0.12, 0.1, 6.0, 0.04, AD, 0, H + 1.5, -5.0));
    const fin = side([[-7.8, 0], [-8.6, 0], [-9.0, 1.9], [-8.4, 1.95]], 0.14, AD, 0.03); fin.position.y = H + 1.1; g.add(fin);
    g.add(plan([[0, -7.4], [1.3, -7.7], [1.3, -8.0], [-1.3, -8.0], [-1.3, -7.7]], 0.07, AD, H + 1.3, 0.02));
    for (const sx of [-1.3, 1.3]) g.add(rbox(0.05, 0.34, 0.4, 0.02, AD, sx, H + 1.42, -7.8));   // end plates
    // stub wings with two pylons a side: rocket pods (light fronts) and missile rails
    g.add(plan([[0, 1.0], [2.1, 0.6], [2.1, -0.2], [-2.1, -0.2], [-2.1, 0.6]], 0.11, AD, H + 0.95, 0.03));
    for (const sx of [-1.75, -1.05, 1.05, 1.75]){ const rk = Math.abs(sx) > 1.5; g.add(cy(0.035, 0.035, 0.3, P.dark, 4, sx, H + 0.85, 0.3));
      if (rk){ g.add(cyZ(0.19, 0.19, 1.4, AD, sx, H + 0.62, 0.3, 14)); g.add(cyZ(0.15, 0.17, 0.06, P.steel, sx, H + 0.62, 1.02, 12)); g.add(cyZ(0.12, 0.12, 0.05, P.dark, sx, H + 0.62, -0.42, 10)); }
      else for (const dy of [-0.13, 0.13]){ g.add(cyZ(0.075, 0.075, 1.5, P.white, sx + dy, H + 0.62, 0.35, 8)); g.add(cyZ(0.02, 0.075, 0.18, P.dark, sx + dy, H + 0.62, 1.19, 8)); } }
    // engine pods with intakes and exhausts, an ammo bay door and a few access panels
    for (const sx of [-1, 1]){ g.add(rbox(0.55, 0.6, 2.0, 0.2, AD, sx*0.62, H + 1.85, -0.2)); g.add(cyZ(0.2, 0.2, 0.08, P.dark, sx*0.66, H + 1.85, 0.82, 12)); g.add(cyZ(0.18, 0.22, 0.4, P.dark, sx*0.72, H + 1.95, -1.3, 12));
      g.add(rbox(0.04, 0.3, 0.8, 0.01, AD, sx*0.56, H + 1.05, 1.0)); }
    // rotor: mast, hub with a mast-mounted sight, four broad black blades with yellow tips
    g.add(cy(0.12, 0.15, 0.6, P.dark, 10, 0, H + 2.35, -0.1)); g.add(cy(0.24, 0.24, 0.16, P.blade, 12, 0, H + 2.7, -0.1)); g.add(sph(0.22, P.dark, 0, H + 3.0, -0.1, 1, 0.7, 1));
    for (let i = 0; i < 4; i++){ const arm = new T.Group(); arm.position.set(0, H + 2.75, -0.1); arm.rotation.y = i*Math.PI/2 + Math.PI/4;
      const b = rbox(0.42, 0.05, 5.0, 0.02, P.blade, 0, 0, 2.6); b.rotation.x = 0.03; arm.add(b); arm.add(rbox(0.43, 0.055, 0.3, 0.01, P.tipY, 0, -0.07, 4.95)); g.add(arm); }
    const tr = new T.Group(); tr.position.set(0.2, H + 2.4, -8.6); g.add(tr); tr.add(cyX(0.08, 0.14, P.dark, 0, 0, 0, 8));
    for (let i = 0; i < 4; i++){ const b = rbox(0.04, 0.68, 0.14, 0.01, P.blade, 0, 0.32, 0); const a = new T.Group(); a.add(b); a.rotation.x = i*Math.PI/2 + 0.3; tr.add(a); }
    g.add(ant(0, H + 1.3, -2.2, 0.5)); g.add(ant(0.3, H + 1.0, -3.6, 0.35));
    gear(g, [[-0.9, 0.9], [0.9, 0.9]], H); g.add(cy(0.04, 0.04, 0.6, P.dark, 6, 0, H + 0.5, -6.6)); g.add(cyX(0.12, 0.1, P.rubber, 0, 0.12, -6.6));
    return {g, ext:7.4, ppm:16, air:true}; }
  function mDrone(){
    const g = new T.Group(), H = 0.75, A = P.air, AD = P.airD;   // MALE drone (~11 m long, 20 m span) on its gear
    const prof = []; for (let i = 0; i <= 16; i++){ const u = i/16, r = 0.06 + Math.sin(Math.min(1, u*1.9)*Math.PI/2)*0.48*(1 - Math.max(0, u - 0.78)*3.2) + (u > 0.72 && u < 0.85 ? 0.08 : 0); prof.push(new T.Vector2(Math.max(0.05, r), (u - 0.5)*10.6)); }
    const fus = mk(new T.LatheGeometry(prof, 18), A); fus.rotation.x = -Math.PI/2; fus.position.y = H + 0.4; g.add(fus);
    g.add(sph(0.5, A, 0, H + 0.55, 3.6, 0.95, 0.9, 1.6));
    g.add(plan([[0, 1.2], [8.6, 0.55], [8.7, -0.15], [0, -0.15], [-8.7, -0.15], [-8.6, 0.55]], 0.12, A, H + 0.62, 0.04));
    for (const sx of [-1, 1]){ const v = side([[-3.9, 0], [-4.9, 0], [-5.5, 1.5], [-5.0, 1.55]], 0.08, AD, 0.02); v.position.set(sx*0.15, H + 0.5, 0); v.rotation.z = sx*0.8; g.add(v); }
    g.add(sph(0.26, P.glass, 0, H + 0.02, 3.4)); g.add(cyZ(0.12, 0.08, 0.3, P.dark, 0, H + 0.4, -5.45, 10));
    g.add(rbox(2.0, 0.04, 0.14, 0.02, P.rotor, 0, H + 0.4, -5.65));
    for (const sx of [-3.5, 3.5]) g.add(cyZ(0.1, 0.1, 1.4, P.white, sx, H + 0.48, 0.3, 8));
    gear(g, [[0, 3.0], [-1.2, -0.5], [1.2, -0.5]], H);
    return {g, ext:10.0, ppm:12, air:true}; }
  const MAPB = {sol:() => mSquad('inf'), reb:() => mSquad('reb'), sat:() => mSquad('at'), ssf:() => mSquad('sf'), hmv:mHmv, truck:mTruck, tank:mTank, ifv:mIfv, art:mArt, mlrs:mMlrs, sam:mSam, frig:() => mShip('frig'), lst:mLst, crui:() => mShip('crui'), sub:mSub, carr:mCarr, jet:mStrike, int:mInt, asf:mAsf, bomb:mBomb, stealth:mStealth, mpa:mMpa, awacs:mAwacs, heli:mHeli, drone:mDrone, sdrone:mSdrone, swarm:mSwarm,
    mot:() => mApc4(), motr:() => mApc4({rider:true}), mots:() => mRifleman(), mcr:() => mRifleman('ctr'), unkg:() => mUnk(false), unks:() => mUnk(true)};

  // ---------- the map atlases: one cell per direction (16, no animation) in a 4 x 4 grid, north-west sun (its shadow falls south-east like the
  // terrain's hillshade) plus soft sky shadows and a soft contact shade under the hull, rendered at twice the size and filtered down. Two levels are
  // kept: 'hi' (about 1.6x the old sheets, up to 520 px a cell) and its half; the grid is cropped to what any direction covers (one cell of w x h per
  // direction); kept: the ground origin's pixel (ox, oy), each direction's tight box of the model itself (bb, without its shadow) and ppm (px per m),
  // all for the hi level (the half level is exactly half of each)
  const MS = new T.Scene(), MSUN = new T.DirectionalLight(0xfff0da, 1.75), MSKY = [];
  MS.add(new T.HemisphereLight(0xdde7ee, 0x4b4a38, 0.42));
  MSUN.position.set(-8, 17, -7); MSUN.castShadow = true; MSUN.shadow.mapSize.set(4096, 4096); MSUN.shadow.radius = 3; MSUN.shadow.bias = -0.0003; MSUN.shadow.normalBias = 0.012; MS.add(MSUN);
  for (let i = 0; i < 9; i++){ const a = i*2.4, r = i ? 2.6 : 0.3, x = Math.cos(a)*r, z = Math.sin(a)*r, y = 19; const l = new T.DirectionalLight(0xd8e4ee, 0.075); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 9; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; MS.add(l); MSKY.push(l); }
  { const f = new T.DirectionalLight(0xb8c8d6, 0.3); f.position.set(6, 6, 12); MS.add(f); }
  const MGND = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({opacity:0.5})); MGND.rotation.x = -Math.PI/2; MGND.receiveShadow = true; MS.add(MGND);
  const MEXP = 0.96, MCAM = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), CLIP = [new T.Plane(new T.Vector3(0, 1, 0), -WL)], MCOLS = 4, MHI = 1.6, MZMAX = 640;
  // the contact shade: a soft dark ellipse right under the hull (where the sky cannot reach), so a model sits on the ground instead of floating
  let AOT = null; const aoTex = () => { if (AOT) return AOT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return (AOT = new T.CanvasTexture(c)); };
  function contactShade(model, air){ const bx = new T.Box3().setFromObject(model.g), sx = (bx.max.x - bx.min.x)*(air ? 0.55 : 1.12), sz = (bx.max.z - bx.min.z)*(air ? 0.5 : 1.08);
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map:aoTex(), color:0x000000, transparent:true, opacity:air ? 0.3 : 0.5, depthWrite:false}));
    m.rotation.x = -Math.PI/2; m.scale.set(sx, sz, 1); m.position.set((bx.max.x + bx.min.x)/2, 0.012, (bx.max.z + bx.min.z)/2); m.renderOrder = -1; model.g.add(m); }
  // a thin dark rim round the model itself (not its soft shadow) at one level, so it stands out of the terrain like a rendered miniature
  function rimify(cv){ const g = cv.getContext('2d', {willReadFrequently:true}), w = cv.width, h = cv.height, id = g.getImageData(0, 0, w, h), px = id.data, rim = g.createImageData(w, h), rp = rim.data;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++){ const i = (y*w + x)*4; if (px[i + 3] > 150) continue; const n = (px[i + 7] > 200) + (px[i - 1] > 200) + (px[i + w*4 + 3] > 200) + (px[i - w*4 + 3] > 200);
      if (n){ rp[i] = 14; rp[i + 1] = 16; rp[i + 2] = 10; rp[i + 3] = Math.min(255, 70 + n*42); } }
    const r = document.createElement('canvas'); r.width = w; r.height = h; r.getContext('2d').putImageData(rim, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(r, 0, 0); g.globalCompositeOperation = 'source-over'; }
  // every cell's outer band fades to transparent (a smooth ramp over b px), so whatever soft shadow reaches it ends softly
  function edgeFade(g, Z, rows, b){ const W = Z*MCOLS, H = Z*rows, id = g.getImageData(0, 0, W, H), px = id.data, ramp = new Float32Array(Z);
    for (let i = 0; i < Z; i++){ const t = Math.min(1, Math.min(i, Z - 1 - i)/b); ramp[i] = t*t*(3 - 2*t); }
    for (let y = 0; y < H; y++){ const ry = ramp[y % Z]; for (let x = 0; x < W; x++){ const i = (y*W + x)*4 + 3; if (px[i]) px[i] = Math.round(px[i]*Math.min(ry, ramp[x % Z])); } }
    g.putImageData(id, 0, 0); }
  // a light unsharp mask on the model's solid pixels (crisper panel lines, wheels and camouflage edges after the downsampling), averaging only
  // over solid neighbours so no halo creeps in from the transparent ground
  function sharpen(cv, amt){ const g = cv.getContext('2d', {willReadFrequently:true}), w = cv.width, h = cv.height, id = g.getImageData(0, 0, w, h), p = id.data, o = new Uint8ClampedArray(p);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++){ const i = (y*w + x)*4; if (p[i + 3] < 200) continue; let r = 0, gg = 0, b = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ if (!dx && !dy) continue; const j = i + (dy*w + dx)*4; if (p[j + 3] < 200) continue; r += p[j]; gg += p[j + 1]; b += p[j + 2]; n++; }
      if (n < 4) continue; o[i] = p[i] + amt*(p[i] - r/n); o[i + 1] = p[i + 1] + amt*(p[i + 1] - gg/n); o[i + 2] = p[i + 2] + amt*(p[i + 2] - b/n); }
    id.data.set(o); g.putImageData(id, 0, 0); }
  function mapBuild(type){
    const model = MAPB[type](), air = !!model.air, sea = !!model.sea, dirs = model.dirs || 16, frames = model.frames || 1, n = dirs*frames, rows = Math.ceil(n/MCOLS), SS = 2;   // (cell d*frames + f: direction d, frame f)
    // the view's half size (m): the model's reach in any direction plus the length of its sun shadow and a margin, so neither the model nor its
    // shadow ever reaches a cell's edge (the last few per cent of each cell fade to nothing as well: no shadow ends in a straight line)
    const bx0 = new T.Box3().setFromObject(model.g); let RR = 0; for (const x of [bx0.min.x, bx0.max.x]) for (const z of [bx0.min.z, bx0.max.z]) RR = Math.max(RR, Math.hypot(x, z));
    const half = Math.max(model.ext, RR + (sea ? 0.3 : 0.66*Math.max(0, bx0.max.y) + 0.7)), ppm = Math.min(model.ppm*MHI, MZMAX/(2*half)), Z = Math.ceil(half*ppm)*2;
    if (!sea && model.shade !== false) contactShade(model, air);
    const mats = new Set(); model.g.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.pbr) mats.add(o.material); });
    for (const m of mats){ m.clippingPlanes = sea ? CLIP : []; m.needsUpdate = true; }
    renderer.localClippingEnabled = true; renderer.setSize(Z*SS, Z*SS); const ex0 = renderer.toneMappingExposure; renderer.toneMappingExposure = MEXP; renderer.shadowMap.needsUpdate = true;
    for (const l of [MSUN, ...MSKY]){ const c = l.shadow.camera; c.left = c.bottom = -half - 2; c.right = c.top = half + 2; c.near = 0.5; c.far = 80; c.updateProjectionMatrix(); }
    MS.add(model.g); MGND.visible = !sea; MGND.material.opacity = air ? 0.42 : 0.5;
    MCAM.left = -half; MCAM.right = half; MCAM.top = half; MCAM.bottom = -half; MCAM.updateProjectionMatrix();
    const dist = 60, el = air ? 0.92 : 0.82, ly = model.look ?? (air ? 1.0 : sea ? 0.6 : 0.9); MCAM.position.set(0, Math.sin(el)*dist + ly, Math.cos(el)*dist); MCAM.lookAt(0, ly, 0); MCAM.updateMatrixWorld();
    const full = document.createElement('canvas'); full.width = Z*MCOLS; full.height = Z*rows; const fx = full.getContext('2d', {willReadFrequently:true}); fx.imageSmoothingEnabled = true; fx.imageSmoothingQuality = 'high';
    const cx0 = d => (d % MCOLS)*Z, cy0 = d => Math.floor(d/MCOLS)*Z;
    for (let d = 0; d < dirs; d++) for (let f = 0; f < frames; f++){ if (model.pose) model.pose(f); model.g.rotation.y = Math.PI/2 - d*Math.PI*2/dirs; model.g.updateMatrixWorld(true); CU.inv.value.copy(model.g.matrixWorld).invert();
      renderer.render(MS, MCAM); fx.drawImage(renderer.domElement, 0, 0, Z*SS, Z*SS, cx0(d*frames + f), cy0(d*frames + f), Z, Z); }
    edgeFade(fx, Z, rows, Math.max(6, Math.round(Z*0.05)));
    MS.remove(model.g); for (const m of mats){ m.clippingPlanes = []; m.needsUpdate = true; } renderer.localClippingEnabled = false; renderer.setSize(SZ, SZ); renderer.toneMappingExposure = ex0;
    const v = new T.Vector3(0, 0, 0).project(MCAM), ox = (v.x + 1)/2*Z, oy = (1 - v.y)/2*Z;
    const px = fx.getImageData(0, 0, full.width, full.height).data, FW = full.width; let x0 = Z, y0 = Z, x1 = 0, y1 = 0; const bb0 = [];
    for (let d = 0; d < n; d++){ let a0 = Z, b0 = Z, a1 = -1, b1 = -1; const X0 = cx0(d), Y0 = cy0(d);
      for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++){ const al = px[((Y0 + y)*FW + X0 + x)*4 + 3]; if (al > 6){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (al > 170){ if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; } }
      bb0.push([a0, b0, a1 + 1, b1 + 1]); }
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(Z - 1, x1 + 2); y1 = Math.min(Z - 1, y1 + 2); x0 -= x0 % 2; y0 -= y0 % 2;
    const w = Math.min(Z - x0, Math.ceil((x1 - x0 + 1)/2)*2), h = Math.min(Z - y0, Math.ceil((y1 - y0 + 1)/2)*2), hi = document.createElement('canvas'); hi.width = w*MCOLS; hi.height = h*rows; const hx = hi.getContext('2d', {willReadFrequently:true});
    for (let d = 0; d < n; d++) hx.drawImage(full, cx0(d) + x0, cy0(d) + y0, w, h, (d % MCOLS)*w, Math.floor(d/MCOLS)*h, w, h);
    const mid = document.createElement('canvas'); mid.width = hi.width/2; mid.height = hi.height/2; const mx = mid.getContext('2d', {willReadFrequently:true}); mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high'; mx.drawImage(hi, 0, 0, mid.width, mid.height);
    sharpen(hi, 0.55); sharpen(mid, 0.4); rimify(hi); rimify(mid);
    const bb = bb0.map(q => q[2] > q[0] ? [q[0] - x0, q[1] - y0, q[2] - x0, q[3] - y0] : [0, 0, w, h]);
    const R = {hi, mid, cols:MCOLS, w, h, ox:+(ox - x0).toFixed(2), oy:+(oy - y0).toFixed(2), ppm:+ppm.toFixed(4), air, sea, bb}; if (dirs !== 16) R.dirs = dirs; if (frames !== 1) R.frames = frames; return R; }
  mapFn = mapBuild;
  })();
  function mixCol(hex, base, t){ const A = parseInt(hex.slice(1), 16), B = parseInt(base.slice(1), 16); const m = sh => Math.round(((A >> sh) & 255)*(1 - t) + ((B >> sh) & 255)*t); return `rgb(${m(16)},${m(8)},${m(0)})`; }
  const tinted = new Map(); let scratch = null;
  function tint(type, color){
    const k = type + color; if (tinted.has(k)){ const v = tinted.get(k); tinted.delete(k); tinted.set(k, v); return v; }
    const a = cache[type], c = document.createElement('canvas'); c.width = a.base.width; c.height = a.base.height;
    const x = c.getContext('2d');
    // military finish: nation colour blended into olive drab (ground) or grey (sea/air), then brightened to undo the multiply
    let col = color;
    if (color[0] === '#') col = a.sea ? mixCol(color, '#8c9499', 0.25) : a.air ? mixCol(color, '#8a9298', 0.55) : mixCol(color, '#6f7652', 0.55);
    if (!scratch) scratch = document.createElement('canvas'); const cc = scratch; if (cc.width < c.width || cc.height < c.height){ cc.width = Math.max(cc.width, c.width); cc.height = Math.max(cc.height, c.height); } const cx = cc.getContext('2d'); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cc.width, cc.height);
    cx.drawImage(a.mask, 0, 0); cx.globalCompositeOperation = 'source-in'; cx.fillStyle = col; cx.fillRect(0, 0, c.width, c.height);
    x.drawImage(a.base, 0, 0); x.globalCompositeOperation = 'multiply'; x.drawImage(cc, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.35; x.drawImage(cc, 0, 0, c.width, c.height, 0, 0, c.width, c.height); x.globalAlpha = 1;
    x.globalCompositeOperation = 'destination-in'; x.drawImage(a.base, 0, 0);
    tinted.set(k, c); while (tinted.size > 36) tinted.delete(tinted.keys().next().value);
    return c;
  }
  const shadowSheets = {};
  function nightSheet(type){ if (shadowSheets[type]) return shadowSheets[type]; const a = cache[type], c = document.createElement('canvas'); c.width = a.base.width; c.height = a.base.height; const x = c.getContext('2d'); x.drawImage(a.base, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a1426'; x.fillRect(0, 0, c.width, c.height); return (shadowSheets[type] = c); }
  const drawn = () => { try { window.dispatchEvent(new Event('im-redraw')); } catch (e) {} };   // a sheet arrived: the map draws it (the page only redraws when something changed)
  function loadImg(src){ return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
  async function loadBaked(dir){
    const types = Object.keys(META);
    await Promise.all(types.map(async t => { const [b, m] = await Promise.all([loadImg(dir + t + '.png'), loadImg(dir + t + '_m.png')]); const meta = META[t], sc = SZ/BAKE_SZ;
      const mk = im => { const c = document.createElement('canvas'); c.width = Math.round(im.width*sc); c.height = Math.round(im.height*sc); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c; };
      // the sheets are drawn to canvases only when a sprite is first drawn (the map draws its models from the map atlases, U3D.map): 32 sheet
      // canvases made up front held some 80 MB of canvas memory that nothing drew (and a lost graphics context blanks them: see gfxReset)
      const A = {dirs:meta.dirs, frames:meta.frames, air:!!meta.air, sea:!!meta.sea, bc:null, mc:null};
      Object.defineProperty(A, 'base', {get:() => A.bc || (A.bc = mk(b))}); Object.defineProperty(A, 'mask', {get:() => A.mc || (A.mc = mk(m))});
      cache[t] = A; }));
    return true;
  }
  const mapAt = {}; let mapDir = 'assets/units/';
  // a sheet from outside goes through the page's loader when it has one (index.html U3D.mapLoader: the Tripo sheets kept on the device, TRIC):
  // it answers a Blob (from the device's store, or downloaded and stored) or null (no store here: the file is loaded by its address as before)
  let extLoad = null;
  function extSrc(im, url, ext){ if (!ext || !extLoad){ im.src = url; return; }
    let p; try { p = extLoad(url); } catch (e) { p = null; }
    if (!p){ im.src = url; return; }
    p.then(b => { if (!b){ im.src = url; return; } const o = URL.createObjectURL(b), ld = im.onload, er = im.onerror;
      im.onload = e => { URL.revokeObjectURL(o); ld && ld(e); }; im.onerror = e => { URL.revokeObjectURL(o); im.onload = ld; im.onerror = er; im.src = url; }; im.src = o; }, () => { im.src = url; }); }
  const mapExt = {};   // sheets from outside (the Tripo units, assets/units-tri: index.html mapReg): type -> {m, raw, src}; fetched the first time wanted, as the baked ones
  function mapLevels(m, midCv, hiCv){ const dirs = m.dirs || 16, frames = m.frames || 1, H = {cols:m.cols || 4, w:m.w, h:m.h, ox:m.ox, oy:m.oy, ppm:m.ppm, bb:m.bb, air:!!m.air, sea:!!m.sea, dirs, frames, n:dirs*frames};   // (n cells: direction d, frame f at d*frames + f)
    const M = {cv:midCv, lvl:0, cols:m.cols || 4, w:m.w/2, h:m.h/2, ox:m.ox/2, oy:m.oy/2, ppm:m.ppm/2, bb:m.bb.map(q => q.map(v => v/2)), air:!!m.air, sea:!!m.sea, dirs, frames, n:dirs*frames};
    return {m:H, mid:M, hi:hiCv ? Object.assign({cv:hiCv, lvl:1}, H) : null, hiT:0, hiLoad:!!hiCv}; }
  function hiTrim(keep){ const on = Object.keys(mapAt).filter(t => mapAt[t] && mapAt[t].hi && !mapExt[t]).sort((a, b) => mapAt[b].hiT - mapAt[a].hiT);
    for (const t of on.slice(4)) if (t !== keep){ mapAt[t].hi = null; mapAt[t].hiLoad = false; } }
  const queue = ['inf', 'tank', 'at', 'art', 'ifv', 'sam', 'jet', 'int', 'frig', 'sub', 'crui', 'heli', 'drone', 'carr', 'mlrs', 'spec'];
  let warm = false;
  function warmup(){ if (warm || !buildFn) return; warm = true; let i = 0; const step = () => { if (i >= queue.length) return; try { if (!cache[queue[i]]) buildFn(queue[i]); i++; } catch (e) { i++; } setTimeout(step, 30); }; setTimeout(step, 50); }
  window.U3D = {

    // the map model atlas of a type ({cv, dirs, w, h, ox, oy, ppm, air, sea}), or null while it loads: a baked sheet is fetched the first time it is
    // wanted (no stand-in meanwhile); with three.js present and nothing baked (the bake page) it is rendered here
    map(type, lvl = 0){ let A = mapAt[type];
      if (A === undefined){ const X = mapExt[type]; let m = X ? X.raw : MAPMETA[type]; mapAt[type] = A = null;
        /*@TEST*/if (window.__BAKE && !X) m = null;/*@ENDTEST*/   // (the bake page renders every model here)
        if (m){ const im = new Image(); im.decoding = 'async'; im.onload = () => { mapAt[type] = mapLevels(m, im, null); drawn(); }; im.onerror = () => {}; extSrc(im, X ? X.src + '.webp' : mapDir + 'm-' + type + '.webp', !!X); }
        else if (mapFn) try { const R = mapFn(type); mapAt[type] = A = mapLevels(R, R.mid, R.hi); } catch (e) {} }
      if (!A) return null;
      if (lvl > 0){ A.hiT = performance.now(); if (A.hi) return A.hi;
        /*@TEST*/if (window.__BAKE) return null;/*@ENDTEST*/
        if (!A.hiLoad){ A.hiLoad = true; const X = mapExt[type], im = new Image(); im.decoding = 'async'; im.onload = () => { if (A.hiLoad) A.hi = Object.assign({cv:im, lvl:1}, A.m); hiTrim(type); drawn(); }; im.onerror = () => {}; extSrc(im, X ? X.src + '-hi.webp' : mapDir + 'm-' + type + '-hi.webp', !!X); }
        return null; }
      return A.mid; },
    // drop the hi sheets not drawn for a while (memory: at most a few are decoded at once)
    mapTrim(now){ for (const t in mapAt){ const A = mapAt[t]; if (A && A.hi && now - A.hiT > 15000){ A.hi = null; A.hiLoad = false; } } },
    // the map was not drawn for ms (nothing moved): the hi sheets' last use moves on with it, so a still map does not drop them
    mapShift(ms){ for (const t in mapAt){ const A = mapAt[t]; if (A && A.hiT) A.hiT += ms; } },
    mapTypes: () => Object.keys(MAPMETA), mapDir(d){ mapDir = d; },
    // a map atlas from outside (the Tripo units: sheets baked from the Tripo models): its meta and where its sheets are (src + '.webp', the half size,
    // and src + '-hi.webp', the full one); nothing is fetched until the type is first wanted (map), and its full sheet is dropped after 15 s unused (mapTrim)
    mapReg(type, m, src){ mapExt[type] = {m:mapLevels(m, null, null).m, raw:m, src}; },
    // the loader for the sheets from outside (url -> Promise of a Blob or null; null instead of a promise: load by address)
    mapLoader(fn){ extLoad = fn; },
    // a type's sheet of that level if it is already loaded, else null (never starts a download: the stand-in while another size loads)
    mapHas(type, lvl = 0){ const A = mapAt[type]; if (!A) return null; if (lvl > 0){ if (A.hi) A.hiT = performance.now(); return A.hi; } return A.mid; },
    // a type's baked sheet meta (hi level: ppm, ground origin, per-direction boxes) without loading the sheet
    mapMeta: type => MAPMETA[type] || (mapExt[type] && mapExt[type].m) || (mapAt[type] && mapAt[type].m) || null,
    exportMap(type){ if (!mapFn) return null; const A = mapFn(type), meta = {w:A.w, h:A.h, ox:A.ox, oy:A.oy, ppm:A.ppm, air:A.air, sea:A.sea, bb:A.bb}; if (A.dirs) meta.dirs = A.dirs; if (A.frames) meta.frames = A.frames;
      return {hi:A.hi.toDataURL('image/webp', 0.88), img:A.mid.toDataURL('image/webp', 0.9), meta}; },
    SZ, has: type => !!cache[ALIAS[type] || type], warmup, loadBaked, canRender: () => !!buildFn,
    // a lost graphics context blanked every canvas: the sheets drawn from the baked pictures are drawn again when next wanted, the tinted and
    // night copies too; sheets rendered here (no baked pictures) are rendered again
    gfxReset(){ tinted.clear(); for (const k in shadowSheets) delete shadowSheets[k]; scratch = null;
      let gone = 0; for (const t in cache){ const a = cache[t]; if ('bc' in a){ a.bc = a.mc = null; } else { delete cache[t]; gone++; } } if (gone && buildFn){ warm = false; warmup(); } },
    exportAtlas(type){ if (!cache[type] && buildFn) buildFn(type); const a = cache[type]; return a ? {base:a.base.toDataURL('image/png'), mask:a.mask.toDataURL('image/png')} : null; },
    // draw a unit sprite centred on (x, y) at on-screen height h; ang in radians (screen space)
    draw(ctx, type, color, x, y, h, ang, frame = 0, night = false){
      type = ALIAS[type] || type; const a = cache[type]; if (!a) return false;
      const sheet = tint(type, color);
      const d = Math.round(((ang % (Math.PI*2)) + Math.PI*2) % (Math.PI*2)/(Math.PI*2)*a.dirs) % a.dirs, f = Math.max(0, Math.min(a.frames - 1, frame | 0));
      const q = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sheet, f*SZ, d*SZ, SZ, SZ, x - h/2, y - h*0.62, h, h);
      if (night){ const ga = ctx.globalAlpha; ctx.globalAlpha = ga*0.32; ctx.drawImage(nightSheet(type), f*SZ, d*SZ, SZ, SZ, x - h/2, y - h*0.62, h, h); ctx.globalAlpha = ga; }
      ctx.imageSmoothingQuality = q;
      return true;
    },
  };
})();
