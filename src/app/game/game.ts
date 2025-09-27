import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { Brick } from '../types/brick';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game {
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;

  private padelWidth!: number;
  private padelHeight = 15;
  private padelX!: number;
  private padelY!: number;
  private padelSpeed = 15;

  private ballRadius!: number;
  private ballX!: number;
  private ballY!: number;
  private ballSpeedX = 5;
  private ballSpeedY = 5;

  private bricks: Brick[][] = [];
  
  private brickColours = ['#dd6d44', '#ddc444', '#58dd44', '#44ddaa', '#44a2dd'];
  private brickPaddingX = 60;
  private brickPaddingY = 20;
  private columnCount = 10;  
  private rowCount = 5;
  
  private brickGapX!: number; 
  private brickWidth!: number;
  private brickGapY!: number;
  private brickHeight!: number;

  private menuBarHeight = 70;

  private continue = false;
  score = 0;
  highScore!: number;

  private startText!: HTMLElement;
  private restartText!: HTMLElement;

  private darkMode = true; 
  modeSvg = 'dark-mode.svg';

  constructor(private ngZone: NgZone, private changeDetectorRef: ChangeDetectorRef){ }

  ngOnInit(){
    this.toggleMode();

    this.startText = document.querySelector('#start') as HTMLElement;
    this.restartText = document.querySelector('#restart') as HTMLElement;

    this.highScore = Number(localStorage.getItem("highScore")) ?? 0;

    this.canvas = document.querySelector('canvas') as HTMLCanvasElement;
    
    this.calculateObjectDimensions();
    this.initialiseBricks();

    this.ctx = this.canvas.getContext("2d")!;

    this.drawElements();

    document.addEventListener('click', this.runGame);

    document.addEventListener('keydown', this.movePadel);
    document.addEventListener('mousemove', this.movePadel);

    window.addEventListener('resize', this.checkWindowSize);

    const toggleModeButton = document.querySelector('#toggle-mode') as HTMLElement;
    toggleModeButton.addEventListener('click', this.toggleMode);
  }

  private calculateObjectDimensions = () => {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight - this.menuBarHeight;

    this.ballRadius = this.canvas.width > 600 ? 20 : 15;

    this.padelWidth = Math.max(0.15 * this.canvas.width, 75);

    this.padelX = (this.canvas.width / 2) - (this.padelWidth / 2);
    this.padelY = this.canvas.height - this.padelHeight;

    this.brickGapX = 0.05 * ((this.canvas.width - this.brickPaddingX) / this.columnCount); 
    this.brickWidth = 0.95 * ((this.canvas.width - this.brickPaddingX) / this.columnCount);

    this.brickGapY = 0.2 * (this.canvas.height / (this.rowCount * 4));
    this.brickHeight = 0.8 * (this.canvas.height / (this.rowCount * 4));
  }

  private initialiseBricks = () => {
    let newBricks: Brick[][] = [];

    for (let i = 0; i < this.rowCount; i++){
      let brickRow: Brick[] = []; 

      for (let j = 0; j < this.columnCount; j++){
        let brick: Brick; 

        if (this.bricks.length && this.bricks[i][j].isHit){
          brick = {
            isHit: true, 
            x: ((this.brickWidth + this.brickGapX) * j) + (this.brickGapX / 2) + (this.brickPaddingX / 2), 
            y: ((this.brickHeight + this.brickGapY) * i) + (this.brickPaddingY / 2)
          };
        } else {
          brick = {
            isHit: false,
            x: ((this.brickWidth + this.brickGapX) * j) + (this.brickGapX / 2) + (this.brickPaddingX / 2), 
            y: ((this.brickHeight + this.brickGapY) * i) + (this.brickPaddingY / 2)
          };
        }

        brickRow.push(brick);
      }

      newBricks.push(brickRow);
    }

    this.bricks = newBricks;
  };

  private drawElements = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#4e44dd";
    if (this.padelWidth > (this.canvas.width * 0.1) && this.padelWidth > 70) {
      this.padelWidth -= 0.015;
    }
    
    this.ctx.fillRect(this.padelX, this.padelY, this.padelWidth, this.padelHeight);
    
    this.ctx.fillStyle = "#dd4444";
    this.ctx.beginPath();
    this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, 2 * Math.PI);
    this.ctx.fill();
    
    let brick: Brick;

    for (let i in this.bricks){
      this.ctx.fillStyle = this.brickColours[i];

      for (let j in this.bricks[i]){
        brick = this.bricks[i][j];
        if (!brick.isHit){
          this.ctx.fillRect(brick.x, brick.y, this.brickWidth, this.brickHeight);
          this.detectCollision(brick);
        }
      }
    }
  }

  private detectCollision = (brick: Brick) => {
    const closestX = Math.max(brick.x, Math.min(this.ballX, brick.x + this.brickWidth));
    const closestY = Math.max(brick.y, Math.min(this.ballY, brick.y + this.brickHeight));

    const distanceX = this.ballX - closestX;
    const distanceY = this.ballY - closestY;

    const touching = ((distanceX ** 2) + (distanceY ** 2)) < (this.ballRadius ** 2);

    if (touching) {
      brick.isHit = true;
      this.score += 1; 
      this.changeDetectorRef.detectChanges();

      if (Math.abs(distanceX) > Math.abs(distanceY)){
        if (this.ballX > brick.x){
          this.ballSpeedX = Math.abs(this.ballSpeedX);
        } else if (this.ballX < brick.x){
          this.ballSpeedX = -Math.abs(this.ballSpeedX);
        }

      } else if (Math.abs(distanceX) < Math.abs(distanceY)) {
        if (this.ballY > brick.y){
          this.ballSpeedY = Math.abs(this.ballSpeedY);
        } else if (this.ballY < brick.y){
          this.ballSpeedY = -Math.abs(this.ballSpeedY);
        }
      }
    }
  }

  private moveBall = () => {
    this.ballX += this.ballSpeedX;
    this.ballY += this.ballSpeedY;

    // reverse horizontal direction if ball hits left or right wall
    if (this.ballX < this.ballRadius){
      this.ballSpeedX = Math.abs(this.ballSpeedX);
    }

    if (this.ballX > (this.canvas.width - this.ballRadius)){
      this.ballSpeedX = -Math.abs(this.ballSpeedX);
    }

    // reverse vertical direction if ball hits top wall
    if (this.ballY < this.ballRadius){
      this.ballSpeedY = Math.abs(this.ballSpeedY);
    }

    // reverse vertical direction if ball hits top of padel
    else if ((this.ballY > (this.padelY - this.ballRadius)) && (this.ballX > this.padelX) && (this.ballX < this.padelX + this.padelWidth)){
      this.ballSpeedY = this.randomiseBallSpeed(-1);
    }

    // stop movement if ball hits ground
    else if (this.ballY > (this.canvas.height - this.ballRadius)){
      this.continue = false;

      this.highScore = Math.max(this.score, this.highScore);
      localStorage.setItem("highScore", this.highScore.toString());
      this.changeDetectorRef.detectChanges();

      this.restartText.classList.remove('hide');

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
    } else if (this.padelX > this.canvas.width - this.padelWidth){
      this.padelX = this.canvas.width - this.padelWidth;
    }
  }

  private gameLoop = () => {
    this.moveBall();
    this.drawElements();

    if (this.continue){
      requestAnimationFrame(this.gameLoop);
    }
  }

  private runGame = (e: MouseEvent) => {
    if (e.clientY > this.menuBarHeight){
      document.removeEventListener('click', this.runGame);
      
      this.score = 0; 
      this.changeDetectorRef.detectChanges();

      this.startText.classList.add('hide');
      this.restartText.classList.add('hide');

      this.ballX = this.canvas.width / 2;
      this.ballY = ((this.brickHeight + this.brickGapY) * this.rowCount) + 100;
      
      const ballDirection = Math.floor(Math.random() * 2);
      this.ballSpeedX = ballDirection ? this.ballSpeedX : -this.ballSpeedX;

      this.padelWidth = Math.max(0.15 * this.canvas.width, 75);

      this.continue = true;

      this.bricks = [];
      this.initialiseBricks();
      this.ngZone.runOutsideAngular(() => this.gameLoop());
    }
  }

  private checkWindowSize = () => {
    this.calculateObjectDimensions();

    this.initialiseBricks();

    this.drawElements();
  }

  private randomiseBallSpeed = (direction: number) => {
    // returns a pseudorandom number between 3 and 7 (inclusive)
    let random = (Math.random() * 4) + 3;

    if (direction > 0){
      return random;
    } else {
      return -random;
    }
  }

  private toggleMode = () => {
    this.darkMode = !this.darkMode; 
    const gameComponent = document.querySelector('app-game') as HTMLElement;

    if (this.darkMode){
      this.modeSvg = 'light-mode.svg';

      gameComponent.style.setProperty('--base', '#333');
      gameComponent.style.setProperty('--highlight', '#fff');
    } else {
      this.modeSvg = 'dark-mode.svg';

      gameComponent.style.setProperty('--base', '#fff');
      gameComponent.style.setProperty('--highlight', '#333');
    }

    this.changeDetectorRef.detectChanges();
  }
}
