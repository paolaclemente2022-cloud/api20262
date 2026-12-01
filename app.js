import express from 'express'

//importar las rutas
import clientesRoutes from './routes/clientes.routes.js'
import productosRoutes from './routes/productos.routes.js'
import loginRoutes from './routes/login.routes.js'

//fin rutas
const app=express();
app.use(express.json());

//permisos
app.use((req,resp,next)=>{
    resp.header('Access-Control-Allow-Origin','*')
    resp.header('Access-Control-Allow-Headers','Content-Type')
    resp.header('Access-Control-Allow-Methods','GET, POST, PUT, PATCH, DELETE, OPTIONS')
    if(req.method==='OPTIONS') return resp.sendStatus(204)
    next()
})

//indicar las rutas
app.use('/api',loginRoutes)
app.use('/api',clientesRoutes)
app.use('/api',productosRoutes)

app.use((req,resp,next)=>{
    resp.status(400).json({
        message:"Endpoint not fount"
    })

})
export default app;

