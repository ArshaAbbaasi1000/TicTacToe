const cells = [...document.querySelectorAll('.cell')];
const statusText = document.querySelector('#status');
const xScoreEl = document.querySelector('#xScore');
const oScoreEl = document.querySelector('#oScore');
const xCard = document.querySelector('#xScoreCard');
const oCard = document.querySelector('#oScoreCard');
const matchLabel = document.querySelector('#matchLabel');
const oName = document.querySelector('#oName');
const difficultySwitch = document.querySelector('#difficultySwitch');
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board = Array(9).fill(''), current = 'X', gameOver = false, scores = {X:0,O:0}, sound = true, mode = 'bot', difficulty = 'easy', botTimer;
function updateTurn(){const botTurn=mode==='bot'&&current==='O';statusText.textContent=botTurn?'Bot is thinking…':mode==='player'?`Player ${current}'s turn`:"Your turn — place an X";matchLabel.textContent=botTurn?'BOT THINKING':current==='X'?'YOUR TURN':`PLAYER ${current}'S TURN`;xCard.classList.toggle('active',current==='X');oCard.classList.toggle('active',current==='O');}
function winningLine(){ return wins.find(line=>line.every(i=>board[i]===current)); }
function play(index){if(gameOver||board[index]||(mode==='bot'&&current==='O'))return;makeMove(index);if(!gameOver&&mode==='bot'&&current==='O'){botTimer=setTimeout(()=>{if(!gameOver&&mode==='bot'&&current==='O')makeMove(bestBotMove());},350);}}
function makeMove(index){board[index]=current;const cell=cells[index];cell.textContent=current==='X'?'×':'○';cell.classList.add(current.toLowerCase());cell.disabled=true;const line=winningLine();if(line){gameOver=true;line.forEach(i=>cells[i].classList.add('winner'));scores[current]++;xScoreEl.textContent=scores.X;oScoreEl.textContent=scores.O;statusText.textContent=mode==='bot'&&current==='O'?'Bot wins!':mode==='bot'?'You win!':`Player ${current} wins!`;matchLabel.textContent='ROUND COMPLETE';return}if(board.every(Boolean)){gameOver=true;statusText.textContent="It's a draw!";matchLabel.textContent='ROUND COMPLETE';return}current=current==='X'?'O':'X';updateTurn();}
function bestBotMove(){const open=board.map((v,i)=>v?null:i).filter(i=>i!==null);if(difficulty==='easy')return open[Math.floor(Math.random()*open.length)];if(difficulty==='hard'){const win=findTacticalMove('O')??findTacticalMove('X');if(win!==null)return win;return open[Math.floor(Math.random()*open.length)];}let best=-Infinity,move=open[0];open.forEach(i=>{board[i]='O';const score=minimax(false);board[i]='';if(score>best){best=score;move=i;}});return move;}
function findTacticalMove(mark){for(const i of board.map((v,n)=>v?null:n).filter(n=>n!==null)){board[i]=mark;if(wins.some(line=>line.every(n=>board[n]===mark))){board[i]='';return i;}board[i]='';}return null;}
function minimax(botTurn){if(wins.some(line=>line.every(i=>board[i]==='O')))return 10;if(wins.some(line=>line.every(i=>board[i]==='X')))return -10;if(board.every(Boolean))return 0;const scores=[];board.forEach((v,i)=>{if(!v){board[i]=botTurn?'O':'X';scores.push(minimax(!botTurn));board[i]='';}});return botTurn?Math.max(...scores):Math.min(...scores);}
function resetRound(){clearTimeout(botTimer);board.fill('');current='X';gameOver=false;cells.forEach(c=>{c.textContent='';c.disabled=false;c.className='cell'});updateTurn();}
function newGame(){scores={X:0,O:0};xScoreEl.textContent=oScoreEl.textContent='0';resetRound();}
cells.forEach(c=>c.addEventListener('click',()=>play(Number(c.dataset.index))));document.querySelector('#resetRound').addEventListener('click',resetRound);document.querySelector('#newGame').addEventListener('click',newGame);document.querySelector('#soundToggle').addEventListener('click',e=>{sound=!sound;e.currentTarget.textContent=sound?'⌁':'×';e.currentTarget.setAttribute('aria-pressed',sound)});updateTurn();
document.querySelectorAll('.mode').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b===button));difficultySwitch.classList.toggle('hidden',mode!=='bot');oName.textContent=mode==='bot'?'BOT':'PLAYER O';newGame();}));
document.querySelectorAll('.difficulty').forEach(button=>button.addEventListener('click',()=>{difficulty=button.dataset.difficulty;document.querySelectorAll('.difficulty').forEach(b=>b.classList.toggle('active',b===button));newGame();}));
