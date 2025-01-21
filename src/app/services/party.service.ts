import { inject, Injectable, signal } from '@angular/core';
import { BackendParty, GameStatus, POSITION_TAB, Tab } from '../interfaces/party';
import { player } from '../interfaces/player';
import { ServerService } from './server.service';
import { CreatePartyArgs } from '../interfaces/CreateParty';
import { joinPartyCreatePartyArgs } from '../interfaces/joinParty';
import { UsuarioService } from './usuario.service';

@Injectable({
  providedIn: 'root'
})
export class PartyService {

  serverService = inject(ServerService);
  userService = inject(UsuarioService);
  

  constructor() {
    this.serverService.partyUpdate$.subscribe((party)=> {
      this.deconstructParty(party);
    })
   }
  player1 = signal<player>({
    name:"",
    lifes: 0
  });
  player2 = signal<player>({
    name: "",
    lifes: 0
  });
  status = signal<GameStatus>("WAITING_PLAYER");
  playerNumber = signal<1|2|undefined>(undefined);
  id = signal<number|undefined>(undefined);
  tab = signal<Tab>(["","","","","","","","",""]);

  deconstructParty(backParty:BackendParty){
    console.log("Deconstructing",backParty)
    this.id.set(backParty.id);
    this.status.set(backParty.status);
    this.player1.set(backParty.players[0]);
    this.player2.set(backParty.players[1]);
    this.tab.set(backParty.tab)
  }

  /** crea una sala de juegos publica o privada */
  createParty(isPrivate:boolean = false){
    const args:CreatePartyArgs = {
      public: !isPrivate,
      playerName: this.userService.name()
    }
    this.serverService.server.emitWithAck("CreateParty", args).then(res =>{
      console.log("Create Party",res);      
      this.deconstructParty(res.party);
      this.playerNumber.set(1)
    })
  }

  /** une al cliente a una sala de juegos */
  joinParty(id: number){
    const args:joinPartyCreatePartyArgs = {
      id,
      playerName: this.userService.name()
    }
      this.serverService.server.emitWithAck("joinParty", args).then(res =>{
        console.log("Party joined",res);
        this.deconstructParty(res.party);
        this.playerNumber.set(2)
      })
  }

  /** envia al server la peticion de un jugador de hacer la jugada
   */
  play(position:POSITION_TAB){
    this.serverService.server.emit("play",{
      partyId: this.id(),
      player: this.playerNumber(),
      position
    })
  }
}
