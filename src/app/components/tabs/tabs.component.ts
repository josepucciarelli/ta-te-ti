import { Component, computed, inject } from '@angular/core';
import { PartyService } from '../../services/party.service';
import { POSITION_TAB } from '../../interfaces/party';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss'
})
export class TabsComponent {

  partyService = inject(PartyService);
  isMyTurn = computed(()=> 
    (this.partyService.status() === "P1_TURN" && this.partyService.playerNumber() === 1) 
  || (this.partyService.status() === "P2_TURN" && this.partyService.playerNumber() === 2));

  play(position:POSITION_TAB){
    this.partyService.play(position);
  }
}
