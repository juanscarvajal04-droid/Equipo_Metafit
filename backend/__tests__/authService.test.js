'use strict';

process.env.JWT_SECRET = 'test-secret';

const jwt = require('jsonwebtoken');
const AuthService = require('../services/authService');

describe('authService', () => {

  test('emite un JWT con vigencia de 8 horas (HU-003)', () => {
    const token = AuthService.signJWT({ sub: 7, role: 'Afiliado' });
    const payload = jwt.decode(token);

    expect(payload.sub).toBe(7);
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60);
  });

  test('firma y verifica tokens de reseteo', () => {
    const token = AuthService.signResetToken(7);
    const payload = AuthService.verifyResetToken(token);

    expect(payload.sub).toBe(7);
    expect(payload.tipo).toBe('password_reset');
  });

  test('hashPassword rechaza contraseñas vacías o mayores a 72 bytes', async () => {
    await expect(AuthService.hashPassword('')).rejects.toThrow('72 bytes');
    await expect(AuthService.hashPassword('a'.repeat(73))).rejects.toThrow('72 bytes');
  });

  test('comparePassword rechaza entradas inválidas y compara hashes válidos', async () => {
    await expect(AuthService.comparePassword('', 'hash')).resolves.toBe(false);
    await expect(AuthService.comparePassword('a'.repeat(73), 'hash')).resolves.toBe(false);

    const hash = await AuthService.hashPassword('Clave123');
    await expect(AuthService.comparePassword('Clave123', hash)).resolves.toBe(true);
  });
});
