import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalaService } from '../../services/sala.service';
import { NumeroJugador, PosicionTablero } from '../../interfaces/sala';

@Component({
    selector: 'app-tablero',
    imports: [CommonModule],
    templateUrl: './tablero.component.html',
    styleUrl: './tablero.component.scss'
})
export class TableroComponent {

  salaService = inject(SalaService);

  esMiTurno = computed(() =>
    (this.salaService.estado() === "TURNO_P1" && this.salaService.numeroDeJugador() === 1) ||
    (this.salaService.estado() === "TURNO_P2" && this.salaService.numeroDeJugador() === 2));

  jugar(posicion: number) {
    this.salaService.jugar(posicion as PosicionTablero);
  }

  esGanadora(posicion: number) {
    return !!this.salaService.posicionGanadora()?.includes(posicion as PosicionTablero);
  }

  getMarca(jugador: "" | NumeroJugador) {
    if (!jugador) return "";
    return jugador === 1 ? "X" : "O";
  }
}
