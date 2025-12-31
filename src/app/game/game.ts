import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { Brick } from '../types/brick';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game {
  canvas!: HTMLCanvasElement;
  ctx!: CanvasRenderingContext2D;

  padelWidth!: number;
  padelHeight = 15;
  padelX!: number;
  padelY!: number;
  padelSpeed = 15;

  ballRadius!: number;
  ballX!: number;
  ballY!: number;
  ballSpeedX = 5;
  ballSpeedY = 5;

  bricks: Brick[][] = [];
  
  brickColours = ['#dd6d44', '#ddc444', '#58dd44', '#44ddaa', '#44a2dd'];
  brickPaddingX = 60;
  brickPaddingY = 20;
  columnCount = 10;  
  rowCount = 5;
  
  brickGapX!: number; 
  brickWidth!: number;
  brickGapY!: number;
  brickHeight!: number;

  menuBarHeight = 70;

  continue = false;
  score = 0;
  highScore = 0;

  startText!: HTMLElement;
  restartText!: HTMLElement;

  darkMode = true; 
  modeSvg = 'dark-mode.svg';

  viewInit = false;

  constructor(private ngZone: NgZone, private changeDetectorRef: ChangeDetectorRef){
    this.highScore = Number(localStorage.getItem("highScore"));
  }

  ngAfterViewInit(){
    this.runGame = this.runGame.bind(this);
    this.movePadel = this.movePadel.bind(this);
    this.checkWindowSize = this.checkWindowSize.bind(this);
    this.gameLoop = this.gameLoop.bind(this);
    this.toggleMode = this.toggleMode.bind(this);

    this.toggleMode();

    this.startText = document.querySelector('#start') as HTMLElement;
    this.restartText = document.querySelector('#restart') as HTMLElement;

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

    this.viewInit = true;
  }

  calculateObjectDimensions() {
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

  initialiseBricks() {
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

  drawElements() {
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

  detectCollision(brick: Brick) {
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
          // ball is touching right side of brick
          this.ballSpeedX = Math.abs(this.ballSpeedX);
        } else if (this.ballX < brick.x){
          // ball is touching left side of brick
          this.ballSpeedX = -Math.abs(this.ballSpeedX);
        }

      } else if (Math.abs(distanceX) < Math.abs(distanceY)) {
        if (this.ballY > brick.y){
          // ball is touching bottom side of brick
          this.ballSpeedY = Math.abs(this.ballSpeedY);
        } else if (this.ballY < brick.y){
          // ball is touching top side of brick
          this.ballSpeedY = -Math.abs(this.ballSpeedY);
        }
      }
    }
  }

  moveBall() {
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

  movePadel(e: Event) {
    if (this.viewInit && e instanceof KeyboardEvent){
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

  gameLoop() {
    this.moveBall();
    this.drawElements();

    if (this.continue){
      requestAnimationFrame(this.gameLoop);
    }
  }

  runGame(e: MouseEvent) {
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

  checkWindowSize() {
    this.calculateObjectDimensions();

    this.initialiseBricks();

    this.drawElements();
  }

  randomiseBallSpeed(direction: number) {
    // returns a pseudo-random number between 3 and 7 (inclusive)
    let random = (Math.random() * 4) + 3;

    if (direction > 0){
      return random;
    } else {
      return -random;
    }
  }

  toggleMode() {
    this.darkMode = !this.darkMode;

    if (this.darkMode){
      this.modeSvg = 'light-mode.svg';

      document.documentElement.style.setProperty('--base', '#333');
      document.documentElement.style.setProperty('--highlight', '#fff');
    } else {
      this.modeSvg = 'dark-mode.svg';

      document.documentElement.style.setProperty('--base', '#fff');
      document.documentElement.style.setProperty('--highlight', '#333');
    }

    this.changeDetectorRef.detectChanges();
  }
}
