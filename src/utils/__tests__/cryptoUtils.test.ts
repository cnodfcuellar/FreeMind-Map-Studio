import { describe, it, expect, beforeAll } from 'vitest';
import { webcrypto } from 'node:crypto';
import {
  encryptJsonPayload,
  decryptJsonPayload,
  extractBranchSecret,
  restoreBranchSecret,
} from '../cryptoUtils';
import type { MindMap } from '../../types/mindmap';

beforeAll(() => {
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    Object.defineProperty(globalThis, 'crypto', {
      value: webcrypto,
      configurable: true,
    });
  }
});

const createTestMap = (): MindMap => ({
  id: 'map-crypto',
  title: 'Test Crypto',
  rootId: 'root',
  layout: 'standard',
  themeId: 'default',
  connectors: [],
  createdAt: 1000,
  updatedAt: 1000,
  nodes: {
    root: { id: 'root', text: 'Raíz', parentId: null, children: ['sec'] },
    sec: {
      id: 'sec',
      text: 'Rama Secreta',
      body: 'Datos sensibles',
      note: 'Nota privada',
      parentId: 'root',
      children: ['leaf'],
      attributes: [{ id: 'a1', key: 'Clave', value: '1234', type: 'text' }],
    },
    leaf: { id: 'leaf', text: 'Detalle oculto', parentId: 'sec', children: [] },
  },
});

describe('cryptoUtils (v3.5 #15)', () => {
  it('cifra y descifra un payload JSON con AES-GCM 256-bit', async () => {
    const original = { msg: 'hola secreto', nums: [1, 2, 3] };
    const encrypted = await encryptJsonPayload(original, 'miClave2026', 1000);

    expect(encrypted.alg).toBe('AES-GCM');
    expect(encrypted.salt).toBeTruthy();
    expect(encrypted.iv).toBeTruthy();
    expect(encrypted.ciphertext).toBeTruthy();

    const decrypted = await decryptJsonPayload<typeof original>(encrypted, 'miClave2026');
    expect(decrypted).toEqual(original);
  });

  it('rechaza contraseña incorrecta sin filtrar datos', async () => {
    const encrypted = await encryptJsonPayload({ secret: true }, 'claveCorrecta', 1000);
    await expect(decryptJsonPayload(encrypted, 'claveErronea')).rejects.toThrow(/Contraseña incorrecta/i);
  });

  it('extrae y restaura un subárbol completo preservando cuerpo, nota, atributos e hijos', () => {
    const map = createTestMap();
    const { secret, lockedMap, descendantIds } = extractBranchSecret(map, 'sec');

    expect(descendantIds).toEqual(['leaf']);
    expect(lockedMap.nodes.leaf).toBeUndefined();
    expect(lockedMap.nodes.sec.body).toBeUndefined();
    expect(lockedMap.nodes.sec.note).toBeUndefined();
    expect(lockedMap.nodes.sec.children).toEqual([]);

    const restored = restoreBranchSecret(lockedMap, 'sec', secret);
    expect(restored.nodes.leaf.text).toBe('Detalle oculto');
    expect(restored.nodes.sec.body).toBe('Datos sensibles');
    expect(restored.nodes.sec.note).toBe('Nota privada');
    expect(restored.nodes.sec.attributes?.[0].value).toBe('1234');
    expect(restored.nodes.sec.children).toEqual(['leaf']);
  });
});
