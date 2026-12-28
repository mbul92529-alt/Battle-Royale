const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const root = path.join(__dirname, 'public');
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'};
const server = http.createServer((req,res) => {
  let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/') pathname = '/index.html';
  const file = path.join(root, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err,data) => { if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'}); res.end(data);
  });
});
const wss = new WebSocket.Server({server});
const players = new Map();
const safe = n => Number.isFinite(n) ? Math.max(-500, Math.min(500, n)) : 0;
function broadcast(data, except) { const msg = JSON.stringify(data); for (const [id, p] of players) if (p.ws !== except && p.ws.readyState === WebSocket.OPEN) p.ws.send(msg); }
wss.on('connection', ws => {
  const id = Math.random().toString(36).slice(2,10);
  const color = ['#53d6ff','#ffb347','#b78cff','#ff6b6b','#8be28b'][players.size % 5];
  const player = {id, ws, x:(Math.random()-.5)*16, z:(Math.random()-.5)*16, yaw:0, color, name:'Operative-'+id.slice(0,4), hp:100};
  players.set(id, player);
  ws.send(JSON.stringify({type:'welcome', id, players:[...players.values()].filter(p=>p.id!==id).map(({id,x,z,yaw,color,name,hp})=>({id,x,z,yaw,color,name,hp}))}));
  broadcast({type:'join', player:{id,x:player.x,z:player.z,yaw:0,color,name:player.name,hp:100}}, ws);
  ws.on('message', raw => {
    let m; try { m=JSON.parse(raw); } catch { return; }
    if (m.type==='state') {
      player.x=safe(m.x); player.z=safe(m.z); player.yaw=safe(m.yaw);
      if (typeof m.name==='string') player.name=m.name.slice(0,18);
      broadcast({type:'state', player:{id,x:player.x,z:player.z,yaw:player.yaw,name:player.name,hp:player.hp}}, ws);
    } else if (m.type==='shot') {
      broadcast({type:'shot', id, x:safe(m.x),z:safe(m.z),yaw:safe(m.yaw)}, ws);
    } else if (m.type==='hit' && typeof m.target==='string') {
      const target=players.get(m.target);
      if (target && target.id!==id) { target.hp=Math.max(0,target.hp-25); target.ws.send(JSON.stringify({type:'health',hp:target.hp,by:player.name})); broadcast({type:'healthUpdate',id:target.id,hp:target.hp}); }
    }
  });
  ws.on('close',()=>{players.delete(id);broadcast({type:'leave',id});});
});
const port = process.env.PORT || 3000;
server.listen(port,()=>console.log(`MBUL BATTLE ROYALE running at http://localhost:${port}`));
