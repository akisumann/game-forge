import {validState,newState} from "./story.mjs";
export const SAVE_KEY="game-forge:sinnoh-novel:v1";
export function restore(storage,episodes){
  try {const s=JSON.parse(storage.getItem(SAVE_KEY));return validState(episodes,s)?s:newState();}catch{return newState();}
}
export function persist(storage,s){try{storage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
