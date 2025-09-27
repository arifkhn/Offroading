// Multiplayer Server for Mini Militia Clone
// Run: node server.js

const WebSocket = require("ws");
const { v4: uuidv4 } = require("uuid");

const wss = new WebSocket.Server({ port: 8080 });
console.log("✅ Multiplayer server running on ws://localhost:8080");

let players = {}; // {id: {x,y,hp,fuel,facing,jetActive,weaponIndex}}

wss.on("connection", (ws) => {
  const id = uuidv4();
  console.log("Player connected:", id);

  // Send welcome message with ID
  ws.send(JSON.stringify({ type: "welcome", id }));

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data);

      if (msg.type === "update") {
        players[msg.id] = {
          x: msg.x,
          y: msg.y,
          hp: msg.hp,
          fuel: msg.fuel,
          facing: msg.facing,
          jetActive: msg.jetActive,
          weaponIndex: msg.weaponIndex
        };
      }
    } catch (err) {
      console.error("Invalid message", err);
    }
  });

  ws.on("close", () => {
    console.log("Player disconnected:", id);
    delete players[id];
  });
});

// Broadcast state 20 times/sec
setInterval(() => {
  const state = { type: "state", players };
  const payload = JSON.stringify(state);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}, 50);
