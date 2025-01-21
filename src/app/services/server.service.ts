import { inject, Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { UsuarioService } from './usuario.service';
import { CreatePartyArgs } from '../interfaces/CreateParty';
import { joinPartyCreatePartyArgs } from '../interfaces/joinParty';
import { Subject } from 'rxjs';
import { BackendParty } from '../interfaces/party';

@Injectable({
  providedIn: 'root'
})
export class ServerService {

  server = io("localhost:3000",{autoConnect:false});
  userService = inject(UsuarioService);

  partyUpdate$ = new Subject<BackendParty>();

  constructor() { 
    this.server.on("connect", ()=> {
      console.log("connected");
    });
    this.server.on("party",(args)=> {
      this.partyUpdate$.next(args)
    })
    this.server.connect();
  }

}
