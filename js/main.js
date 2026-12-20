document.addEventListener("DOMContentLoaded",()=>{
  "use strict";

  const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;


  /* Theme: light / dark (saved choice, otherwise follows the system) */
  const root=document.documentElement;
  const sysDark=window.matchMedia("(prefers-color-scheme: dark)");
  const isDark=()=>{const t=root.getAttribute("data-theme");return t?t==="dark":sysDark.matches};
  const themeBtn=document.getElementById("theme-toggle");
  const syncRobot=()=>{
    const msg={ccircTheme:isDark()?"dark":"light"};
    document.querySelectorAll("iframe[src$='robot.html']").forEach(f=>{try{f.contentWindow.postMessage(msg,"*")}catch(e){}});
  };
  const applyThemeUI=()=>{
    const d=isDark();
    document.querySelectorAll('meta[name="theme-color"]').forEach(m=>{m.removeAttribute("media");m.setAttribute("content",d?"#10182b":"#e9eef5")});
    if(themeBtn){
      themeBtn.setAttribute("aria-pressed",String(d));
      themeBtn.querySelector(".ti").textContent=d?"☀":"☾";
      themeBtn.querySelector(".tl").textContent=d?"淺色":"深色";
    }
    syncRobot();
    window.dispatchEvent(new Event("ccirc-theme"));
  };
  if(themeBtn){
    themeBtn.addEventListener("click",()=>{
      const next=isDark()?"light":"dark";
      root.setAttribute("data-theme",next);
      try{localStorage.setItem("ccirc-theme",next)}catch(e){}
      applyThemeUI();
    });
  }
  sysDark.addEventListener?.("change",()=>{if(!root.getAttribute("data-theme"))applyThemeUI()});
  document.querySelectorAll("iframe[src$='robot.html']").forEach(f=>f.addEventListener("load",syncRobot));
  applyThemeUI();

  /* Active page in the sidebar file tree (HTML already sets it; this is a safety net) */
  const normalizePath=(value)=>{
    const path=(value||"/").split("?")[0].split("#")[0].replace(/\/+/g,"/");
    if(path.endsWith("/index.html")) return path.slice(0,-10)+"/";
    if(path.endsWith(".html")) return path.slice(0,-5);
    return path.endsWith("/")?path:path+"/";
  };
  const tree=[...document.querySelectorAll(".tree a")];
  if(tree.length&&!tree.some(a=>a.getAttribute("aria-current")==="page")){
    const current=normalizePath(location.pathname);
    tree.forEach(a=>{
      const href=normalizePath(new URL(a.getAttribute("href")||"/",location.href).pathname);
      if(href===current)a.setAttribute("aria-current","page");
    });
  }

  /* Keep the active file visible when the tree scrolls horizontally on mobile */
  const active=document.querySelector('.tree a[aria-current="page"]');
  if(active&&active.scrollIntoView){
    const nav=active.closest(".tree");
    if(nav&&nav.scrollWidth>nav.clientWidth){
      nav.scrollLeft=active.offsetLeft-nav.clientWidth/2+active.clientWidth/2;
    }
  }

  /* Back to top */
  const topButton=document.createElement("button");
  topButton.type="button";
  topButton.className="back-to-top";
  topButton.setAttribute("aria-label","回到頁面頂端");
  topButton.textContent="↑";
  document.body.appendChild(topButton);
  const syncTop=()=>topButton.classList.toggle("is-visible",window.scrollY>480);
  window.addEventListener("scroll",syncTop,{passive:true});
  syncTop();
  topButton.addEventListener("click",()=>window.scrollTo({top:0,behavior:reduce?"auto":"smooth"}));

  /* ASCII animated background */
  (()=>{
    const canvas=document.createElement("canvas");
    canvas.className="ascii-bg";
    canvas.setAttribute("aria-hidden","true");
    document.body.prepend(canvas);
    const ctx=canvas.getContext("2d");
    if(!ctx)return;

    const RAMP=[" ",".",":","-","+","*","0","1","#"];
    const CELL_W=11,CELL_H=18,FONT=14;
    let cols=0,rows=0,dpr=1,color="20,33,61",raf=0,last=0;
    const mouse={x:-9999,y:-9999,on:false};

    const readColor=()=>{
      const v=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
      const m=/^#([0-9a-f]{6})$/i.exec(v);
      if(m){const n=parseInt(m[1],16);color=[(n>>16)&255,(n>>8)&255,n&255].join(",");}
    };
    function draw(now){
      const t=now/1000*0.4; /* slower animation */
      ctx.clearRect(0,0,canvas.width/dpr,canvas.height/dpr);
      const alphaMax=isDark()?0.2:0.17;
      for(let y=0;y<rows;y++){
        for(let x=0;x<cols;x++){
          let v=Math.sin(x*0.11+t*0.9)+Math.sin(y*0.16-t*0.7)+Math.sin((x+y)*0.07+t*0.5)+Math.sin(Math.hypot(x-cols*0.5,(y-rows*0.5)*1.6)*0.12-t*1.1);
          v=(v+4)/8;
          if(mouse.on){
            const dx=x*CELL_W-mouse.x,dy=y*CELL_H-mouse.y,d=Math.hypot(dx,dy);
            if(d<170)v+=(1-d/170)*0.45*(0.6+0.4*Math.sin(t*6-d*0.05));
          }
          v=Math.max(0,Math.min(1,v));
          const i=Math.floor(v*(RAMP.length-1));
          if(i===0)continue;
          ctx.fillStyle="rgba("+color+","+(alphaMax*(0.35+0.65*v)).toFixed(3)+")";
          ctx.fillText(RAMP[i],x*CELL_W,y*CELL_H);
        }
      }
    }
    const resize=()=>{
      dpr=Math.min(window.devicePixelRatio||1,2);
      const w=window.innerWidth,h=window.innerHeight;
      canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
      canvas.style.width=w+"px";canvas.style.height=h+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
      cols=Math.ceil(w/CELL_W);rows=Math.ceil(h/CELL_H);
      ctx.font=FONT+"px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
      ctx.textBaseline="top";
      draw(performance.now());
    };
    const loop=(now)=>{
      raf=requestAnimationFrame(loop);
      if(now-last<66)return; /* ~15fps keeps it light */
      last=now;draw(now);
    };
    const start=()=>{if(!raf&&!reduce)raf=requestAnimationFrame(loop)};
    const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0}};

    readColor();resize();
    window.addEventListener("resize",resize,{passive:true});
    window.addEventListener("pointermove",e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true},{passive:true});
    document.addEventListener("pointerleave",()=>{mouse.on=false});
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    window.addEventListener("ccirc-theme",()=>{readColor();draw(performance.now())});
    start();
  })();
});
