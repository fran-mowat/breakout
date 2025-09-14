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
  private padelSpeed = 15;

  private ballRadius = 30;
  private ballX: number;
  private ballY = 60;
  private ballSpeedX = 5;
  private ballSpeedY = 5;

  private continue = true;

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

    document.addEventListener('keydown', this.movePadel);
    document.addEventListener('mousemove', this.movePadel);

    window.addEventListener('resize', () => {
      this.canvasWidth = window.innerWidth;
      this.canvasHeight = window.innerHeight;

      this.canvas.width = this.canvasWidth; 
      this.canvas.height = this.canvasHeight;
    });
  }

  private movePadel = (e: Event) => {
    if (e instanceof KeyboardEvent){
      // move padel right if not at right border
      if ((e.key === 'ArrowRight') && (this.padelX + this.padelWidth < this.canvasWidth)){
        this.padelX += this.padelSpeed;
      }

      // move padel left if not at left border
      if ((e.key === 'ArrowLeft') && (this.padelX > 0)){
        this.padelX += -this.padelSpeed;
      }
    }

    // move padel to mouse position
    else if (e instanceof MouseEvent){
      this.padelX = e.clientX - (this.padelWidth / 2);
    }
  }

  private gameLoop = () => {
    this.drawElements();
    this.moveBall();

    if (this.continue){
      requestAnimationFrame(this.gameLoop);
    }
  }

  private drawElements = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#2222ff";
    this.ctx.fillRect(this.padelX, this.padelY, this.padelWidth, this.padelHeight);
    
    this.ctx.fillStyle = "#ff2222";
    this.ctx.beginPath();
    this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, 2 * Math.PI);
    this.ctx.fill();
  }

  private moveBall = () => {
    this.ballX += this.ballSpeedX;
    this.ballY += this.ballSpeedY;

    // reverse horizontal direction if ball hits left or right wall
    if ((this.ballX < this.ballRadius) || (this.ballX > (this.canvasWidth - this.ballRadius))){
      this.ballSpeedX = - this.ballSpeedX;
    }

    // reverse vertical direction if ball hits top wall
    if (this.ballY < this.ballRadius){
      this.ballSpeedY = - this.ballSpeedY;
    }

    // reverse vertical direction if ball hits top of padel
    else if ((this.ballY > (this.padelY - this.ballRadius)) && (this.ballX > this.padelX) && (this.ballX < this.padelX + this.padelWidth)){
      this.ballSpeedY = - this.ballSpeedY;
    }

    // stop movement if ball hits ground
    else if (this.ballY > (this.canvasHeight - this.ballRadius)){
      this.continue = false;
      document.addEventListener('keydown', this.resetGame);
    }
  }

  private resetGame = (e: KeyboardEvent) => {
    if (e.key === ' '){
      document.removeEventListener('keydown', this.resetGame);

      this.padelX = (this.canvasWidth / 2) - (this.padelWidth / 2);
      this.padelY = this.canvasHeight - this.padelHeight;

      this.ballX = (this.canvasWidth / 2) - (this.ballRadius / 2);
      this.ballY = 60;
      
      const ballDirection = Math.floor(Math.random() * 2);
      this.ballSpeedX = ballDirection ? 3 : -3;

      this.continue = true;
      this.ngZone.runOutsideAngular(() => this.gameLoop());
    }
  }
}
