
import {Server} from 'socket.io'
import {Server as httpserver} from 'http'
import { createClient } from 'redis';

let onlineUsers = 0;
type VoteFramework = 'react' | 'angular' | 'vue';

let vote = {
    react : 0,
    angular : 0,
    vue : 0
}

const redisClient = createClient({url : 'redis://localhost:6379'})
redisClient.on('error',(err)=>{console.log("redis client error : ",err);
})
await redisClient.connect()
async function getLeaderBoard() {
    const leaderBoard = await redisClient.zRangeWithScores('framework_poll',0,-1,{REV : true});
    return leaderBoard
}

export function initSocket(server : httpserver){
    const io = new Server(server,{
        cors : {
            origin : '*'
        }
    })
    io.on('connection',(socket)=>{
        console.log("user connected",socket.id);
        onlineUsers++;
        io.emit('onlineUsers',onlineUsers);

        socket.on('typing',()=>{
            socket.broadcast.emit('showTyping',socket.id)
        })
        socket.on('stopTyping',()=>{
            socket.broadcast.emit('hideTyping')
        })


        socket.emit('voteUpdate',vote)
        socket.on('vote',(Option :VoteFramework )=>{
            vote[Option]++;
            io.emit('voteUpdate',vote)
        })




        socket.on('disconnect',()=>{
            console.log("User disconnected:", socket.id);
            onlineUsers--;
            io.emit('onlineUsers',onlineUsers)
        })
    })
    return io;
}
export function init(server :  httpserver){
    const io = new Server(server,{
        cors : {
            origin : '*'
        }
    })
    io.on('connection', async (socket)=>{
        onlineUsers++;
        io.emit('userJoined',onlineUsers)
        io.emit('updateVoteDetails',vote);
        const cl = await getLeaderBoard()
        io.emit('updateVoteDetails',cl);
        socket.on('disconnect',()=>{
            onlineUsers--;
            socket.emit('userJoined',onlineUsers)
        })
        socket.on('voteUpdate', async (option : VoteFramework)=>{
            await redisClient.zIncrBy('framework_poll',1,option);
            const updatedLeaderBoard = await getLeaderBoard();
            vote[option]++;
            io.emit('updateVoteDetails',updatedLeaderBoard);
        })
    })
}