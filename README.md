# MBUL BATTLE ROYALE — Browser Multiplayer Prototype

A playable browser-based 3D battle royale prototype built with Three.js and a small Node.js/WebSocket relay server.

## Requirements
- Node.js 18+
- Internet connection (Three.js and Google Fonts load from CDNs)

## Run locally
```bash
npm install
npm start
```
Open http://localhost:3000 in a modern desktop browser. Open the same URL in multiple browser windows/devices on the same network to test multiplayer. For another device on your LAN, use the host computer's LAN IP, e.g. `http://192.168.1.10:3000`.

## Controls
- WASD: move
- Shift: sprint
- Mouse: aim / look (click game view to lock pointer)
- Left click: fire
- R: reload (prototype ammo reset)
- Esc: release mouse

## Deploy online
Deploy this Node.js project to a host that supports persistent WebSocket connections (for example Render, Railway, or a VPS). Set the start command to `npm start`. Do not deploy as a static-only GitHub Pages site: multiplayer requires the Node.js WebSocket server. The client and server are served from the same origin, so HTTPS hosting automatically uses WSS.

## Current prototype scope
- 3D island scene with buildings, trees, roads, rocks, lighting, fog and shadows
- Third-person movement and mouse look
- WebSocket player presence and position sync
- Basic hitscan shooting and shared health updates
- Shrinking safe-zone visual and damage outside zone

## Important limitations / next milestones
This is an early playable prototype, not a production-grade competitive shooter. The server currently relays player states and accepts hit reports from clients; it does not yet provide authoritative movement, anti-cheat, server-side hit validation, matchmaking, persistent accounts, inventory/loot, vehicles, mobile touch controls, or optimized high-detail art assets. Those are required before public competitive release.
