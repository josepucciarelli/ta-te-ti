import { effect, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  constructor() { 
    const nameLocalStorage = localStorage.getItem("name");
    if(nameLocalStorage) this.name.set(nameLocalStorage);
  }

  name = signal<string>("");

  saveNameInLocalStorage = effect(() => localStorage.setItem("name", this.name()));
}
