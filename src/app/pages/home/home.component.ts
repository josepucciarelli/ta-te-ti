import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { ServerService } from '../../services/server.service';
import { SalaService } from '../../services/sala.service';

@Component({
    selector: 'app-home',
    imports: [RouterModule],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent {
  usuarioService = inject(UsuarioService);
  serverService = inject(ServerService);
  salaService = inject(SalaService);
  router = inject(Router);
  buscando = signal<boolean>(false);

  /** Pregunta al servidor si hay una sala pública disponible; si no hay, crea una */
  async buscarSalaPublica() {
    this.salaService.error.set(undefined);
    this.buscando.set(true);
    try {
      const id: string | null = await this.serverService.server.timeout(60000).emitWithAck("encontrarSala");
      await this.router.navigate(id ? ["/jugar", id] : ["/jugar"]);
    } catch {
      this.salaService.error.set("No se pudo conectar con el servidor. Probá de nuevo en unos segundos.");
    } finally {
      this.buscando.set(false);
    }
  }
}
