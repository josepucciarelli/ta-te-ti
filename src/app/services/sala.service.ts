import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EstadoJuego, NumeroJugador, PosicionTablero, PosicionGanadora, SalaBackend, Tablero } from '../interfaces/sala';
import { Jugador } from '../interfaces/jugador';
import { CrearSalaArgs } from '../interfaces/crearSala';
import { RespuestaSala, UnirseASalaCrearSalaArgs } from '../interfaces/unirseASala';
import { MensajeChat, RespuestaMensaje } from '../interfaces/chat';
import { ServerService } from './server.service';
import { UsuarioService } from './usuario.service';

/** Tiempo máximo de espera de una respuesta del servidor (Render puede tardar en despertar) */
const TIMEOUT_MS = 60000;

@Injectable({
  providedIn: 'root'
})
export class SalaService {

  serverService = inject(ServerService);
  usuarioService = inject(UsuarioService);
  router = inject(Router);

  jugador1 = signal<Jugador>({ nombre: "", vidas: 0 });
  jugador2 = signal<Jugador>({ nombre: "", vidas: 0 });
  estado = signal<EstadoJuego>("ESPERANDO_COMPAÑERO");
  numeroDeJugador = signal<NumeroJugador | undefined>(undefined);
  id = signal<string | undefined>(undefined);
  tablero = signal<Tablero>(["", "", "", "", "", "", "", "", ""]);
  publica = signal<boolean | undefined>(undefined);
  posicionGanadora = signal<PosicionGanadora | undefined>(undefined);
  /** Último error para mostrar en el home (sala llena, inexistente, sin conexión...) */
  error = signal<string | undefined>(undefined);

  // --- Chat ---
  mensajes = signal<MensajeChat[]>([]);
  chatAbierto = signal<boolean>(false);
  noLeidos = signal<number>(0);
  /** Último mensaje del rival, para mostrarlo unos segundos si el chat está cerrado */
  avisoChat = signal<MensajeChat | undefined>(undefined);
  private timeoutAviso?: ReturnType<typeof setTimeout>;

  constructor() {
    this.serverService.actualizacionDeSala$.subscribe((sala) => {
      // Ignora actualizaciones de una sala de la que ya salimos
      if (sala && sala.id === this.id()) this.desestructurarSala(sala);
    });
    this.serverService.mensajeChat$.subscribe((mensaje) => this.recibirMensaje(mensaje));
  }

  desestructurarSala(salaBack: SalaBackend) {
    this.id.set(salaBack.id);
    this.estado.set(salaBack.estado);
    this.jugador1.set(salaBack.jugadores[0]);
    this.jugador2.set(salaBack.jugadores[1]);
    this.tablero.set(salaBack.tablero);
    this.publica.set(salaBack.publica);
    this.posicionGanadora.set(salaBack.posicionGanadora);
  }

  /** Vuelve el estado local a cero (al entrar o salir de una sala) */
  reiniciar() {
    this.id.set(undefined);
    this.numeroDeJugador.set(undefined);
    this.estado.set("ESPERANDO_COMPAÑERO");
    this.jugador1.set({ nombre: "", vidas: 0 });
    this.jugador2.set({ nombre: "", vidas: 0 });
    this.tablero.set(["", "", "", "", "", "", "", "", ""]);
    this.publica.set(undefined);
    this.posicionGanadora.set(undefined);
    this.mensajes.set([]);
    this.chatAbierto.set(false);
    this.noLeidos.set(0);
    this.avisoChat.set(undefined);
    clearTimeout(this.timeoutAviso);
  }

  /** Crea una sala pública o privada */
  crearSala(esPrivada: boolean = false) {
    const args: CrearSalaArgs = {
      publica: !esPrivada,
      nombreJugador: this.usuarioService.nombre()
    };
    return this.entrarASala("crearSala", args);
  }

  /** Se une a una sala existente por su código */
  unirseASala(id: string) {
    const args: UnirseASalaCrearSalaArgs = {
      id,
      nombreJugador: this.usuarioService.nombre()
    };
    return this.entrarASala("unirseASala", args);
  }

  private async entrarASala(evento: "crearSala" | "unirseASala", args: CrearSalaArgs | UnirseASalaCrearSalaArgs) {
    this.reiniciar();
    this.error.set(undefined);
    try {
      const res: RespuestaSala = await this.serverService.server.timeout(TIMEOUT_MS).emitWithAck(evento, args);
      if (!res?.exito || !res.sala || !res.numeroJugador) return this.fallar(res?.mensaje);
      this.numeroDeJugador.set(res.numeroJugador);
      this.mensajes.set(res.mensajes ?? []);
      this.desestructurarSala(res.sala);
    } catch {
      this.fallar("No se pudo conectar con el servidor. Probá de nuevo en unos segundos.");
    }
  }

  private fallar(mensaje?: string) {
    this.error.set(mensaje || "No se pudo entrar a la sala");
    this.reiniciar();
    this.router.navigate(["/"]);
  }

  /** Avisa al servidor que dejamos la sala (al salir de la pantalla de juego) */
  salirDeSala() {
    if (this.id()) this.serverService.server.emit("salirDeSala");
    this.reiniciar();
  }

  /** Envía al server la jugada. El servidor sabe qué jugador somos por el socket. */
  jugar(posicion: PosicionTablero) {
    this.serverService.server.emit("jugar", { posicion });
  }

  // --- Chat ---

  private recibirMensaje(mensaje: MensajeChat) {
    if (!this.id()) return;
    this.mensajes.update(lista => [...lista, mensaje].slice(-50));
    const esDelRival = mensaje.autor !== "sistema" && mensaje.autor !== this.numeroDeJugador();
    if (esDelRival && !this.chatAbierto()) {
      this.noLeidos.update(n => n + 1);
      this.avisoChat.set(mensaje);
      clearTimeout(this.timeoutAviso);
      this.timeoutAviso = setTimeout(() => this.avisoChat.set(undefined), 3500);
    }
  }

  /** Envía un mensaje al chat de la sala. Devuelve el motivo si el servidor lo rechazó. */
  async enviarMensaje(texto: string): Promise<string | undefined> {
    try {
      const res: RespuestaMensaje = await this.serverService.server.timeout(5000).emitWithAck("mensaje", texto);
      return res?.ok ? undefined : (res?.motivo || "No se pudo enviar");
    } catch {
      return "Sin conexión con el servidor";
    }
  }

  abrirChat() {
    this.chatAbierto.set(true);
    this.noLeidos.set(0);
    this.avisoChat.set(undefined);
  }

  cerrarChat() {
    this.chatAbierto.set(false);
  }

  /** Envía al server la petición de la siguiente ronda */
  nuevaRonda() {
    this.serverService.server.emit("nuevaRonda");
  }
}
