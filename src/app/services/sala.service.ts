import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EstadoJuego, NumeroJugador, PosicionTablero, PosicionGanadora, SalaBackend, Tablero } from '../interfaces/sala';
import { Jugador } from '../interfaces/jugador';
import { CrearSalaArgs } from '../interfaces/crearSala';
import { RespuestaSala, UnirseASalaCrearSalaArgs } from '../interfaces/unirseASala';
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

  constructor() {
    this.serverService.actualizacionDeSala$.subscribe((sala) => {
      // Ignora actualizaciones de una sala de la que ya salimos
      if (sala && sala.id === this.id()) this.desestructurarSala(sala);
    });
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

  /** Envía al server la petición de la siguiente ronda */
  nuevaRonda() {
    this.serverService.server.emit("nuevaRonda");
  }
}
