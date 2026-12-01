import app from './app.js'
import{PORT} from './config.js'

app.listen(PORT, process.env.IP);//3000
console.log('el servidor esta escuchando por el puesto:',PORT)