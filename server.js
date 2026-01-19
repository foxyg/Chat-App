require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIO = require('socket.io')

const app = express();

const server = http.createServer(app);

//initiate socket.io and attach this to the http server
const io = socketIO(server)

app.use(express.static('public'));

const users = new Set();

io.on("connection", (socket)=>{
    console.log('A user is now connected');

    //handle users when they will join the chat
    socket.on('join', (userName) => {
        users.add(userName)
        socket.userName = userName;

        //broadcast to all clients that a new user has joined
        io.emit('userJoined', userName);

        //send the updated user list to all client
        io.emit('userList', Array.from(users));
    })



    //handle incoming chat messages
    socket.on('chatMessage', (message)=>{
        //broadcast reeived message to all the connected clients
        io.emit('chatMessage', message);
    })


    //handle user disconnection
    socket.on("disconnect", ()=> {
        console.log('A user is disconnected');

        users.forEach(user => {
            if(user === socket.userName){
                users.delete(user)

                io.emit('userLeft', user);

                io.emit('userList', Array.from(users))
            }
        })
        
    })
})



const PORT = process.env.PORT

server.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
})
