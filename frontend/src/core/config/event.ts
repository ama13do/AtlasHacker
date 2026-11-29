// Próximo paso de la campaña: se anuncia al terminar de subir un testimonio.
// Del 15 al 21 de marzo de 2027 se lleva a juicio a la CFE
export const TRIAL_ANNOUNCEMENT = {
  badge: 'Próximamente',
  month: 'Mar',
  days: '15–21',
  year: '2027',
  headline: 'Del 15 al 21 de marzo de 2027 los llevamos a juicio',
  // Se deja de anunciar al terminar el 21 de marzo (medianoche en CDMX, UTC−6 sin horario de verano)
  endsAt: '2027-03-22T06:00:00Z',
} as const

export const trialIsUpcoming = () => Date.now() < Date.parse(TRIAL_ANNOUNCEMENT.endsAt)
