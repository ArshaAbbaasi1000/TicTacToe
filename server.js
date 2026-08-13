const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const rooms = new Map();
let waitingPlayer = null;
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

app.use(express.static(__dirname));

function newState(){return {board:Array(9).fill(''),current:'X',gameOver:false};}
function roomFor(socket){return socket.data.room && rooms.get(socket.data.room);}
function findMatch(socket){
  if(socket.data.room)return;
  if(waitingPlayer && waitingPlayer.connected){
    const roomId=`match-${waitingPlayer.id}-${socket.id}`;const room={...newState(),players:{X:waitingPlayer.id,O:socket.id}};rooms.set(roomId,room);
    waitingPlayer.data.room=roomId;socket.data.room=roomId;waitingPlayer.join(roomId);socket.join(roomId);
    io.to(waitingPlayer.id).emit('match-found',{mark:'X'});io.to(socket.id).emit('match-found',{mark:'O'});io.to(roomId).emit('game-state',room);
    waitingPlayer=null;
  }else{waitingPlayer=socket;socket.emit('searching');}
}
function result(room){for(const line of wins){if(room.board[line[0]]&&line.every(i=>room.board[i]===room.board[line[0]]))return {winner:room.board[line[0]],line}}return room.board.every(Boolean)?{draw:true}:null;}

io.on('connection',socket=>{
  socket.on('find-match',()=>findMatch(socket));
  socket.on('make-move',index=>{const room=roomFor(socket);if(!room||room.gameOver||room.players[room.current]!==socket.id||!Number.isInteger(index)||index<0||index>8||room.board[index])return;room.board[index]=room.current;const outcome=result(room);if(outcome){room.gameOver=true;Object.assign(room,outcome)}else if(!room.board.every(Boolean))room.current=room.current==='X'?'O':'X';io.to(room.id||socket.data.room).emit('game-state',room);});
  socket.on('new-round',()=>{const room=roomFor(socket);if(!room)return;const fresh=newState();Object.assign(room,fresh);io.to(socket.data.room).emit('game-state',room);});
  socket.on('leave-match',()=>leave(socket));
  socket.on('disconnect',()=>leave(socket));
});
function leave(socket){if(waitingPlayer===socket)waitingPlayer=null;const room=roomFor(socket);if(room){const otherId=room.players.X===socket.id?room.players.O:room.players.X;const other=io.sockets.sockets.get(otherId);if(other)other.data.room=null;socket.to(socket.data.room).emit('opponent-left');rooms.delete(socket.data.room);socket.data.room=null;}}
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`XO Arena running at http://localhost:${port}`));
