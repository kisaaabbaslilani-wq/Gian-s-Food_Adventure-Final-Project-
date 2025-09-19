let player = '',   // this will be the player's name 
  level = 1,         // we are starting at level 1
  score = 0,         // Here is the number of food items caught 
  misses = 0,        // Here is the number of food items missed
  gianpercent = 12;   //This is gian's initial width (12% of game area)

let maxgianpercent = 25;  // this is the maximum size gian can grow to

// These are the control variables for gian's food adventure game 
let spawnerid,  // this stores the id for the food spawning interval
  fallintervals = [];  // this holds the intervals for the falling food  

// These are the screens used in the game 
let screens = ["introduction", "nameofplayer", "rules", "level", "gameintro", "final"];

// Here we are grabbing DOM elements
let scoreboard = document.getElementById("scoreboard");
let gamearea = document.getElementById("gamearea");
let gian = document.getElementById("gian");
let messageel = document.getElementById("message");
let backgroundmusic = document.getElementById("backgroundmusic");

// This is the function to go to name input screen
function gotonamescreen() {
  showscreen("nameofplayer");
}

// This is the function to handle name submission
function submitname() {
  nameinput();
}

// This is the function to go to the level information screen
function continuetolevelinfo() {
  levelinformation();
}

// This is the function to start level
function startlevelbtn() {
  startlevel();
}

// This is the function to restart the whole game 
function restartgame() {
  restartall();
}
//here we are using add event listener
document.getElementById("btn-next").addEventListener("click", gotonamescreen);
document.getElementById("btn-submit").addEventListener("click", submitname);
document.getElementById("btn-continue").addEventListener("click", continuetolevelinfo);
document.getElementById("btn-startlevel").addEventListener("click", startlevelbtn);
document.getElementById("btn-restart").addEventListener("click", restartgame);

// This is the function for playing background music
function playmusic() {
  backgroundmusic.currentTime = 0;
  backgroundmusic.play();
}

// This is the function to stop background music 
function stopmusic() {
  backgroundmusic.pause();
  backgroundmusic.currentTime = 0;
}

// This is the function to show only one screen at a time
function showscreen(id) {
  screens.forEach(s => document.getElementById(s).classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// This is the function to handle name input, store it and move to rules screen
function nameinput() {
  let val = document.getElementById("playername").value.trim();
  if (!val) return alert("enter your name!");  // alert if empty, because player's name is required
  player = val;  // here we store the player's name
  showscreen("rules");  // move to the rules screen
}

// This is the function to show level number and information
function levelinformation() {
  document.getElementById("levellabel").textContent = `level ${level}`;
  document.getElementById("leveldescription").textContent = "catch food! speed increases each level.";
  showscreen("level");  // this shows the level screen  
}

//  This is the function to start the game
function startlevel() {
  score = 0;
  misses = 0;
  gianpercent = 12;
  gian.style.width = gianpercent + "%";
  updatescoreboard();
  messageel.textContent = "";
  showscreen("gameintro");  // this shows the game screen
  playmusic();  // this starts the background music
  startgameloop();  // this starts the food spawning loop
}
//  This is the function to start the game loop - spawn food at intervals
function startgameloop() {
  clearInterval(spawnerid);
  fallintervals.forEach(clearInterval);
  fallintervals = [];

  // here we define fall speeds based on the level
  let speeds = { 1: 8, 2: 12, 3: 16 };
  let speed = speeds[level] || 8;

  // this spawns food every 800ms
  spawnerid = setInterval(() => createfood(speed), 800);
}

//  This is the function to create one food item and make it fall 
function createfood(speed) {
  let food = document.createElement("div");
  food.className = "food";

  //here is how it randomly chooses burger or pizza
  food.style.backgroundImage = Math.random() < 0.5 ? "url('images/burger.png')" : "url('images/pizza.png')";

  // this sets the food size and position 
  let size = gamearea.clientWidth * 0.07;
  food.style.width = size + "px";
  food.style.left = Math.random() * (gamearea.clientWidth - size) + "px";
  gamearea.appendChild(food);

  // here is how we make the food fall 
  let fallid = setInterval(() => {
    if (!gamearea.contains(food)) return;

    food.style.top = (parseFloat(food.style.top || 0) + speed) + "px";

    // if food reaches bottom/doesnt get caught
    if (parseFloat(food.style.top) > gamearea.clientHeight - 30) {
      misses++;
      updatescoreboard();
      food.remove();
      clearInterval(fallid);

      if (misses > 5) endlevel(false);  // the game ends,at more than 5 misses
    }
    // if food collides with gian / gian catches it
    if (collides(food, gian)) {
      handlecatch();
      food.remove();
      clearInterval(fallid);
    }
  }, 25);  // this moves food every 25ms

  fallintervals.push(fallid);  // this keeps track of falling intervals
}
//  This is the function to check if two elements are overlapping 
function collides(a, b) {
  let A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
  return A.bottom > B.top && A.left < B.right && A.right > B.left;
}

//  This is the function for when the player catches a food item
function handlecatch() {
  score++;
  gianpercent = Math.min(maxgianpercent, gianpercent + 1.5);
  gian.style.width = gianpercent + "%";
  updatescoreboard();

  // if player scores 10, they pass the level
  if (score >= 10) endlevel(true);
}

// This is the function to show updated score and other information at the top of the screen
function updatescoreboard() {
  scoreboard.textContent = `player: ${player} | level: ${level} | score: ${score} | missed: ${misses}`;
}

//  This is the function to end the level - either won or lost 
function endlevel(win) {
  clearInterval(spawnerid);
  fallintervals.forEach(clearInterval);
  document.querySelectorAll(".food").forEach(f => f.remove());  // this removes all food items from the screen 
  stopmusic();

  if (win) {
    if (level < 3) {
      messageel.textContent = `level ${level} complete!`;
      level++;
      setTimeout(levelinformation, 1000);
    }
    else showfinal(true, "you completed all 3 levels!");
  } else showfinal(false, "too many misses!");
}

//  This is the function that shows the final screen with you win or game over message
function showfinal(win, msg) {
  stopmusic();
  document.getElementById("finalheader").textContent = win ? "you win!" : "game over";
  document.getElementById("finalresult").textContent = msg;
  showscreen("final");
}

//  This is the function to restart the game from the beginning
function restartall() {
  level = 1;
  score = 0;
  misses = 0;
  player = "";
  document.getElementById("playername").value = "";
  showscreen("introduction");  // this takes us back to the introduction screen
}

// player moves gian left or right using arrow keys
document.addEventListener("keydown", e => {
  // and it only works if we're on the gameplay screen
  if (!document.getElementById("gameintro").classList.contains("active")) return;

  let step = gamearea.clientWidth * 0.06;  // this shows how much gian moves per press
  let left = gian.offsetLeft, maxleft = gamearea.clientWidth - gian.clientWidth;

  if (e.key === "ArrowLeft") {
    // it moves gian left 
    left = Math.max(0, left - step);
  } else if (e.key === "ArrowRight") {
    // it moves gian right 
    left = Math.min(maxleft, left + step);
  } else {
    // using any other key is not allowed
    alert("wrong key! use the left or right arrow keys to move gian.");
  }

  gian.style.left = left + "px";  // this updates gian's position 
});
