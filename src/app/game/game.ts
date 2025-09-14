import { Component } from '@angular/core';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game {
  constructor(){
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight'){
        this.movePadel(5);
      } else if (e.key === 'ArrowLeft'){
        this.movePadel(-5);
      }
    })
  }

  movePadel(displacement: number){
    const padel = document.querySelector('.padel') as HTMLElement;
    padel.style.left = `${padel.getBoundingClientRect().left + displacement}px`;
  }
}
