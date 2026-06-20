import express from 'express'
import http from 'http'
import path from 'path'
import { fileURLToPath } from 'url'
import { init, initSocket } from './socket.js'

const app = express()
const server = http.createServer(app)
init(server)

app.use(express.json())

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index2.html'));
})

server.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
})