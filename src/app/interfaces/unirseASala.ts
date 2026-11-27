import { NumeroJugador, SalaBackend } from "./sala";
import { MensajeChat } from "./chat";

export interface UnirseASalaCrearSalaArgs {
  id: string,
  nombreJugador: string
}

/** Respuesta del servidor a crearSala / unirseASala */
export interface RespuestaSala {
  exito: boolean,
  mensaje: string,
  sala?: SalaBackend,
  numeroJugador?: NumeroJugador,
  /** Historial del chat al entrar */
  mensajes?: MensajeChat[]
}
