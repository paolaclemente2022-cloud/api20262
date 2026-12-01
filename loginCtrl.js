import {conmysql} from '../bd.js'
import bcrypt from 'bcryptjs'

// POST /api/login   body: { "usuario": "admin", "clave": "..." }
export const login = async (req, res) => {
    try {
        const { usuario, clave } = req.body
        if (!usuario || !clave) {
            return res.status(400).json({ message: "usuario y clave son obligatorios" })
        }
        const [rows] = await conmysql.query('select * from usuarios where usr_usuario=?', [usuario])
        if (rows.length === 0) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" })
        }
        const user = rows[0]
        // la clave en la bd esta cifrada con bcrypt ($2b$10$...)
        const ok = await bcrypt.compare(clave, user.usr_clave)
        if (!ok) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" })
        }
        delete user.usr_clave   // nunca devolver la clave
        res.json({ message: "Login correcto", usuario: user })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}
