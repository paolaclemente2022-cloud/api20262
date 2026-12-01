import { conmysql } from '../bd.js'

// Campos de la tabla productos (sin prod_id, que es autoincremental)
const CAMPOS = [
    'prod_codigo',
    'prod_nombre',
    'prod_stock',
    'prod_precio',
    'prod_activo',
    'prod_imagen'
]

//listar los productos
export const getProductos = async (req, res) => {
    try {
        const [result] = await conmysql.query('select * from productos')
        res.json({ total: result.length, data: result })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//buscar producto x id
export const getProductosXID = async (req, res) => {
    try {
        const [result] = await conmysql.query('select * from productos where prod_id=?', [req.params.id])
        res.json({ total: result.length, data: result })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}


//insertar producto --POST
export const postProducto = async (req, res) => {
    try {
        const { prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen } = req.body
        if (!prod_codigo || !prod_nombre) {
            return res.status(400).json({ message: "prod_codigo y prod_nombre son obligatorios" })
        }
        const [result] = await conmysql.query(
            `insert into productos (${CAMPOS.join(',')}) values (?,?,?,?,?,?)`,
            [prod_codigo, prod_nombre, prod_stock ?? 0, prod_precio ?? 0, prod_activo ?? 1, prod_imagen ?? null]
        )
        res.status(201).json({ message: "Producto creado", prod_id: result.insertId })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//modificar producto con put --reemplaza todos los campos
export const putProducto = async (req, res) => {
    try {
        const { id } = req.params
        const { prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen } = req.body
        if (!prod_codigo || !prod_nombre) {
            return res.status(400).json({ message: "prod_codigo y prod_nombre son obligatorios" })
        }
        const [result] = await conmysql.query(
            `update productos set ${CAMPOS.map(c => c + '=?').join(', ')} where prod_id=?`,
            [prod_codigo, prod_nombre, prod_stock ?? 0, prod_precio ?? 0, prod_activo ?? 1, prod_imagen ?? null, id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ message: "Producto no encontrado" })
        const [rows] = await conmysql.query('select * from productos where prod_id=?', [id])
        res.json({ message: "Producto actualizado", data: rows[0] })

    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//modificar producto con patch --solo los campos enviados
export const patchProducto = async (req, res) => {
    try {
        const { id } = req.params
        const enviados = CAMPOS.filter(c => req.body[c] !== undefined)
        if (enviados.length === 0) {
            return res.status(400).json({ message: "No se envió ningún campo para modificar" })
        }
        const [result] = await conmysql.query(
            `update productos set ${enviados.map(c => c + '=?').join(', ')} where prod_id=?`,
            [...enviados.map(c => req.body[c]), id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ message: "Producto no encontrado" })
        const [rows] = await conmysql.query('select * from productos where prod_id=?', [id])
        res.json({ message: "Producto actualizado", data: rows[0] })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//delete producto
export const deleteProducto = async (req, res) => {
    try {
        const [result] = await conmysql.query('delete from productos where prod_id=?', [req.params.id])
        if (result.affectedRows === 0) return res.status(404).json({ message: "Producto no encontrado" })
        res.json({ message: "Producto eliminado" })
    } catch (error) {

        if (error.errno === 1451) {
            return res.status(409).json({ message: "No se puede eliminar: el producto tiene registros relacionados" })
        }
        return res.status(500).json({ message: "error en el servidor" })
    }
}