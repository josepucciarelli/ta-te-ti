import { Component, inject } from '@angular/core';
import { UsuarioService } from '../../services/usuario.service';
import { FormsModule } from '@angular/forms'
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-change-name',
  standalone: true,
  imports: [FormsModule, RouterModule],
  templateUrl: './change-name.component.html',
  styleUrl: './change-name.component.scss'
})
export class ChangeNameComponent {

  usuarioService = inject(UsuarioService);
  router = inject(Router);

  changeNameAndBack(newName: string){
    this.usuarioService.name.set(newName);
    this.router.navigate(["/"]);
  }
}
