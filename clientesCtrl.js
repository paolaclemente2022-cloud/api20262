import {conmysql} from '../bd.js'

//listar los clientes  "select * from clientes"

export const getClientes=async(req,res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes')
        res.json({
           total: result.length,
           data:result
        })
    } catch (error) {
        return res.status(500).json({message:"error en el servidor"})
    }
}
//buscar x id
export const getClientesXID=async(req,res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes where cli_id=?',[req.params.id])
        res.json({
           total: result.length,
           data:result
        })
    } catch (error) {
        return res.status(500).json({message:"error en el servidor"})
    }
}

// Campos de la tabla clientes (sin cli_id, que es autoincremental)
const CAMPOS = [
    'cli_identificacion',
    'cli_nombre',
    'cli_telefono',
    'cli_correo',
    'cli_direccion',
    'cli_pais',
    'cli_ciudad'
]

//insertar cliente --POST
export const postCliente = async (req, res) => {
    try {
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad } = req.body
        if (!cli_identificacion || !cli_nombre) {
            return res.status(400).json({ message: "cli_identificacion y cli_nombre son obligatorios" })
        }
        const [result] = await conmysql.query(
            `insert into clientes (${CAMPOS.join(',')}) values (?,?,?,?,?,?,?)`,
            [cli_identificacion, cli_nombre, cli_telefono ?? null, cli_correo ?? null, cli_direccion ?? null, cli_pais ?? null, cli_ciudad ?? null]
        )
        res.status(201).json({ message: "Cliente creado", cli_id: result.insertId })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//modificar cliente con put --reemplaza todos los campos
export const putCliente = async (req, res) => {
    try {
        const { id } = req.params
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad } = req.body
        if (!cli_identificacion || !cli_nombre) {
            return res.status(400).json({ message: "cli_identificacion y cli_nombre son obligatorios" })
        }
        const [result] = await conmysql.query(
            `update clientes set ${CAMPOS.map(c => c + '=?').join(', ')} where cli_id=?`,
            [cli_identificacion, cli_nombre, cli_telefono ?? null, cli_correo ?? null, cli_direccion ?? null, cli_pais ?? null, cli_ciudad ?? null, id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ message: "Cliente no encontrado" })
        const [rows] = await conmysql.query('select * from clientes where cli_id=?', [id])
        res.json({ message: "Cliente actualizado", data: rows[0] })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//modificar cliente con patch --solo los campos enviados
export const patchCliente = async (req, res) => {
    try {
        const { id } = req.params
        const enviados = CAMPOS.filter(c => req.body[c] !== undefined)
        if (enviados.length === 0) {
            return res.status(400).json({ message: "No se envió ningún campo para modificar" })
        }
        const [result] = await conmysql.query(
            `update clientes set ${enviados.map(c => c + '=?').join(', ')} where cli_id=?`,
            [...enviados.map(c => req.body[c]), id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ message: "Cliente no encontrado" })
        const [rows] = await conmysql.query('select * from clientes where cli_id=?', [id])
        res.json({ message: "Cliente actualizado", data: rows[0] })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//delete cliente
export const deleteCliente = async (req, res) => {
    try {
        const [result] = await conmysql.query('delete from clientes where cli_id=?', [req.params.id])
        if (result.affectedRows === 0) return res.status(404).json({ message: "Cliente no encontrado" })
        res.json({ message: "Cliente eliminado" })
    } catch (error) {
        // 1451: el cliente tiene registros relacionados (p. ej. pedidos)
        if (error.errno === 1451) {
            return res.status(409).json({ message: "No se puede eliminar: el cliente tiene registros relacionados" })
        }
        return res.status(500).json({ message: "error en el servidor" })
    }
}