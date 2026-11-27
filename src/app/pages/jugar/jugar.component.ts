import { Component, computed, effect, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Location } from '@angular/common';
import { TableroComponent } from '../../components/tablero/tablero.component';
import { DetallePartidaComponent } from '../../components/detalle-partida/detalle-partida.component';
import { ModalFullscreenComponent } from "../../components/modal-fullscreen/modal-fullscreen.component";
import { ChatComponent } from '../../components/chat/chat.component';
import { SalaService } from '../../services/sala.service';
import { EstadoJuego } from '../../interfaces/sala';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-jugar',
    imports: [RouterModule, TableroComponent, DetallePartidaComponent, ModalFullscreenComponent, ChatComponent],
    templateUrl: './jugar.component.html',
    styleUrl: './jugar.component.scss'
})
export class JugarComponent implements OnInit, OnDestroy {

  salaService = inject(SalaService);
  location = inject(Location);
  esPrivada = input<boolean>();
  id = input<string>();

  estadosConModal: EstadoJuego[] = ["ABANDONADO", "EMPATE", "ESPERANDO_COMPAÑERO", "VICTORIA_FINAL_P1", "VICTORIA_FINAL_P2", "VICTORIA_P1", "VICTORIA_P2"];
  showModal = computed(() => this.estadosConModal.includes(this.salaService.estado()));

  /** Copia del estado con un pequeño retraso, para que el contenido del modal no cambie mientras se anima */
  estadoAnterior = signal<EstadoJuego>("ESPERANDO_COMPAÑERO");
  private timeoutEstado?: ReturnType<typeof setTimeout>;
  cambiarEstadoAnterior = effect(() => {
    const estado = this.salaService.estado();
    clearTimeout(this.timeoutEstado);
    this.timeoutEstado = setTimeout(() => this.estadoAnterior.set(estado), 300);
  });

  copiedLink = signal<boolean>(false);

  ngOnInit(): void {
    this.location.replaceState("jugar");
    if (this.id()) {
      this.salaService.unirseASala(this.id()!);
    } else {
      this.salaService.crearSala(!!this.esPrivada());
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timeoutEstado);
    this.salaService.salirDeSala();
  }

  nuevaRonda() {
    this.salaService.nuevaRonda();
  }

  copyLink() {
    navigator.clipboard.writeText(environment.CLIENT_URL + "/jugar/" + this.salaService.id());
    this.copiedLink.set(true);
    setTimeout(() => this.copiedLink.set(false), 2000);
  }
}
