import { Component, NgZone } from '@angular/core';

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
  private padelSpeed = 5;

  private ballRadius = 30;
  private ballX: number;
  private ballY = 60;
  private ballSpeedX = 3;
  private ballSpeedY = 3;

  constructor(private ngZone: NgZone){
    this.canvasWidth = window.innerWidth;
    this.canvasHeight = window.innerHeight;

    this.padelX = (this.canvasWidth / 2) - (this.padelWidth / 2);
    this.padelY = this.canvasHeight - this.padelHeight;

    this.ballX = (this.canvasWidth / 2) - (this.ballRadius / 2);
    
    const ballDirection = Math.floor(Math.random() * 2);

    this.ballSpeedX = ballDirection ? 3 : -3;
  }

  ngOnInit(){
    this.canvas = document.querySelector('canvas') as HTMLCanvasElement;
    
    this.canvas.width = this.canvasWidth;
    this.canvas.height = this.canvasHeight;

    this.ctx = this.canvas.getContext("2d")!;

    this.ngZone.runOutsideAngular(() => this.gameLoop());

    this.drawElements();

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight'){
        this.movePadel(this.padelSpeed);
      } else if (e.key === 'ArrowLeft'){
        this.movePadel(-this.padelSpeed);
      }
    });
  }

  private movePadel(speed: number){
    // move padel right
    if ((speed > 0) && (this.padelX + this.padelWidth < this.canvasWidth)){
      this.padelX += speed;
    }

    // move padel left
    if ((speed < 0) && (this.padelX > 0)){
      this.padelX += speed;
    }
  }

  private gameLoop = () => {
    this.moveBall();
    this.drawElements();

    requestAnimationFrame(this.gameLoop);
  }

  private moveBall(){
    this.ballX += this.ballSpeedX;
    this.ballY += this.ballSpeedY;

    if (this.ballX < this.ballRadius || this.ballX > (this.canvasWidth - this.ballRadius)){
      this.ballSpeedX = - this.ballSpeedX;
    }

    if (this.ballY < this.ballRadius || this.ballY > (this.canvasHeight - this.ballRadius)){
      this.ballSpeedY = - this.ballSpeedY;
    }
  }

  private drawElements(){
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#2222ff";
    this.ctx.fillRect(this.padelX, this.padelY, this.padelWidth, this.padelHeight);
    
    this.ctx.fillStyle = "#ff2222";
    this.ctx.beginPath();
    this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, 2 * Math.PI);
    this.ctx.fill();
  }
}
