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
  private ballX!: number;
  private ballY!: number;
  private ballSpeedX = 5;
  private ballSpeedY = 5;

  private bricks = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ];

  private continue = false;

  constructor(private ngZone: NgZone){
    this.canvasWidth = window.innerWidth;
    this.canvasHeight = window.innerHeight;

    this.padelX = (this.canvasWidth / 2) - (this.padelWidth / 2);
    this.padelY = this.canvasHeight - this.padelHeight;
  }

  ngOnInit(){
    this.canvas = document.querySelector('canvas') as HTMLCanvasElement;
    
    this.canvas.width = this.canvasWidth;
    this.canvas.height = this.canvasHeight;

    this.ctx = this.canvas.getContext("2d")!;

    this.drawElements();

    document.addEventListener('click', this.runGame);

    document.addEventListener('keydown', this.movePadel);
    document.addEventListener('mousemove', this.movePadel);

    window.addEventListener('resize', this.checkWindowSize);
  }

  private drawElements = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#2222ff";
    this.ctx.fillRect(this.padelX, this.padelY, this.padelWidth, this.padelHeight);
    
    this.ctx.fillStyle = "#ff2222";
    this.ctx.beginPath();
    this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, 2 * Math.PI);
    this.ctx.fill();

    const colours = ['#dd6d44', '#ddc444ff', '#58dd44ff', '#44ddaaff', '#44a2ddff'];

    let offsetX; 
    let offsetY = 0;

    let brickCount = this.bricks[0].length; 
    let padding = 60
    let brickGapX = 0.1 * ((this.canvasWidth - padding) / brickCount); 
    let brickWidth = 0.9 * ((this.canvasWidth - padding) / brickCount);

    let rowCount = 2 * this.bricks.length; 
    let brickGapY = 0.2 * (this.canvasHeight / rowCount);
    let brickHeight = 0.8 * (this.canvasHeight / rowCount);

    for (let i in this.bricks){
      offsetX = 0;
      this.ctx.fillStyle = colours[i];

      for (let j in this.bricks[i]){
        if (this.bricks[i][j]){
          this.ctx.fillRect(
            ((brickWidth + brickGapX) * offsetX) + (brickGapX / 2) + (padding / 2), 
            ((brickHeight + brickGapY) * offsetY) + (padding / 2), 
            brickWidth, 
            brickHeight
          );
        }
        
        offsetX += 1;
      }

      offsetY += 1;
    }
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
      if (this.ballSpeedY > 0){
        this.ballSpeedY = - this.ballSpeedY;
      }
    }

    // stop movement if ball hits ground
    else if (this.ballY > (this.canvasHeight - this.ballRadius)){
      this.continue = false;

      const instructionText = document.querySelector('#instructionText') as HTMLElement;
      instructionText.innerHTML = 'Click to restart';
      instructionText.classList.remove('hide');

      document.addEventListener('click', this.runGame);
    }
  }

  private movePadel = (e: Event) => {
    if (e instanceof KeyboardEvent){
      if (e.key === 'ArrowRight'){
        this.padelX += this.padelSpeed;
      } else if (e.key === 'ArrowLeft'){
        this.padelX -= this.padelSpeed;
      }
    } else if (e instanceof MouseEvent){
      this.padelX = e.clientX - (this.padelWidth / 2);
    }

    if (this.padelX < 0){
      this.padelX = 0;
    } else if (this.padelX > this.canvasWidth - this.padelWidth){
      this.padelX = this.canvasWidth - this.padelWidth;
    }
  }

  private gameLoop = () => {
    this.moveBall();
    this.drawElements();

    if (this.continue){
      requestAnimationFrame(this.gameLoop);
    }
  }

  private runGame = () => {
    document.removeEventListener('click', this.runGame);

    const instructionText = document.querySelector('#instructionText') as HTMLElement;
    instructionText.classList = 'hide';

    this.ballX = this.canvasWidth / 2;
    this.ballY = 60;
    
    const ballDirection = Math.floor(Math.random() * 2);
    this.ballSpeedX = ballDirection ? 3 : -3;

    this.continue = true;
    this.ngZone.runOutsideAngular(() => this.gameLoop());
  }

  private checkWindowSize = () => {
    this.canvasWidth = window.innerWidth;
    this.canvasHeight = window.innerHeight;

    this.canvas.width = this.canvasWidth; 
    this.canvas.height = this.canvasHeight;
  }
}
