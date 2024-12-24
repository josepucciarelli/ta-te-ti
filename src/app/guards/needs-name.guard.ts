import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';

export const needsNameGuard: CanActivateFn = (route, state) => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);
  if(usuarioService.name()) return true;
  const urlTree = router.parseUrl("/change-name");
  return new RedirectCommand(urlTree, {skipLocationChange: true})
};
