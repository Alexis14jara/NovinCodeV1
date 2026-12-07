export const SOUND_PROFILES = [
  // === Custom Mechanical Sounds (public/sounds/mis-sonidos/) ===
  {
    id: 'mecanico-1',
    category: 'mechanical',
    name: 'Mecánico 1',
    description: 'Sonido de teclado mecánico personalizado 1.',
    keys: ['./sounds/mis-sonidos/mecanico-1.wav'],
    enter: './sounds/mis-sonidos/mecanico-1.wav',
    space: './sounds/mis-sonidos/mecanico-1.wav'
  },
  {
    id: 'mecanico-2',
    category: 'mechanical',
    name: 'Mecánico 2',
    description: 'Sonido de teclado mecánico personalizado 2.',
    keys: ['./sounds/mis-sonidos/mecanico-2.wav'],
    enter: './sounds/mis-sonidos/mecanico-2.wav',
    space: './sounds/mis-sonidos/mecanico-2.wav'
  },
  {
    id: 'mecanico-3',
    category: 'mechanical',
    name: 'Mecánico 3',
    description: 'Sonido de teclado mecánico personalizado 3.',
    keys: ['./sounds/mis-sonidos/mecanico-3.wav'],
    enter: './sounds/mis-sonidos/mecanico-3.wav',
    space: './sounds/mis-sonidos/mecanico-3.wav'
  },

  // === Other Keyboards & Modes ===
  {
    id: 'silent',
    category: 'other',
    name: 'Teclado Silencioso',
    description: 'Pulsaciones amortiguadas y sutiles de baja presencia.',
    keys: [
      './sounds/silent/key-1.wav',
      './sounds/silent/key-2.wav'
    ],
    enter: './sounds/silent/enter.wav',
    space: './sounds/silent/space.wav'
  },
  {
    id: 'laptop',
    category: 'other',
    name: 'Teclado de Portátil',
    description: 'Perfil bajo y seco estilo MacBook / ultrabook.',
    keys: [
      './sounds/laptop/key-1.wav',
      './sounds/laptop/key-2.wav',
      './sounds/laptop/key-3.wav'
    ],
    enter: './sounds/laptop/enter.wav',
    space: './sounds/laptop/space.wav'
  },
  {
    id: 'retro',
    category: 'other',
    name: 'Teclado Retro',
    description: 'Estilo clásico Model M / máquina de escribir.',
    keys: [
      './sounds/retro/key-1.wav',
      './sounds/retro/key-2.wav',
      './sounds/retro/key-3.wav'
    ],
    enter: './sounds/retro/enter.wav',
    space: './sounds/retro/space.wav'
  },
  {
    id: 'futuristic',
    category: 'other',
    name: 'Teclado Futurista',
    description: 'Impulsos electrónicos suaves con estética sci-fi.',
    keys: [
      './sounds/futuristic/key-1.wav',
      './sounds/futuristic/key-2.wav',
      './sounds/futuristic/key-3.wav'
    ],
    enter: './sounds/futuristic/enter.wav',
    space: './sounds/futuristic/space.wav'
  },
  {
    id: 'none',
    category: 'other',
    name: 'Sin sonido',
    description: 'Vídeo completamente silencioso.',
    keys: [],
    enter: null,
    space: null
  }
];

export const EFFECT_SOUNDS = {
  backspace: './sounds/effects/backspace.wav',
  finish: './sounds/effects/finish.wav'
};

export function getSoundProfile(profileId) {
  return SOUND_PROFILES.find((p) => p.id === profileId) || SOUND_PROFILES[0];
}
