import { Injectable } from '@angular/core';
import { io } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class ServerService {

  server = io("localhost:3000",{autoConnect:false});

  constructor() { 
    this.server.on("connect", ()=> {
      console.log("connected");
    });
    this.server.onAny(event => console.log("onAny", event));
    this.server.connect();
    this.server.emit("mensaje custom");
  }
}
