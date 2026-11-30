const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

const PORT = process.env.PORT || 3000;
const players = {};

app.get("/", (req, res) => {
    res.send("Sky Ace Online Server is running!");
});

io.on("connection", (socket) => {
    console.log("Player connected:", socket.id);

    players[socket.id] = {
        id: socket.id,
        name: "Player",
        x: 0,
        y: 0,
        z: 0
    };

    io.emit("players", players);

    socket.on("setName", (name) => {
        players[socket.id].name = String(name).slice(0, 20);
        io.emit("players", players);
    });

    socket.on("move", (data) => {
        if (!players[socket.id]) return;

        players[socket.id].x = Number(data.x) || 0;
        players[socket.id].y = Number(data.y) || 0;
        players[socket.id].z = Number(data.z) || 0;

        socket.broadcast.emit("playerMoved", players[socket.id]);
    });

    socket.on("disconnect", () => {
        delete players[socket.id];
        io.emit("players", players);
        console.log("Player disconnected:", socket.id);
    });
});

server.listen(PORT, () => {
    console.log("Sky Ace Server running on port " + PORT);
});
