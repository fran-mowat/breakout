import { Component } from '@angular/core';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game {
  ngOnInit(){
    this.initialiseCanvas();
  }

  initialiseCanvas(){
    const canvas = document.querySelector('canvas') as HTMLCanvasElement; 
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#2222ff";
    const padelHeight = 30;
    const padelWidth = 300;
    ctx.fillRect(
      (canvas.width / 2) - (padelWidth / 2), 
      canvas.height - padelHeight, 
      padelWidth, 
      padelHeight
    );
    
    ctx.fillStyle = "#ff2222";
    const ballRadius = 30;
    ctx.beginPath();
    ctx.arc((canvas.width / 2) - (ballRadius / 2), 60, ballRadius, 0, 2 * Math.PI);
    ctx.fill();
  }
}
