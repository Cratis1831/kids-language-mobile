/** Storybook treasure-map palette — shared design tokens. */
export const colors = {
  cream: '#fff7ec',
  creamDeep: '#ffeccf',
  grape: '#6c4ab6',
  grapeDeep: '#4f2f96',
  berry: '#ff5d8f',
  lagoon: '#2ec4b6',
  sunshine: '#ffc93c',
  ink: '#2b2140',
  mist: '#b7add6',
  white: '#ffffff',
} as const;

export const fonts = {
  display: 'Fredoka_700Bold',
  displayMedium: 'Fredoka_500Medium',
  displaySemi: 'Fredoka_600SemiBold',
  displayRegular: 'Fredoka_400Regular',
  body: 'Nunito_700Bold',
  bodySemi: 'Nunito_600SemiBold',
  bodyRegular: 'Nunito_400Regular',
  bodyExtra: 'Nunito_800ExtraBold',
} as const;

export const radii = {
  blob: 28,
  button: 16,
  pill: 999,
} as const;

export const shadows = {
  pop: {
    shadowColor: '#2b2140',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  nub: {
    shadowColor: '#2b2140',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
    elevation: 4,
  },
} as const;
