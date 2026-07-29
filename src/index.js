(function() {
    const XMARK = '<svg viewBox="0 0 56 56"><path d="M10 10 L46 46"/><path d="M46 10 L10 46" style="animation-delay:0.1s"/></svg>';
  const OMARK = '<svg viewBox="0 0 56 56"><path d="M28 8 a20 20 0 1 1 -0.1 0 z"/></svg>';
 
  const WIN_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
 
  // approximate cell centers within the 300x300 board (96px cells + gaps)
  const CENTERS = [
    [48,48],[144,48],[240,48],
    [48,144],[144,144],[240,144],
    [48,240],[144,240],[240,240]
  ];
 
  let cells = Array(9).fill(null);
  let current = 'X';
  let over = false;
  let scoreX = 0, scoreO = 0;
 
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');
  const cellEls = Array.from(document.querySelectorAll('.cell'));
 
  function renderCell(i) {
    const el = cellEls[i];
    el.classList.remove('x','o');
    el.innerHTML = '';
    if (cells[i] === 'X') { el.classList.add('x'); el.innerHTML = XMARK; }
    else if (cells[i] === 'O') { el.classList.add('o'); el.innerHTML = OMARK; }
  }
 
  function renderAll() {
    cellEls.forEach((_, i) => renderCell(i));
  }
 
  function checkWinner() {
    for (const line of WIN_LINES) {
      const [a,b,c] = line;
      if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
        return { winner: cells[a], line };
      }
    }
    if (cells.every(c => c)) return { winner: 'draw' };
    return null;
  }
 
  // function drawWinLine(line) {
  //   const [a,,c] = line;
  //   const [x1,y1] = CENTERS[a];
  //   const [x2,y2] = CENTERS[c];
  //   const dx = x2 - x1, dy = y2 - y1;
  //   const len = Math.sqrt(dx*dx + dy*dy) + 30;
  //   const angle = Math.atan2(dy, dx) * 180 / Math.PI;
 
  //   const el = document.createElement('div');
  //   el.className = 'winline';
  //   el.style.setProperty('--len', len + 'px');
  //   el.style.left = (x1 - 15) + 'px';
  //   el.style.top = (y1 - 3) + 'px';
  //   el.style.transform = `rotate(${angle}deg)`;
  //   boardEl.appendChild(el);
  // }

  function drawWinLine(line) {
    const [a,,c] = line;
    const [x1,y1] = CENTERS[a];
    const [x2,y2] = CENTERS[c];
    const dx = x2 - x1, dy = y2 - y1;
    const angleRad = Math.atan2(dy, dx);
    const len = Math.sqrt(dx*dx + dy*dy) + 30;

    const startX = x1 - 15 * Math.cos(angleRad);
    const startY = y1 - 15 * Math.sin(angleRad);

    const el = document.createElement('div');
    el.className = 'winline';
    el.style.setProperty('--len', len + 'px');
    el.style.left = startX + 'px';
    el.style.top = (startY - 3) + 'px';
    el.style.transform = `rotate(${angleRad * 180 / Math.PI}deg)`;
    boardEl.appendChild(el);
  }
 
  function setStatus(text, win) {
    statusEl.textContent = text;
    statusEl.classList.toggle('win', !!win);
  }
 
  function handleClick(e) {
    const i = +e.currentTarget.dataset.i;
    if (over || cells[i]) return;
 
    cells[i] = current;
    renderCell(i);
 
    const result = checkWinner();
    if (result) {
      over = true;
      if (result.winner === 'draw') {
        setStatus("It's a draw");
      } else {
        setStatus(result.winner + ' wins!', true);
        drawWinLine(result.line);
        if (result.winner === 'X') scoreX++; else scoreO++;
        scoreXEl.textContent = scoreX;
        scoreOEl.textContent = scoreO;
      }
      return;
    }
 
    current = current === 'X' ? 'O' : 'X';
    setStatus(current + "'s turn");
  }

  function reset() {
    cells = Array(9).fill(null)
    current = 'X'
    over = false
    renderAll()
    setStatus("X's turn")
    document.querySelectorAll('.winline').forEach(el => el.remove())
  }

  function resetScore() {
    scoreX = 0
    scoreO = 0
    scoreXEl.textContent = scoreX
    scoreOEl.textContent = scoreO
    reset()
  }


    cellEls.forEach(el => el.addEventListener('click', handleClick));
    document.getElementById('resetBtn').addEventListener('click', reset);
    document.getElementById('resetScoreBtn').addEventListener('click', resetScore);
    
    renderAll();
})();