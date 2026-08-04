const socket = io();
let currentRoom = null;
let playerId = null;
let character = null;

const $ = (id) => document.getElementById(id);
const screens = ['welcome', 'lobby', 'game'];
function showScreen(id){ screens.forEach(s => $(s).classList.toggle('active', s === id)); }
function toast(text){ const el=$('toast'); el.textContent=text; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),1800); }
function nameValue(){ return $('playerName').value.trim(); }

function enterRoom(response){
  if(!response.ok){ $('entryError').textContent=response.error; return; }
  currentRoom=response.room; playerId=response.playerId;
  localStorage.setItem('bunkerName', nameValue());
  $('entryError').textContent='';
  renderLobby(currentRoom);
  showScreen('lobby');
}

$('playerName').value=localStorage.getItem('bunkerName') || '';
$('roomCode').addEventListener('input',e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''));
$('createBtn').onclick=()=>socket.emit('room:create',{name:nameValue()},enterRoom);
$('joinBtn').onclick=()=>socket.emit('room:join',{name:nameValue(),code:$('roomCode').value},enterRoom);
$('roomCode').addEventListener('keydown',e=>{if(e.key==='Enter')$('joinBtn').click()});

$('copyCode').onclick=async()=>{
  if(!currentRoom) return;
  try{await navigator.clipboard.writeText(currentRoom.code);toast('Код комнаты скопирован');}
  catch{toast(`Код: ${currentRoom.code}`);}
};

$('startBtn').onclick=()=>socket.emit('game:start',{},res=>{
  $('lobbyError').textContent=res.ok?'':res.error;
});
$('restartBtn').onclick=()=>socket.emit('game:restart',{},res=>{
  if(!res.ok) toast(res.error);
});

function playerRow(player, hostId){
  return `<div class="player-row"><div class="player-name"><span class="player-dot"></span>${escapeHtml(player.name)}${player.id===playerId?' (ты)':''}</div>${player.id===hostId?'<span class="host-badge">ВЕДУЩИЙ</span>':''}</div>`;
}

function renderLobby(room){
  currentRoom=room;
  $('copyCode').textContent=room.code;
  $('playerCount').textContent=room.players.length;
  $('playersList').innerHTML=room.players.map(p=>playerRow(p,room.hostId)).join('');
  const isHost=room.hostId===playerId;
  $('startBtn').classList.toggle('hidden',!isHost);
  $('lobbyHint').classList.toggle('hidden',isHost);
}

function renderGame(room){
  currentRoom=room;
  $('gameCode').textContent=room.code;
  $('catastropheTitle').textContent=room.catastrophe.title;
  $('catastropheDescription').textContent=room.catastrophe.description;
  $('bunkerDescription').textContent=room.catastrophe.bunker;
  $('gamePlayers').innerHTML=room.players.map(p=>playerRow(p,room.hostId)).join('');
  $('restartBtn').classList.toggle('hidden',room.hostId!==playerId);
  $('cardNumber').textContent='#'+String(Math.floor(Math.random()*9999)).padStart(4,'0');
  if(character) renderCharacter(character);
  showScreen('game');
}

function renderCharacter(c){
  $('charIdentity').textContent=`${c.gender}, ${c.age} лет`;
  const fields=[
    ['ПРОФЕССИЯ',c.profession],['ЗДОРОВЬЕ',c.health],['ХОББИ',c.hobby],
    ['БАГАЖ',c.baggage],['ФАКТ',c.fact],['ЧЕРТА',c.trait],['ДЕТОРОЖДЕНИЕ',c.childfree]
  ];
  $('characterFields').innerHTML=fields.map(([k,v])=>`<div class="field"><small>${k}</small><p>${escapeHtml(v)}</p></div>`).join('');
}

function escapeHtml(value){
  return String(value).replace(/[&<>'"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[ch]));
}

socket.on('room:update',room=>{
  currentRoom=room;
  if(room.started) renderGame(room); else renderLobby(room);
});
socket.on('game:character',data=>{character=data;renderCharacter(data);});
socket.on('game:started',room=>renderGame(room));
socket.on('game:reset',room=>{character=null;renderLobby(room);showScreen('lobby');toast('Комната готова к новой игре');});
socket.on('disconnect',()=>toast('Соединение с сервером потеряно'));
