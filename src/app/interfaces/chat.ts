import { NumeroJugador } from "./sala";

export interface MensajeChat {
  id: number,
  /** Jugador que lo envió (1 o 2), o "sistema" para avisos como "X se unió" */
  autor: NumeroJugador | "sistema",
  nombre: string,
  texto: string,
  fecha: number
}

export interface RespuestaMensaje {
  ok: boolean,
  motivo?: string
}
