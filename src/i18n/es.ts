import type { en } from './en'

// Spanish strings for Staff Sign-In. Same keys as en.ts.
export const es: Record<keyof typeof en, string> = {
  signInTitle: 'Inicio de sesi\u00f3n del personal',
  unlockTitle: 'Pantalla bloqueada',
  unlockHelp: 'La pantalla se bloque\u00f3 tras 5 minutos sin actividad. Escriba su contrase\u00f1a para continuar.',
  email: 'Correo electr\u00f3nico',
  password: 'Contrase\u00f1a',
  signIn: 'Iniciar sesi\u00f3n',
  unlock: 'Desbloquear',
  signingIn: 'Iniciando sesi\u00f3n...',
  signOut: 'Cerrar sesi\u00f3n',
  language: 'English',
  errorInvalid: 'No se pudo iniciar sesi\u00f3n. Revise sus datos e intente de nuevo.',
  errorNotStaff: 'Esta cuenta no est\u00e1 configurada para la recepci\u00f3n.',
  errorNetwork: 'No se puede conectar con el servidor. Revise la conexi\u00f3n a internet.',
  errorLockedOut: 'Demasiados intentos. Espere {s} segundos e intente de nuevo.',
  loading: 'Cargando...',
  adminTitle: 'Configuraci\u00f3n de administraci\u00f3n',
  adminOnly: 'Solo los administradores pueden usar esta pantalla.',
  adminOrgsTitle: 'Organizaciones asociadas de Naloxona',
  adminNoOrgs: 'A\u00fan no hay organizaciones asociadas.',
  adminActive: 'Activa',
  adminInactive: 'Inactiva',
  adminDeactivate: 'Desactivar',
  adminReactivate: 'Reactivar',
  adminSaveError: 'No se pudo guardar el cambio. Intente de nuevo.',
}
