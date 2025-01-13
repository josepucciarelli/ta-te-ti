import { Component, inject, input, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ServerService } from '../../services/server.service';
import { CreatePartyArgs } from '../../interfaces/CreateParty';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-jugar',
  imports: [RouterModule],
  templateUrl: './jugar.component.html',
  styleUrl: './jugar.component.scss',
  standalone: true
})
export class JugarComponent implements OnInit {
  serverService = inject(ServerService);
  userService = inject(UsuarioService);
  isPrivate = input();
  id = input<string>();

  ngOnInit(): void {
    if(!this.isPrivate() && !this.id()){
      this.serverService.createParty();
    } else if(this.id()) {
      console.log("xdxdxdxd",this.id())
      this.serverService.joinParty(parseInt(this.id()!));
    } else {
      this.serverService.createParty(true);
    }
  }
}
