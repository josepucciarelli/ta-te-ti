import { Component, computed, inject } from '@angular/core';
import { PartyService } from '../../services/party.service';

@Component({
  selector: 'app-party-details',
  standalone: true,
  imports: [],
  templateUrl: './party-details.component.html',
  styleUrl: './party-details.component.scss'
})
export class PartyDetailsComponent {
  partyService = inject(PartyService)

  lifesP1 = computed(()=> new Array(this.partyService.player1().lifes))
  lifesP2 = computed(()=> new Array(this.partyService.player2().lifes))

}
