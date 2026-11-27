import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { SalaService } from '../../services/sala.service';

/** Reacciones rápidas: se envían con un toque, sin escribir */
const REACCIONES = ["👋", "👏", "😂", "😅", "🔥", "¡Buena!", "¡Revancha!", "GG"];

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
  host: { '(document:keydown.escape)': 'salaService.cerrarChat()' }
})
export class ChatComponent {
  salaService = inject(SalaService);

  reacciones = REACCIONES;
  borrador = signal<string>("");
  error = signal<string | undefined>(undefined);
  enviando = signal<boolean>(false);

  lista = viewChild<ElementRef<HTMLElement>>('lista');
  campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  /** Al abrir el chat o llegar mensajes: baja la lista al último mensaje */
  private bajarAlFinal = effect(() => {
    this.salaService.mensajes();
    const lista = this.lista()?.nativeElement;
    if (lista) queueMicrotask(() => lista.scrollTop = lista.scrollHeight);
  });

  /** Al abrir el chat pone el foco en el campo de texto (solo con mouse/teclado, para no abrir el teclado del celular de golpe) */
  private enfocar = effect(() => {
    const campo = this.campo()?.nativeElement;
    if (campo && window.matchMedia('(pointer: fine)').matches) campo.focus();
  });

  alternar() {
    if (this.salaService.chatAbierto()) this.salaService.cerrarChat();
    else this.salaService.abrirChat();
  }

  async enviar(texto: string) {
    if (!texto.trim() || this.enviando()) return;
    this.enviando.set(true);
    const error = await this.salaService.enviarMensaje(texto);
    this.enviando.set(false);
    this.error.set(error);
    if (!error && texto === this.borrador()) this.borrador.set("");
    if (error) setTimeout(() => this.error.set(undefined), 3000);
  }

  enviarFormulario(evento: Event) {
    evento.preventDefault();
    this.enviar(this.borrador());
  }

  /** Mensajes de un solo emoji se muestran más grandes */
  esSoloEmoji(texto: string) {
    return /^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️){1,3}$/u.test(texto);
  }
}
