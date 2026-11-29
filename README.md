# Atari Breakout
A browser-based recreation of the classic Atari Breakout game, built with Angular and TypeScript. The game uses HTML Canvas to render the playing area, with velocity-based ball movement, collision detection and interactive paddle controls.

## Live Demo
[Play Breakout](https://fran-mowat.github.io/breakout/)

| Light mode | Dark mode | 
| :------: | :------: |
| ![Breakout game demo - light mode](./public/game-demo-light.png) | ![Breakout game demo - dark mode](./public/game-demo-dark.png) |

## Features
- **Canvas rendering:** Dynamically draws the ball, paddle and brick layout using the HTML Canvas API.
- **Ball physics:** Implements velocity-based movement and collision detection against walls, bricks and the paddle.
- **Paddle controls:** Move the paddle using the left and right arrow keys or mouse movement.
- **High scores:** Saves the highest score using browser local storage, retaining it between sessions.
- **Responsive layout:** Recalculates game dimensions when the browser window is resized.
- **Theme toggle:** Switches between light and dark modes.

## Technologies
- Angular 20
- TypeScript
- HTML5 Canvas API
- SCSS
- Jasmine and Karma for unit testing

## Getting Started

### Prerequisites
- Node.js 20.19+, 22.12+ or 24.x
- npm

### Installation
Clone the repository:

```bash
git clone https://github.com/fran-mowat/breakout.git
```

Navigate to the project directory:
```bash
cd breakout
```

Install dependencies:
```bash
npm ci
```

### Running Locally
Start the Angular development server:

```bash
npm start
```

Open your browser and navigate to:

```text
http://localhost:4200/
```

The application will automatically reload when source files are modified.

## Building
Create a production build:

```bash
npm run build
```

The compiled application will be generated in the `dist` directory.

## Testing
Run the unit tests:

```bash
npm test
```

The test suite covers game functionality including ball movement, collision detection, paddle controls, game initialisation and window resizing.
