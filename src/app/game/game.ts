import { Component } from '@angular/core';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game {
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  
  private canvasWidth: number; 
  private canvasHeight: number; 

  private padelWidth = 300;
  private padelHeight = 30;
  private padelX: number;
  private padelY: number;

  private ballRadius = 30;
  private ballX: number;
  private ballY = 60;

  constructor(){
    this.canvasWidth = window.innerWidth;
    this.canvasHeight = window.innerHeight;

    this.padelX = (this.canvasWidth / 2) - (this.padelWidth / 2);
    this.padelY = this.canvasHeight - this.padelHeight;

    this.ballX = (this.canvasWidth / 2) - (this.ballRadius / 2);
  }

  ngOnInit(){
    this.canvas = document.querySelector('canvas') as HTMLCanvasElement;
    
    this.canvas.width = this.canvasWidth;
    this.canvas.height = this.canvasHeight;

    this.ctx = this.canvas.getContext("2d")!;

    this.drawElements();
  }

  drawElements(){
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#2222ff";
    this.ctx.fillRect(this.padelX, this.padelY, this.padelWidth, this.padelHeight);
    
    this.ctx.fillStyle = "#ff2222";
    this.ctx.beginPath();
    this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, 2 * Math.PI);
    this.ctx.fill();
  }
}
