const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Подключаем папку с сайтом
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});


// ====== Игровые комнаты ======

const rooms = {};

function generateCode() {
    return Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();
}


// Подключение игрока
io.on("connection", (socket) => {

    console.log("Игрок подключился:", socket.id);


    // Создание комнаты
    socket.on("createRoom", (nickname) => {

        const code = generateCode();

        rooms[code] = {
            host: socket.id,
            players: []
        };


        rooms[code].players.push({
            id: socket.id,
            name: nickname
        });


        socket.join(code);


        socket.emit("roomCreated", code);

        io.to(code).emit(
            "playersUpdate",
            rooms[code].players
        );
    });



    // Вход в комнату
    socket.on("joinRoom", ({code, nickname}) => {


        if(!rooms[code]){
            socket.emit(
                "errorMessage",
                "Комната не найдена"
            );
            return;
        }


        rooms[code].players.push({
            id: socket.id,
            name: nickname
        });


        socket.join(code);


        io.to(code).emit(
            "playersUpdate",
            rooms[code].players
        );

    });



    // Старт игры
    socket.on("startGame",(code)=>{


        if(!rooms[code]) return;


        const characters = [
            "Врач",
            "Инженер",
            "Военный",
            "Учёный",
            "Пилот",
            "Программист",
            "Биолог"
        ];


        const diseases = [
            "Полностью здоров",
            "Хроническая астма 3 степени",
            "Диабет 2 типа",
            "Сердечная недостаточность 1 степени",
            "Слабое зрение -5",
            "Перелом ноги"
        ];


        rooms[code].players.forEach(player=>{


            const character = {

                profession:
                characters[
                    Math.floor(
                        Math.random()*characters.length
                    )
                ],

                age:
                Math.floor(
                    Math.random()*60
                )+20,


                health:
                diseases[
                    Math.floor(
                        Math.random()*diseases.length
                    )
                ],


                skill:
                "Уникальный навык выживания"


            };


            io.to(player.id).emit(
                "character",
                character
            );


        });


    });



    // Отключение игрока
    socket.on("disconnect",()=>{


        for(let code in rooms){

            rooms[code].players =
            rooms[code].players.filter(
                p=>p.id !== socket.id
            );


            io.to(code).emit(
                "playersUpdate",
                rooms[code].players
            );


            if(
                rooms[code].players.length===0
            ){
                delete rooms[code];
            }

        }


    });


});



server.listen(PORT,()=>{

    console.log(
        `Bunker-X server running on port ${PORT}`
    );

});
