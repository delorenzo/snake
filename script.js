document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector("canvas");
    let context = canvas.getContext("2d");
    const ROWS = 500;
    const COLS = ROWS;
    const width = (canvas.width = COLS)
    const height = (canvas.height = 500)
    const STARTING_FOOD_ITEMS = 3;
    const FOOD_SIZE = 10;
    const SNAKE_PIECE_SIZE = FOOD_SIZE;
    const EMPTY = '.'
    const SNAKE = 'S'
    const FOOD = 'F'
    const Direction = {
        UP: 'UP',
        DOWN: 'DOWN',
        LEFT: 'LEFT',
        RIGHT: 'RIGHT',
    };

    const game_state = {
        in_progress: false,
        direction: Direction.RIGHT,
        score: 0,
        game_grid: Array.from({length: ROWS}, () => Array(COLS).fill(EMPTY))
    }

    context.font="25px ArcadeClassic";  
    context.fillStyle="#ffffff"
    context.textAlign="center"
    context.save();
    context.fillText("Press Space to start", canvas.width/2, canvas.height/2);

    const snake = [{x: 0, y: 0}];

    const food = [];

    window.addEventListener('keydown', (event) => {
        switch (event.code) {
            case 'Space':
                event.preventDefault(); 
                startGame();
                break;
            case 'ArrowLeft':
                event.preventDefault(); 
                game_state.direction = Direction.LEFT;
                break;
            case 'ArrowRight':
                event.preventDefault(); 
                game_state.direction = Direction.RIGHT;
                break;
            case 'ArrowDown':
                event.preventDefault();
                game_state.direction = Direction.DOWN;
                break;
            case 'ArrowUp':
                event.preventDefault();
                game_state.direction = Direction.UP;
                break;
        }
    });

    function resetSnake() {
        snake.length = 0;
        snake.push({x: 0, y: 0});
    }

    function resetFood() {
        food.length = 0;
    }

    // 10x10 grid of 10 size items

    function drawSnake() {
        for (const item of snake) {
            context.fillStyle = "Red";
            context.fillRect(item.x, item.y, SNAKE_PIECE_SIZE, SNAKE_PIECE_SIZE);
        }
    }

    function randomNumber(max) {
        return Math.floor(Math.random() * max);
    }

    function generateFoodItem() {
        return { 
            x: randomNumber(ROWS-1 - FOOD_SIZE), 
            y: randomNumber(COLS-1 - FOOD_SIZE),
        }
    }

    function generateFood(count) {
        console.log("Generating " + count + " food items");
        for (let i = 0; i < count; i++) {
            food.push(generateFoodItem());
        }
        console.log(food);
    }

    function drawFood() {
        for (const item of food) {
            context.fillStyle="Yellow";
            context.fillRect(item.x, item.y, FOOD_SIZE, FOOD_SIZE);
        }
    }

    function resetGameState() {
        resetSnake();
        resetFood();
    }

    function clearCanvas() {
        context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function startGame() {
        if (game_state.in_progress) { return; }
        resetScore();
        clearCanvas();
        console.log("Game started");
        resetGameState();
        generateFood(STARTING_FOOD_ITEMS);
        drawFood();
        console.log(game_state);
        console.log(snake);
        game_state.in_progress = true;
        requestAnimationFrame(tick);
    }

    function snakeCollision() {
        let head = snake[0];
        const eatenSnake = snake.slice(1).some((segment) => {
            return head.x >= segment.x && head.x <= segment.x + SNAKE_PIECE_SIZE-1 && 
            head.y >= segment.y && head.y <= segment.y + SNAKE_PIECE_SIZE-1
        });
        if (eatenSnake == true) {
            gameOver();
            return;
        }  
    }

    function foodCollision() {
        // is snake eating food?
        let head = snake[0];
        const eatenIndex = food.findIndex((item, index, array) => {
            return head.x + SNAKE_PIECE_SIZE >= item.x && head.x <= item.x + FOOD_SIZE &&
            head.y + SNAKE_PIECE_SIZE >= item.y && head.y <= item.y + FOOD_SIZE
        });
        if (eatenIndex != -1) {
            console.log("Snake ate a food!")
            document.getElementById('myNumber');
            growSnake();
            food.splice(eatenIndex, 1);
            generateFood(1);
            incrementScore();
        }
        
    }

    function resetScore() {
        game_state.score = 0;
        const score = document.getElementById('score');
        score.textContent = "SCORE: " + game_state.score;
    }

    function incrementScore() {
        game_state.score += 1;
        const score = document.getElementById('score');
        score.textContent = "SCORE: " + game_state.score;
    }

    function growSnake() {
        console.log("Before:")
        console.log(snake);
        let new_y, new_x;
        let head = snake[0];
        if (snake.length == 1) {
            switch (game_state.direction) {
                case Direction.DOWN:
                    new_y = head.y + SNAKE_PIECE_SIZE;
                    if (new_y < 0) { new_y = ROWS; }
                    snake.push({x: head.x, y: new_y});
                    break;
                case Direction.UP:
                    new_y = head.y - SNAKE_PIECE_SIZE;
                    if (new_y >= ROWS) { new_y = 0; }
                    snake.push({x: head.x, y: new_y});
                    break;
                case Direction.LEFT:
                    new_x = head.x - SNAKE_PIECE_SIZE;
                    if (new_x >= COLS) { new_x = 0;}
                    snake.push({x: new_x, y: head.y});
                    break;
                case Direction.RIGHT:
                    new_x = head.x + SNAKE_PIECE_SIZE;
                    if (new_x < 0) { new_x = COLS; }
                    snake.push({x: new_x, y: head.y});
                    break;
            }
        } else {
            snake.push({x: last.x, y: last.y});
        }
        console.log("After:")
        console.log(snake);
    }

    function gameOver() {
        game_state.in_progress = false;
        game_state.score = 0;
        console.log(game_state);
        console.log(snake);
        clearCanvas();
        context.font="25px ArcadeClassic";
        context.fillStyle="#ffffff"
        context.textAlign="center"
        context.save();
        context.fillText("THE GLUTTONOUS SNAKE DEVOURED ITSELF", canvas.width/2, canvas.height/2);
                context.fillText("TRY AGAIN?  (PRESS SPACE)", canvas.width/2, canvas.height/2+ 20);
    }

    let movement = 0;
    function tick(timestamp) {
        if (game_state.in_progress == false) {
            return;
        }

        movement += 1;
        if (movement == SNAKE_PIECE_SIZE) {
            movement = 0;
            let head = snake[0];
            let new_x = head.x;
            let new_y = head.y;
            snake.pop();
            switch (game_state.direction) {
                case Direction.DOWN:
                    new_y += SNAKE_PIECE_SIZE;
                    if (new_y> ROWS) {
                        new_y = 0;
                    }
                    break;
                case Direction.UP:
                    new_y -= SNAKE_PIECE_SIZE;
                    if (new_y < 0) { 
                        new_y = ROWS;
                    }
                    break;
                case Direction.RIGHT:
                    new_x += SNAKE_PIECE_SIZE;
                    if (new_x > COLS) {
                        new_x = 0;
                    }
                    break;
                case Direction.LEFT:
                    new_x -= SNAKE_PIECE_SIZE;
                    if (new_x < 0) {
                        new_x = COLS;
                    }
                    break;
            }
            snake.unshift({x: new_x, y: new_y})
        }
        clearCanvas();

        snakeCollision();
        foodCollision();

        drawFood();
        drawSnake();
        
        requestAnimationFrame(tick);
    }
})