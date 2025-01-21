import { player } from "./player"

export type GameStatus = "WAITING_PLAYER" |
"P1_TURN" |
"P2_TURN" |
"P1_WIN" |
"P2_WIN" |
"DRAW" |
"ABANDONED" |
"P1_FINAL_WIN" |
"P2_FINAL_WIN" ;

export interface BackendParty {
  public: boolean,
  players: [player, player],
  id: number
  status: GameStatus,
  tab: Tab
}
export type POSITION_TAB = 0|1|2|3|4|5|6|7|8;
export type Tab = [PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|"",PlayerNumber|""];
export type PlayerNumber = 1|2;