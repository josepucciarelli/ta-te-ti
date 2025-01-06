import { Component, inject } from '@angular/core';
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
export class JugarComponent {
  serverService = inject(ServerService);
  userService = inject(UsuarioService);


  constructor(){
    const args:CreatePartyArgs = {
      public: true,
      playerName: this.userService.name()
    }
    this.serverService.server.emitWithAck("CreateParty", args).then(res =>{
      console.log("Create Party",res);
    })
  }
}
