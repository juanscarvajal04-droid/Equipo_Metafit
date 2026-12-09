'use strict';

// HU-003 — El sistema limita a 10 intentos de inicio de sesión por IP cada 15 minutos.
// Se mockea el controlador de autenticación para aislar el rate limiter de server.js.

process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRES_IN = '8h';

jest.mock('../config/db', () => ({
  query: jest.fn(),
  getConnection: jest.fn(),
}));

jest.mock('../controllers/authController', () => ({
  login: (req, res) => res.status(401).json({ error: 'Correo o contraseña incorrectos' }),
  recuperarPassword: jest.fn(),
  resetPassword: jest.fn(),
}));

const request = require('supertest');
const app = require('../server');

describe('rate limit de login (HU-003)', () => {
  test('bloquea el intento 11 dentro de la ventana de 15 minutos', async () => {
    for (let intento = 1; intento <= 10; intento += 1) {
      const res = await request(app)
        .post('/login')
        .send({ email: 'prueba@metafit.com', password: 'incorrecta' });

      expect(res.status).toBe(401);
    }

    const bloqueado = await request(app)
      .post('/login')
      .send({ email: 'prueba@metafit.com', password: 'incorrecta' });

    expect(bloqueado.status).toBe(429);
    expect(bloqueado.body.error).toMatch(/Demasiados intentos/);
  });
});
