import { NumeroJugador, SalaBackend } from "./sala";

export interface UnirseASalaCrearSalaArgs {
  id: string,
  nombreJugador: string
}

/** Respuesta del servidor a crearSala / unirseASala */
export interface RespuestaSala {
  exito: boolean,
  mensaje: string,
  sala?: SalaBackend,
  numeroJugador?: NumeroJugador
}
