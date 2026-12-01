import {Router}from 'express'
import {getProductos,getProductosXID,postProducto,putProducto,patchProducto,deleteProducto} from '../controladores/productosCtrl.js'

const router=Router();

router.get('/productos',getProductos)          //listar productos
router.get('/productos/:id',getProductosXID)   //buscar producto x id
router.post('/productos',postProducto)         //insertar producto
router.put('/productos/:id',putProducto)       //modificar producto con put
router.patch('/productos/:id',patchProducto)   //modificar producto con patch
router.delete('/productos/:id',deleteProducto) //delete producto

export default router