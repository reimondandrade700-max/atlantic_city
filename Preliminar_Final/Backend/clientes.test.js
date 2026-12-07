const request = require('supertest');

const mockQuery = jest.fn();
const mockExecute = jest.fn();

jest.mock('mysql2/promise',()=>({
    createPool : jest.fn(()=>({
        query: mockQuery,
        execute: mockExecute,
        getConnection: jest.fn(),
    }))
}))

const app = require('./server');
describe('Endpoints de /api/clientes',()=>{
    beforeEach(()=>{
        jest.clearAllMocks();
    });
    describe('GET /api/clientes',()=>{
        test('Retorna lista de clientes',async()=>{
           const filasMock = [
                { id: 1, nombre: 'Carlos Ramirez', dni: '45678901', email: 'cramirez@gmail.com', telefono: '987654321', direccion: 'Av. Arequipa 1234, Lima', preferencia: 'Gaming', nivel: 'Oro', visitas: 24, gastado: '8500.00', ultimaVisita: '2026-11-18', registro: '2024-03-12' },
                { id: 2, nombre: 'Maria Flores', dni: '40231876', email: 'mflores@hotmail.com', telefono: '912345678', direccion: 'Jr. Union 456, Cercado de Lima', preferencia: 'Espectaculos', nivel: 'Plata', visitas: 12, gastado: '4200.00', ultimaVisita: '2026-11-10', registro: '2024-06-20' },
            ];
            mockQuery.mockResolvedValueOnce([filasMock]);
            const res= await request(app).get('/api/clientes');

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                ok: true,
                total: 2,
                data: filasMock,
            });
            expect(mockQuery).toHaveBeenCalledWith('SELECT * FROM cliente ORDER BY nombre')
        })
    })
    describe('GET /api/clientes/:id',()=>{
        test('Retorna 404 cuando el cliente no existe',async()=>{
            mockExecute.mockResolvedValueOnce([[]]);
            const res= await request(app).get('/api/clientes/999');

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                ok: false,
                message: 'Cliente no encontrado',
            });
        })
    })
    describe('POST /api/clientes',()=>{
        test('Sin nombre, dni o email retorna 400',async()=>{
            const res= await request(app)
                .post('/api/clientes')
                .send({ dni: '46781290', email: 'dsalas@correo.com' });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'Los campos nombre, dni y email son obligatorios',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })

        test('Con DNI invalido retorna 400',async()=>{
            const res= await request(app)
                .post('/api/clientes')
                .send({ nombre: 'Diego Salas', dni: '123', email: 'dsalas@correo.com' });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'El DNI debe tener 8 digitos numericos',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })

        test('Con email duplicado retorna 409',async()=>{
            mockExecute.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ id: 5 }]]);
            const res= await request(app)
                .post('/api/clientes')
                .send({ nombre: 'Diego Salas', dni: '46781290', email: 'psanchez@yahoo.com' });

            expect(res.status).toBe(409);
            expect(res.body).toEqual({
                ok: false,
                message: 'El email ya esta registrado',
            });
        })
    })
    describe('PUT /api/clientes/:id',()=>{
        test('Retorna 404 cuando el cliente no existe',async()=>{
            mockExecute.mockResolvedValueOnce([[]]).mockResolvedValueOnce([{ affectedRows: 0 }]);
            const res= await request(app)
                .put('/api/clientes/999')
                .send({ nombre: 'Diego Salas', email: 'dsalas@correo.com' });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                ok: false,
                message: 'Cliente no encontrado',
            });
        })
    })
    describe('GET /api/reportes',()=>{
        test('Retorna top de clientes, incidencias, interacciones y alcance de promociones',async()=>{
            mockQuery
                .mockResolvedValueOnce([[{ id: 5, nombre: 'Pedro Sanchez', nivel: 'Oro', preferencia: 'Espectaculos', visitas: 30, gastado: '11200.00' }]])
                .mockResolvedValueOnce([[{ estado: 'Abierta', total: 2 }, { estado: 'Resuelta', total: 2 }]])
                .mockResolvedValueOnce([[{ tipo: 'Llamada', total: 3 }, { tipo: 'Email', total: 2 }]])
                .mockResolvedValueOnce([[{ id: 1, nombre: 'Noche de Blackjack 2x1', segmento: 'Gaming', alcance: 3 }]]);

            const res= await request(app).get('/api/reportes');

            expect(res.status).toBe(200);
            expect(res.body.ok).toBe(true);
            expect(res.body.data.topClientes).toHaveLength(1);
            expect(res.body.data.incidenciasPorEstado).toHaveLength(2);
            expect(res.body.data.interaccionesPorTipo).toHaveLength(2);
            expect(res.body.data.promociones[0].alcance).toBe(3);
        })
    })
    describe('Validaciones',()=>{
        test('POST /api/promociones sin campos obligatorios retorna 400',async()=>{
            const res= await request(app)
                .post('/api/promociones')
                .send({ descuento: '10%', vigencia: '2026-12-01' });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'Los campos nombre, descuento y vigencia son obligatorios',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })

        test('POST /api/incidencias sin asunto retorna 400',async()=>{
            const res= await request(app)
                .post('/api/incidencias')
                .send({ cliente: 'Ana Quispe' });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'Los campos cliente y asunto son obligatorios',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })

        test('PUT /api/incidencias sin estado retorna 400',async()=>{
            const res= await request(app)
                .put('/api/incidencias/2')
                .send({});

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'El campo estado es obligatorio',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })

        test('PUT /api/incidencias con estado invalido retorna 400',async()=>{
            const res= await request(app)
                .put('/api/incidencias/2')
                .send({ estado: 'Cancelada' });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                ok: false,
                message: 'El estado debe ser Abierta, En proceso o Resuelta',
            });
            expect(mockExecute).not.toHaveBeenCalled();
        })
    })
})
