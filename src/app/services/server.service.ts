import { Injectable, signal } from '@angular/core';
import { io } from 'socket.io-client';
import { Subject } from 'rxjs';
import { SalaBackend } from '../interfaces/sala';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServerService {

  server = io(environment.SERVER_URL, { autoConnect: false });

  /** true cuando el socket está conectado al backend */
  conectado = signal<boolean>(false);

  actualizacionDeSala$ = new Subject<SalaBackend>();

  constructor() {
    this.server.on("connect", () => this.conectado.set(true));
    this.server.on("disconnect", () => this.conectado.set(false));
    this.server.on("sala", (sala: SalaBackend) => this.actualizacionDeSala$.next(sala));
    this.server.connect();
  }
}
