import { inject, Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { UsuarioService } from './usuario.service';
import { CreatePartyArgs } from '../interfaces/CreateParty';
import { joinPartyCreatePartyArgs } from '../interfaces/joinParty';

@Injectable({
  providedIn: 'root'
})
export class ServerService {

  server = io("localhost:3000",{autoConnect:false});
  userService = inject(UsuarioService)

  constructor() { 
    this.server.on("connect", ()=> {
      console.log("connected");
    });
    this.server.on("party",(args)=> console.log(args))
    this.server.connect();
  }

  createParty(isPrivate:boolean = false){
    const args:CreatePartyArgs = {
      public: !isPrivate,
      playerName: this.userService.name()
    }
    this.server.emitWithAck("CreateParty", args).then(res =>{
      console.log("Create Party",res);
    })
  }

  joinParty(id: number){
    const args:joinPartyCreatePartyArgs = {
      id,
      playerName: this.userService.name()
    }
      this.server.emitWithAck("joinParty", args).then(res =>{
        console.log("Party joined",res);
      })
  }
}
