import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BotoneraComponent } from "./components/botonera/botonera.component";
import { ServerService } from './services/server.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BotoneraComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: true
})
export class AppComponent {
  title = 'ta-te-ti';

  serverService = inject(ServerService);
  
}
