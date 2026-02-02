(function(){
  const playground = document.getElementById('playground');
  const yes = document.getElementById('yes');
  const no = document.getElementById('no');

  let yesScale = 1;
  let noScale = 1;

  function placeInitial() {
    const rect = playground.getBoundingClientRect();
    // center-ish positions
    setButtonAt(yes, rect.width * 0.35 - yes.offsetWidth / 2, rect.height * 0.35 - yes.offsetHeight / 2);
    setButtonAt(no, rect.width * 0.65 - no.offsetWidth / 2, rect.height * 0.65 - no.offsetHeight / 2);
  }

  function setButtonAt(el, left, top){
    // clamp inside playground
    const rect = playground.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    left = Math.max(6, Math.min(rect.width - w - 6, left));
    top  = Math.max(6, Math.min(rect.height - h - 6, top));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function onPointerMove(e){
    const rect = playground.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Yes grows on any cursor movement
    yesScale = Math.min(2.0, yesScale + 0.04);
    yes.style.transform = `scale(${yesScale})`;

    // No moves away from the cursor and shrinks
    const noRect = no.getBoundingClientRect();
    const noCenterX = (noRect.left - rect.left) + noRect.width / 2;
    const noCenterY = (noRect.top  - rect.top)  + noRect.height / 2;

    let dx = noCenterX - x;
    let dy = noCenterY - y;
    let dist = Math.hypot(dx, dy);
    if(dist < 1){
      // avoid zero division: nudge randomly
      dx = (Math.random() - 0.5) * 2;
      dy = (Math.random() - 0.5) * 2;
      dist = Math.hypot(dx,dy);
    }

    const push = Math.min(160, 220 / Math.max(8, dist));
    const nx = noCenterX + (dx / dist) * push;
    const ny = noCenterY + (dy / dist) * push;

    setButtonAt(no, nx - noRect.width/2, ny - noRect.height/2);

    noScale = Math.max(0.6, noScale - 0.03);
    no.style.transform = `scale(${noScale})`;
  }

  // animate loop to decay scales smoothly
  function rafLoop(){
    // decay yes towards 1
    yesScale += (1 - yesScale) * 0.08;
    if(Math.abs(yesScale - 1) < 0.002) yesScale = 1;
    yes.style.transform = `scale(${yesScale})`;

    // gently restore no size
    noScale += (1 - noScale) * 0.06;
    if(Math.abs(noScale - 1) < 0.002) noScale = 1;
    no.style.transform = `scale(${noScale})`;

    requestAnimationFrame(rafLoop);
  }

  // Keep buttons inside if the window resizes
  function onResize(){
    const rect = playground.getBoundingClientRect();
    // ensure current positions are clamped
    setButtonAt(yes, parseFloat(yes.style.left || 0), parseFloat(yes.style.top || 0));
    setButtonAt(no, parseFloat(no.style.left || 0), parseFloat(no.style.top || 0));
  }

  // small interaction: if user manages to click "No", gently bounce it away
  no.addEventListener('mouseenter', (e)=>{
    // tiny nudge
    const rect = playground.getBoundingClientRect();
    const noRect = no.getBoundingClientRect();
    const cx = (noRect.left - rect.left) + noRect.width / 2;
    const cy = (noRect.top - rect.top)  + noRect.height / 2;
    const nx = Math.random() < 0.5 ? cx + 80 : cx - 80;
    const ny = Math.random() < 0.5 ? cy + 40 : cy - 40;
    setButtonAt(no, nx - noRect.width/2, ny - noRect.height/2);
  });

  yes.addEventListener('click', ()=>{
    yes.style.transition = 'transform 250ms ease, box-shadow 250ms ease';
    yes.style.transform = 'scale(1.25)';
    yes.style.boxShadow = '0 10px 30px rgba(255,59,107,0.28)';
    setTimeout(()=>{
      yes.style.transform = 'scale(1)';
      yes.style.boxShadow = '';
      alert('She said yes! 💖');
    }, 500);
  });

  // initialize
  window.addEventListener('load', ()=>{
    placeInitial();
    rafLoop();
  });
  window.addEventListener('resize', onResize);
  playground.addEventListener('pointermove', onPointerMove);
  // also move if user moves anywhere on the page
  document.addEventListener('pointermove', (e)=>{
    // only respond if pointer is inside playground
    const rect = playground.getBoundingClientRect();
    if(e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom){
      onPointerMove(e);
    }
  });

})();
