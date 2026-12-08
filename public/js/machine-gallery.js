(() => {
  const track=document.querySelector('.machine-track'), section=track.closest('section'), cursor=section.querySelector('.drag-cursor');
  let start=null, left=0, dragged=false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const story = document.querySelector('.material-story');
  let previous = 0, fraction = 0, direction = 1;
  function animate(now) {
    const seconds = Math.min((now - previous) / 1000, .06);
    previous = now;
    if (!document.hidden && !reduced.matches) {
      const bounds = section.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight && start === null && !track.matches(':hover,:focus-within,:active')) {
        fraction += seconds * 34;
        const distance = Math.floor(fraction);
        fraction -= distance;
        if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 1) direction = -1;
        if (track.scrollLeft <= 0) direction = 1;
        track.scrollLeft += distance * direction;
      }
      const rect = story.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - rect.top - rect.height / 2) / innerHeight));
      story.style.setProperty('--photo-y', progress * 40 + 'px');
      story.style.setProperty('--panel-y', progress * -52 + 'px');
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;start=e.clientX;left=track.scrollLeft;dragged=false;});
  track.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    section.classList.add('tracking');cursor.style.transform='translate('+ (e.clientX-33)+'px,'+(e.clientY-33)+'px)';
    if(start===null||!e.buttons)return;
    if(Math.abs(e.clientX-start)>4){dragged=true;track.setPointerCapture(e.pointerId);}
    if(dragged)track.scrollLeft=left+start-e.clientX;
  });
  window.addEventListener('pointerup',()=>{start=null;setTimeout(()=>dragged=false,0);});
  track.addEventListener('pointercancel',()=>{start=null;dragged=false;section.classList.remove('tracking');});
  track.addEventListener('pointerleave',()=>section.classList.remove('tracking'));
  track.addEventListener('click',e=>{if(dragged)e.preventDefault();},true);
  track.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?track.clientWidth:1);
    if((delta>0&&track.scrollLeft<track.scrollWidth-track.clientWidth-1)||(delta<0&&track.scrollLeft>1)){
      e.preventDefault();track.scrollLeft+=delta;
    }
  },{passive:false});
})();
