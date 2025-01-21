import { Component, inject, input, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ServerService } from '../../services/server.service';
import { UsuarioService } from '../../services/usuario.service';
import { TabsComponent } from '../../components/tabs/tabs.component';
import { PartyDetailsComponent } from '../../components/party-details/party-details.component';
import { PartyService } from '../../services/party.service';

@Component({
  selector: 'app-jugar',
  imports: [RouterModule, TabsComponent, PartyDetailsComponent],
  templateUrl: './jugar.component.html',
  styleUrl: './jugar.component.scss',
  standalone: true
})
export class JugarComponent implements OnInit {
  serverService = inject(ServerService);
  userService = inject(UsuarioService);
  partyService = inject(PartyService)
  isPrivate = input();
  id = input<string>();

  ngOnInit(): void {
    if(!this.isPrivate() && !this.id()){
      this.partyService.createParty();
    } else if(this.id()) {
      console.log("trying to join party",this.id())
      this.partyService.joinParty(parseInt(this.id()!));
    } else {
      this.partyService.createParty(true);
    }
  }
}
