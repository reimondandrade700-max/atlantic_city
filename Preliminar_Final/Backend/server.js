const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

require('dotenv').config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true
});

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API CRM Atlantic City',
            version: '1.0.0',
            description: [
                'API REST del CRM Atlantic City con Node.js, Express y MySQL.',
                '',
                '**URLs de prueba rapidas:**',
                `- Login: \`POST http://localhost:${PORT}/api/login\``,
                `- Dashboard: \`GET http://localhost:${PORT}/api/dashboard\``,
                `- Listar clientes: \`GET http://localhost:${PORT}/api/clientes\``,
                `- Registrar cliente: \`POST http://localhost:${PORT}/api/clientes\``,
                `- Detalle de cliente: \`GET http://localhost:${PORT}/api/clientes/1\``,
                `- Actualizar cliente: \`PUT http://localhost:${PORT}/api/clientes/1\``,
                `- Segmentos: \`GET http://localhost:${PORT}/api/segmentos?nivel=Oro&preferencia=Todas\``,
                `- Promociones: \`GET http://localhost:${PORT}/api/promociones\``,
                `- Crear promocion: \`POST http://localhost:${PORT}/api/promociones\``,
                `- Incidencias: \`GET http://localhost:${PORT}/api/incidencias\``,
                `- Resolver incidencia: \`PUT http://localhost:${PORT}/api/incidencias/2\``,
                `- Reportes: \`GET http://localhost:${PORT}/api/reportes\``
            ].join('\n')
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: 'Servidor local'
            }
        ],
        components: {
            schemas: {
                LoginInput: {
                    type: 'object',
                    required: ['usuario', 'password'],
                    properties: {
                        usuario: { type: 'string', example: 'admin' },
                        password: { type: 'string', example: 'admin123' }
                    }
                },
                ClienteInput: {
                    type: 'object',
                    required: ['nombre', 'dni', 'email'],
                    properties: {
                        nombre: { type: 'string', example: 'Diego Salas' },
                        dni: { type: 'string', example: '46781290' },
                        email: { type: 'string', format: 'email', example: 'dsalas@correo.com' },
                        telefono: { type: 'string', example: '965432187' },
                        direccion: { type: 'string', nullable: true, example: 'Av. Pardo 850, Lima' },
                        preferencia: { type: 'string', example: 'Gaming' },
                        nivel: { type: 'string', example: 'Bronce' }
                    }
                },
                PromocionInput: {
                    type: 'object',
                    required: ['nombre', 'descuento', 'vigencia'],
                    properties: {
                        nombre: { type: 'string', example: 'Noche de Blackjack 2x1' },
                        descripcion: { type: 'string', example: 'Dos entradas por el precio de una' },
                        segmento: { type: 'string', example: 'Gaming' },
                        descuento: { type: 'string', example: '50%' },
                        vigencia: { type: 'string', format: 'date', example: '2026-12-31' }
                    }
                },
                IncidenciaInput: {
                    type: 'object',
                    required: ['cliente', 'asunto'],
                    properties: {
                        cliente: { type: 'string', example: 'Ana Quispe' },
                        asunto: { type: 'string', example: 'Demora en atencion de restaurant' },
                        tipo: { type: 'string', example: 'Queja' },
                        prioridad: { type: 'string', example: 'Media' }
                    }
                }
            }
        }
    },
    apis: [__filename]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @openapi
 * /api/login:
 *   post:
 *     summary: Inicia sesion de un empleado
 *     description: |
 *       Valida el usuario y contrasena contra la tabla usuario.
 *
 *       **URL de prueba:** `POST http://localhost:3000/api/login`
 *     tags: [Acceso]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Sesion iniciada correctamente
 *       400:
 *         description: Faltan usuario o contrasena
 *       401:
 *         description: Usuario o contrasena incorrectos
 */
app.post('/api/login', async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                ok: false,
                message: 'El usuario y la contrasena son obligatorios'
            });
        }

        const [rows] = await pool.execute(
            'SELECT * FROM usuario WHERE usuario = ? AND password = ?',
            [usuario, password]
        );
        if (rows.length === 0) {
            return res.status(401).json({
                ok: false,
                message: 'Usuario o contrasena incorrectos'
            });
        }
        res.json({
            ok: true,
            data: { nombre: rows[0].nombre }
        });
    } catch (error) {
        console.error('Error en login:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/dashboard:
 *   get:
 *     summary: Totales para el dashboard
 *     description: |
 *       Retorna conteos de clientes, promociones activas, incidencias abiertas,
 *       visitas acumuladas y clientes por nivel.
 *
 *       **URL de prueba:** `http://localhost:3000/api/dashboard`
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Totales obtenidos correctamente
 */
app.get('/api/dashboard', async (req, res) => {
    try {
        const [[c1]] = await pool.query('SELECT COUNT(*) AS total FROM cliente');
        const [[c2]] = await pool.query("SELECT COUNT(*) AS total FROM promocion WHERE estado = 'Activa'");
        const [[c3]] = await pool.query("SELECT COUNT(*) AS total FROM incidencia WHERE estado <> 'Resuelta'");
        const [[c4]] = await pool.query('SELECT COALESCE(SUM(visitas), 0) AS total FROM cliente');
        const [niveles] = await pool.query('SELECT nivel, COUNT(*) AS total FROM cliente GROUP BY nivel');

        const porNivel = { Oro: 0, Plata: 0, Bronce: 0 };
        niveles.forEach((fila) => {
            porNivel[fila.nivel] = fila.total;
        });

        res.json({
            ok: true,
            data: {
                totalClientes: c1.total,
                totalPromociones: c2.total,
                incidenciasAbiertas: c3.total,
                visitasMes: c4.total,
                porNivel
            }
        });
    } catch (error) {
        console.error('Error en dashboard:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/clientes:
 *   get:
 *     summary: Obtiene todos los clientes
 *     description: |
 *       Retorna el listado completo de clientes. Con el parametro opcional
 *       `busqueda` filtra por nombre o DNI.
 *
 *       **URLs de prueba:**
 *       - `http://localhost:3000/api/clientes`
 *       - `http://localhost:3000/api/clientes?busqueda=carlos`
 *     tags: [Clientes]
 *     parameters:
 *       - in: query
 *         name: busqueda
 *         required: false
 *         schema:
 *           type: string
 *         example: carlos
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 */
app.get('/api/clientes', async (req, res) => {
    try {
        const { busqueda } = req.query;
        let rows;
        if (busqueda) {
            const like = `%${busqueda}%`;
            [rows] = await pool.execute(
                'SELECT * FROM cliente WHERE nombre LIKE ? OR dni LIKE ? ORDER BY nombre',
                [like, like]
            );
        } else {
            [rows] = await pool.query('SELECT * FROM cliente ORDER BY nombre');
        }
        res.json({
            ok: true,
            total: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error al obtener clientes:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/clientes/{id}:
 *   get:
 *     summary: Obtiene el detalle de un cliente
 *     description: |
 *       Retorna los datos del cliente y sus interacciones.
 *
 *       **URL de prueba:** `http://localhost:3000/api/clientes/1`
 *     tags: [Clientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Cliente encontrado
 *       404:
 *         description: Cliente no encontrado
 */
app.get('/api/clientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute('SELECT * FROM cliente WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'Cliente no encontrado'
            });
        }
        const [interacciones] = await pool.execute(
            'SELECT * FROM interaccion WHERE clienteId = ? ORDER BY fecha DESC',
            [id]
        );
        res.json({
            ok: true,
            data: {
                cliente: rows[0],
                interacciones: interacciones
            }
        });
    } catch (error) {
        console.error('Error al obtener datos del cliente:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/clientes:
 *   post:
 *     summary: Registra un nuevo cliente
 *     description: |
 *       Almacena los datos de contacto de un cliente en un unico lugar.
 *       Valida formato de DNI y email, y que no existan duplicados.
 *
 *       **URL de prueba:** `POST http://localhost:3000/api/clientes`
 *     tags: [Clientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClienteInput'
 *     responses:
 *       201:
 *         description: Cliente registrado correctamente
 *       400:
 *         description: Faltan campos obligatorios o formato invalido
 *       409:
 *         description: El DNI o email ya estan registrados
 */
app.post('/api/clientes', async (req, res) => {
    try {
        const { nombre, dni, email, telefono, direccion, preferencia, nivel } = req.body;

        if (!nombre || !dni || !email) {
            return res.status(400).json({
                ok: false,
                message: 'Los campos nombre, dni y email son obligatorios'
            });
        }
        if (!/^\d{8}$/.test(String(dni))) {
            return res.status(400).json({
                ok: false,
                message: 'El DNI debe tener 8 digitos numericos'
            });
        }
        if (!/^\S+@\S+\.\S+$/.test(String(email))) {
            return res.status(400).json({
                ok: false,
                message: 'El email no tiene un formato valido'
            });
        }

        const [porDni] = await pool.execute('SELECT id FROM cliente WHERE dni = ?', [dni]);
        if (porDni.length > 0) {
            return res.status(409).json({
                ok: false,
                message: 'El DNI ya esta registrado'
            });
        }
        const [porEmail] = await pool.execute('SELECT id FROM cliente WHERE email = ?', [email]);
        if (porEmail.length > 0) {
            return res.status(409).json({
                ok: false,
                message: 'El email ya esta registrado'
            });
        }

        const registro = new Date().toISOString().slice(0, 10);
        const [result] = await pool.execute(
            'INSERT INTO cliente (nombre, dni, email, telefono, direccion, preferencia, nivel, visitas, gastado, ultimaVisita, registro) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, NULL, ?)',
            [nombre, dni, email, telefono || null, direccion || null, preferencia || 'Espectaculos', nivel || 'Bronce', registro]
        );
        const [rows] = await pool.execute('SELECT * FROM cliente WHERE id = ?', [result.insertId]);
        res.status(201).json({
            ok: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al registrar cliente:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/clientes/{id}:
 *   put:
 *     summary: Actualiza los datos de un cliente
 *     description: |
 *       Actualiza nombre, email, telefono, direccion, preferencia y nivel.
 *       El DNI no se modifica. Evita emails duplicados entre clientes.
 *
 *       **URL de prueba:** `PUT http://localhost:3000/api/clientes/1`
 *     tags: [Clientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClienteInput'
 *     responses:
 *       200:
 *         description: Cliente actualizado correctamente
 *       400:
 *         description: Faltan campos obligatorios o email duplicado
 *       404:
 *         description: Cliente no encontrado
 */
app.put('/api/clientes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, email, telefono, direccion, preferencia, nivel } = req.body;

        if (!nombre || !email) {
            return res.status(400).json({
                ok: false,
                message: 'Los campos nombre y email son obligatorios'
            });
        }
        if (!/^\S+@\S+\.\S+$/.test(String(email))) {
            return res.status(400).json({
                ok: false,
                message: 'El email no tiene un formato valido'
            });
        }

        const [duplicado] = await pool.execute('SELECT id FROM cliente WHERE email = ? AND id <> ?', [email, id]);
        if (duplicado.length > 0) {
            return res.status(409).json({
                ok: false,
                message: 'El email ya esta registrado en otro cliente'
            });
        }

        const [result] = await pool.execute(
            'UPDATE cliente SET nombre = ?, email = ?, telefono = ?, direccion = ?, preferencia = ?, nivel = ? WHERE id = ?',
            [nombre, email, telefono || null, direccion || null, preferencia || 'Espectaculos', nivel || 'Bronce', id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: 'Cliente no encontrado'
            });
        }
        const [rows] = await pool.execute('SELECT * FROM cliente WHERE id = ?', [id]);
        res.json({
            ok: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar cliente:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/segmentos:
 *   get:
 *     summary: Filtra clientes por nivel, preferencia, visitas y gasto
 *     description: |
 *       Retorna los clientes que cumplen los filtros indicados.
 *       Los valores `Todos` y `Todas` no filtran. Los parametros
 *       `visitasMin` y `gastoMin` permiten segmentar por frecuencia de
 *       visitas y nivel de gasto.
 *
 *       **URL de prueba:** `http://localhost:3000/api/segmentos?nivel=Oro&visitasMin=10&gastoMin=4000`
 *     tags: [Segmentos]
 *     parameters:
 *       - in: query
 *         name: nivel
 *         required: false
 *         schema:
 *           type: string
 *         example: Oro
 *       - in: query
 *         name: preferencia
 *         required: false
 *         schema:
 *           type: string
 *         example: Gaming
 *       - in: query
 *         name: visitasMin
 *         required: false
 *         schema:
 *           type: integer
 *         example: 10
 *       - in: query
 *         name: gastoMin
 *         required: false
 *         schema:
 *           type: number
 *         example: 4000
 *     responses:
 *       200:
 *         description: Segmento obtenido correctamente
 */
app.get('/api/segmentos', async (req, res) => {
    try {
        const { nivel, preferencia, visitasMin, gastoMin } = req.query;
        let sql = 'SELECT * FROM cliente';
        const condiciones = [];
        const valores = [];

        if (nivel && nivel !== 'Todos') {
            condiciones.push('nivel = ?');
            valores.push(nivel);
        }
        if (preferencia && preferencia !== 'Todas') {
            condiciones.push('preferencia = ?');
            valores.push(preferencia);
        }
        const minVisitas = parseInt(visitasMin, 10);
        if (!isNaN(minVisitas)) {
            condiciones.push('visitas >= ?');
            valores.push(minVisitas);
        }
        const minGasto = parseFloat(gastoMin);
        if (!isNaN(minGasto)) {
            condiciones.push('gastado >= ?');
            valores.push(minGasto);
        }
        if (condiciones.length > 0) {
            sql += ' WHERE ' + condiciones.join(' AND ');
        }

        const [rows] = await pool.execute(sql, valores);
        res.json({
            ok: true,
            total: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error en segmentos:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/promociones:
 *   get:
 *     summary: Obtiene todas las promociones
 *     description: |
 *       **URL de prueba:** `http://localhost:3000/api/promociones`
 *     tags: [Promociones]
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 */
app.get('/api/promociones', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM promocion ORDER BY id');
        res.json({
            ok: true,
            total: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error al obtener promociones:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/promociones:
 *   post:
 *     summary: Crea una nueva promocion
 *     description: |
 *       Registra una promocion dirigida a un segmento de clientes.
 *
 *       **URL de prueba:** `POST http://localhost:3000/api/promociones`
 *     tags: [Promociones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PromocionInput'
 *     responses:
 *       201:
 *         description: Promocion creada correctamente
 *       400:
 *         description: Faltan campos obligatorios
 */
app.post('/api/promociones', async (req, res) => {
    try {
        const { nombre, descripcion, segmento, descuento, vigencia } = req.body;

        if (!nombre || !descuento || !vigencia) {
            return res.status(400).json({
                ok: false,
                message: 'Los campos nombre, descuento y vigencia son obligatorios'
            });
        }

        const hoy = new Date().toISOString().slice(0, 10);
        const estado = vigencia < hoy ? 'Inactiva' : 'Activa';

        const [result] = await pool.execute(
            'INSERT INTO promocion (nombre, descripcion, segmento, descuento, vigencia, estado) VALUES (?, ?, ?, ?, ?, ?)',
            [nombre, descripcion || null, segmento || 'Todos', descuento, vigencia, estado]
        );
        const [rows] = await pool.execute('SELECT * FROM promocion WHERE id = ?', [result.insertId]);
        res.status(201).json({
            ok: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al crear promocion:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/incidencias:
 *   get:
 *     summary: Obtiene todas las incidencias
 *     description: |
 *       **URL de prueba:** `http://localhost:3000/api/incidencias`
 *     tags: [Incidencias]
 *     responses:
 *       200:
 *         description: Lista obtenida correctamente
 */
app.get('/api/incidencias', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM incidencia ORDER BY id');
        res.json({
            ok: true,
            total: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error al obtener incidencias:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/incidencias:
 *   post:
 *     summary: Registra una nueva incidencia
 *     description: |
 *       Registra una queja, consulta o solicitud de un cliente con estado Abierta.
 *
 *       **URL de prueba:** `POST http://localhost:3000/api/incidencias`
 *     tags: [Incidencias]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IncidenciaInput'
 *     responses:
 *       201:
 *         description: Incidencia registrada correctamente
 *       400:
 *         description: Faltan campos obligatorios
 */
app.post('/api/incidencias', async (req, res) => {
    try {
        const { cliente, asunto, tipo, prioridad } = req.body;

        if (!cliente || !asunto) {
            return res.status(400).json({
                ok: false,
                message: 'Los campos cliente y asunto son obligatorios'
            });
        }

        const fecha = new Date().toISOString().slice(0, 10);
        const [result] = await pool.execute(
            'INSERT INTO incidencia (cliente, asunto, tipo, prioridad, estado, fecha) VALUES (?, ?, ?, ?, ?, ?)',
            [cliente, asunto, tipo || 'Consulta', prioridad || 'Media', 'Abierta', fecha]
        );
        const [rows] = await pool.execute('SELECT * FROM incidencia WHERE id = ?', [result.insertId]);
        res.status(201).json({
            ok: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al crear incidencia:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/incidencias/{id}:
 *   put:
 *     summary: Actualiza el estado de una incidencia
 *     description: |
 *       Cambia el estado de una incidencia (por ejemplo a Resuelta).
 *
 *       **URL de prueba:** `PUT http://localhost:3000/api/incidencias/2`
 *     tags: [Incidencias]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 2
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estado]
 *             properties:
 *               estado:
 *                 type: string
 *                 example: Resuelta
 *     responses:
 *       200:
 *         description: Incidencia actualizada correctamente
 *       400:
 *         description: Falta el campo estado
 *       404:
 *         description: Incidencia no encontrada
 */
app.put('/api/incidencias/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const estado = req.body.estado;

        if (!estado) {
            return res.status(400).json({
                ok: false,
                message: 'El campo estado es obligatorio'
            });
        }

        const estadosValidos = ['Abierta', 'En proceso', 'Resuelta'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({
                ok: false,
                message: 'El estado debe ser Abierta, En proceso o Resuelta'
            });
        }

        const fechaSolucion = estado === 'Resuelta' ? new Date().toISOString().slice(0, 10) : null;
        const [result] = await pool.execute('UPDATE incidencia SET estado = ?, fechaSolucion = ? WHERE id = ?', [estado, fechaSolucion, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: 'Incidencia no encontrada'
            });
        }
        const [rows] = await pool.execute('SELECT * FROM incidencia WHERE id = ?', [id]);
        res.json({
            ok: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar incidencia:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

/**
 * @openapi
 * /api/reportes:
 *   get:
 *     summary: Reportes para la toma de decisiones
 *     description: |
 *       Retorna los clientes mas activos, el resumen de incidencias por estado,
 *       las interacciones por tipo y el alcance de cada promocion
 *       (clientes a los que aplica segun su segmento).
 *
 *       **URL de prueba:** `http://localhost:3000/api/reportes`
 *     tags: [Reportes]
 *     responses:
 *       200:
 *         description: Reportes obtenidos correctamente
 */
app.get('/api/reportes', async (req, res) => {
    try {
        const [topClientes] = await pool.query(
            'SELECT id, nombre, nivel, preferencia, visitas, gastado FROM cliente ORDER BY visitas DESC, gastado DESC LIMIT 5'
        );
        const [incidenciasPorEstado] = await pool.query(
            'SELECT estado, COUNT(*) AS total FROM incidencia GROUP BY estado'
        );
        const [interaccionesPorTipo] = await pool.query(
            'SELECT tipo, COUNT(*) AS total FROM interaccion GROUP BY tipo'
        );
        const [promociones] = await pool.query(
            "SELECT id, nombre, segmento, descuento, vigencia, estado, (SELECT COUNT(*) FROM cliente c WHERE c.nivel = promocion.segmento OR c.preferencia = promocion.segmento OR promocion.segmento = 'Todos') AS alcance FROM promocion ORDER BY alcance DESC"
        );

        res.json({
            ok: true,
            data: {
                topClientes,
                incidenciasPorEstado,
                interaccionesPorTipo,
                promociones
            }
        });
    } catch (error) {
        console.error('Error en reportes:', error.message);
        res.status(500).json({ ok: false, message: 'Error del servidor' });
    }
});

async function iniciarServidor() {
    try {
        const connection = await pool.getConnection();
        console.log('Conexion a base de datos bd_atlantic_EFS');
        connection.release();

        app.listen(PORT, () => {
            console.log(`Servidor en http://localhost:${PORT}`);
            console.log(`Swagger UI en http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.error('Error al conectar', error.message);
    }
}

iniciarServidor();

module.exports = app;
