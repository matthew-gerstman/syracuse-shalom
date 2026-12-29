"use strict";
window.schoolExplorer = ({stage, D, camera, loadMap, paintGround, clamp}) => {
  const root = stage.closest(".school-explorer");
  const select = root.querySelector("select");
  const list = root.querySelector(".school-list");
  const campuses = root.querySelector(".campuses");
  const layer = root.querySelector(".school-labels");
  const regions = JSON.parse(root.querySelector("[data-districts]").textContent);
  const colors = [0,1,3,2,1,4,3,0,1,4,5,3,2,4,0,2,3,4,0];
  const map = loadMap({...D, regions: regions.map((r,i) => ({...r,kind:"district",tint:colors[i]}))});
  const v = camera(), ctx = stage.querySelector("canvas").getContext("2d");
  let active, focused, markers = [], drag, frame;
  const button = (text, cls, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.onclick = onClick;
    return b;
  };
  function fit() {
    v.measure();
    if (!active) {
      v.x = -3700; v.y = 300;
      v.k = Math.min(v.W / 43800, v.H / 32300);
    } else {
      const [l,b,r,t] = active.bounds;
      v.x = (l+r)/2; v.y = (t+b)/2;
      v.k = Math.min((v.W-70)/(r-l), (v.H-76)/(t-b), .35);
    }
    draw();
  }
  function focusSchool(i, fromMap) {
    focused = i;
    const [x,y] = active.schools[i].point;
    for (const [n,m] of markers.entries()) {
      m.el.setAttribute("aria-pressed", n === i);
      m.row.setAttribute("aria-pressed", n === i);
    }
    if (fromMap) {
      const row = markers[i].row;
      list.scrollTop = row.offsetTop - list.offsetTop - 90;
      if (matchMedia("(max-width:760px)").matches) row.scrollIntoView({block:"nearest"});
    } else {
      v.x = x; v.y = y; v.k = Math.max(.22, v.k);
      if (matchMedia("(max-width:760px)").matches) stage.scrollIntoView({block:"nearest"});
    }
    draw();
  }
  function choose(name) {
    active = regions.find(d => d.name === name);
    focused = null;
    select.value = name || "";
    list.hidden = !active;
    layer.replaceChildren();
    campuses.replaceChildren();
    if (!active) {
      markers = regions.map(d => ({
        point:d.center, el:button(d.name.length > 14 ? d.name.replace("-", "-\n") : d.name,"district-name",()=>choose(d.name)),
      }));
    } else {
      list.querySelector("h2").textContent = name;
      const bounds = [...map.regions.find(r=>r.name===name).box];
      markers = active.schools.map(({name,address,point},i) => {
        bounds[0] = Math.min(bounds[0],point[0]);
        bounds[1] = Math.min(bounds[1],point[1]);
        bounds[2] = Math.max(bounds[2],point[0]);
        bounds[3] = Math.max(bounds[3],point[1]);
        const el = button(i+1,"campus-pin",()=>focusSchool(i,true));
        el.title = name;
        el.setAttribute("aria-label",name);
        const row = button("","",()=>focusSchool(i,false));
        const number = document.createElement("b"), street = document.createElement("small");
        number.textContent = i+1;
        street.textContent = address;
        row.append(number,name,street);
        campuses.append(row);
        return {point,el,row};
      });
      active.bounds = bounds;
      list.scrollTop = 0;
    }
    if (!active) markers.forEach((m,i) => m.el.setAttribute("aria-label",regions[i].name));
    layer.append(...markers.map(m=>m.el));
    fit();
  }
  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      paintGround(ctx,v,map,{hood: active ? .21 : .72,streets:.22,freewayAlpha:.52});
      if (active) {
        const shape = map.regions.find(r=>r.name===active.name);
        ctx.fillStyle = "#47987549";
        ctx.fill(shape.path,"evenodd");
        ctx.strokeStyle = "#16513c";
        ctx.lineWidth = 2.6/v.k;
        ctx.stroke(shape.path);
      }
      v.screen(ctx);
      const used = [];
      const order = [...markers];
      if (focused !== null) order.unshift(...order.splice(focused,1));
      for (const {el,point} of order) {
        const x = v.sx(point[0]), y = v.sy(point[1]);
        el.hidden = false;
        const w = el.offsetWidth/2, h = el.offsetHeight/2;
        let a=x, b=y;
        const overlaps = () => used.some(q => Math.abs(q.a-a)<q.w+w+2 && Math.abs(q.b-b)<q.h+h+2);
        if (active) {
          // A displaced number gets a leader back to its precise campus.
          for (let j=0; j<360 && overlaps(); j++) {
            const radius = 34 + Math.floor(j/12)*15;
            a = x+radius*Math.cos(j*2.4);
            b = y+radius*Math.sin(j*2.4);
            if (a<w || b<h || a>v.W-w || b>v.H-h) { a=x; b=y; }
          }
          ctx.strokeStyle="#123b31"; ctx.lineWidth=1.4;
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(a,b); ctx.stroke();
          ctx.fillStyle="#123b31"; ctx.beginPath(); ctx.arc(x,y,3,0,2*Math.PI); ctx.fill();
        } else if (overlaps() || a<w || a>v.W-w || b<h || b>v.H-h) {
          el.hidden = true;
          continue;
        }
        used.push({a,b,w,h});
        el.style.left = a+"px";
        el.style.top = b+"px";
      }
    });
  }
  select.onchange = () => choose(select.value);
  list.querySelector(".all-districts").onclick = () => choose();
  for (const b of stage.querySelectorAll("[data-z]")) b.onclick = () => {
    const step = Number(b.dataset.z);
    if (!step) return choose();
    v.k = clamp(v.k * Math.pow(1.55,step), Math.min(v.W/65000,v.H/60000),1);
    draw();
  };
  stage.addEventListener("pointerdown",e=>{
    if (e.target.closest("button") || e.button!==0) return;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,cx:v.x,cy:v.y};
  });
  stage.addEventListener("pointermove",e=>{
    if (!drag) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (Math.hypot(dx,dy)<5) return;
    drag.moved=true;
    v.x=clamp(drag.cx-dx/v.k,-35000,30000);
    v.y=clamp(drag.cy+dy/v.k,-37000,42000);
    draw();
  });
  stage.addEventListener("pointercancel",()=>drag=null);
  stage.addEventListener("pointerup",e=>{
    if (drag && !drag.moved) {
      const rect=stage.getBoundingClientRect();
      const d=map.regionAt(v.wx(e.clientX-rect.left),v.wy(e.clientY-rect.top));
      if (d) choose(d.name);
    }
    drag=null;
  });
  stage.onkeydown=e=>{
    if(e.key==="Escape") return choose();
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key];
    if (!delta) return;
    e.preventDefault();
    v.x+=delta[0]*90/v.k;
    v.y+=delta[1]*90/v.k;
    draw();
  };
  choose();
  new ResizeObserver(()=>{ if(stage.clientWidth!==v.W || stage.clientHeight!==v.H) fit(); }).observe(stage);
  map.relief.decode().then(draw,draw);
  stage.classList.add("ready");
};
