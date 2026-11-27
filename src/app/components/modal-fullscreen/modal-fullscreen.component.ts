import { Component, input } from '@angular/core';

/** Modal que cubre la pantalla de la consola. Las animaciones de entrada/salida son CSS (animate.enter / animate.leave). */
@Component({
  selector: 'app-modal-fullscreen',
  templateUrl: './modal-fullscreen.component.html',
  styleUrl: './modal-fullscreen.component.scss'
})
export class ModalFullscreenComponent {
  show = input.required<boolean>();
}
