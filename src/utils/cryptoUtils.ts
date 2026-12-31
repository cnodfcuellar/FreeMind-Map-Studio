import type { EncryptedBranchPayload, MindMap, MindNode } from '../types/mindmap';

export const PBKDF2_ITERATIONS = 100_000;

export interface EncryptedBranchSecret {
  body?: string;
  note?: string;
  link?: string;
  attributes?: MindNode['attributes'];
  childrenIds: string[];
  descendants: Record<string, MindNode>;
}

const getSubtle = (): SubtleCrypto => {
  const c = globalThis.crypto;
  if (!c || !c.subtle) {
    throw new Error('Web Crypto API no está disponible en este entorno.');
  }
  return c.subtle;
};

const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const base64ToBytes = (b64: string): Uint8Array => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const deriveAesKey = async (
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> => {
  const subtle = getSubtle();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
};

export const encryptJsonPayload = async (
  data: unknown,
  password: string,
  iterations = PBKDF2_ITERATIONS
): Promise<EncryptedBranchPayload> => {
  if (!password) {
    throw new Error('La contraseña no puede estar vacía.');
  }
  const subtle = getSubtle();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt, iterations);
  const encoder = new TextEncoder();
  const plaintext = encoder.encode(JSON.stringify(data));
  const cipherBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintext
  );

  return {
    alg: 'AES-GCM',
    iterations,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
};

export const decryptJsonPayload = async <T>(
  payload: EncryptedBranchPayload,
  password: string
): Promise<T> => {
  if (!password) {
    throw new Error('Introduce la contraseña para desbloquear.');
  }
  const subtle = getSubtle();
  const salt = base64ToBytes(payload.salt);
  const iv = base64ToBytes(payload.iv);
  const ciphertext = base64ToBytes(payload.ciphertext);
  const key = await deriveAesKey(password, salt, payload.iterations || PBKDF2_ITERATIONS);

  try {
    const plainBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource
    );
    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(plainBuffer)) as T;
  } catch {
    throw new Error('Contraseña incorrecta o datos cifrados dañados.');
  }
};

export const extractBranchSecret = (
  mindMap: MindMap,
  nodeId: string
): { secret: EncryptedBranchSecret; lockedMap: Omit<MindMap, 'nodes'> & { nodes: Record<string, MindNode> }; descendantIds: string[] } => {
  const target = mindMap.nodes[nodeId];
  if (!target) {
    throw new Error('El nodo seleccionado no existe.');
  }

  const descendants: Record<string, MindNode> = {};
  const descendantIds: string[] = [];
  const visited = new Set<string>([nodeId]);

  const walk = (id: string) => {
    const n = mindMap.nodes[id];
    if (!n) return;
    for (const cid of n.children || []) {
      if (visited.has(cid) || !mindMap.nodes[cid]) continue;
      visited.add(cid);
      descendantIds.push(cid);
      descendants[cid] = mindMap.nodes[cid];
      walk(cid);
    }
  };
  walk(nodeId);

  const secret: EncryptedBranchSecret = {
    body: target.body,
    note: target.note,
    link: target.link,
    attributes: target.attributes,
    childrenIds: [...(target.children || [])],
    descendants,
  };

  const nextNodes: Record<string, MindNode> = {};
  for (const [id, n] of Object.entries(mindMap.nodes)) {
    if (descendants[id]) continue;
    if (id === nodeId) {
      nextNodes[id] = {
        ...n,
        body: undefined,
        note: undefined,
        link: undefined,
        attributes: undefined,
        children: [],
        folded: false,
        updatedAt: Date.now(),
      };
    } else {
      nextNodes[id] = n;
    }
  }

  return {
    secret,
    descendantIds,
    lockedMap: {
      ...mindMap,
      nodes: nextNodes,
      updatedAt: Date.now(),
    },
  };
};

export const restoreBranchSecret = (
  mindMap: MindMap,
  nodeId: string,
  secret: EncryptedBranchSecret
): MindMap => {
  const target = mindMap.nodes[nodeId];
  if (!target) return mindMap;

  const nextNodes: Record<string, MindNode> = {
    ...mindMap.nodes,
    ...secret.descendants,
    [nodeId]: {
      ...target,
      body: secret.body,
      note: secret.note,
      link: secret.link,
      attributes: secret.attributes,
      children: [...(secret.childrenIds || [])],
      encryptedBranch: undefined,
      updatedAt: Date.now(),
    },
  };

  return {
    ...mindMap,
    nodes: nextNodes,
    updatedAt: Date.now(),
  };
};
