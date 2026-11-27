import { Component, computed, inject } from '@angular/core';
import { SalaService } from '../../services/sala.service';

@Component({
  selector: 'app-detalle-partida',
  templateUrl: './detalle-partida.component.html',
  styleUrl: './detalle-partida.component.scss'
})
export class DetallePartidaComponent {
  salaService = inject(SalaService);

  vidasP1 = computed(() => new Array(Math.max(0, this.salaService.jugador1().vidas)));
  vidasP2 = computed(() => new Array(Math.max(0, this.salaService.jugador2().vidas)));
  esMiTurno = computed(() =>
    (this.salaService.estado() === "TURNO_P1" && this.salaService.numeroDeJugador() === 1) ||
    (this.salaService.estado() === "TURNO_P2" && this.salaService.numeroDeJugador() === 2));
}
