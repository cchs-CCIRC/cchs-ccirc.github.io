(()=>{
  "use strict";
  const tabs=document.getElementById("stage-tabs");
  const panels=[...document.querySelectorAll("#stage-panels .panel")];
  if(!tabs||!panels.length)return;

  document.documentElement.classList.add("js");

  const buttons=panels.map((panel,i)=>{
    const b=document.createElement("button");
    b.type="button";
    b.id="tab-"+panel.id;
    b.setAttribute("role","tab");
    b.setAttribute("aria-controls",panel.id);
    b.textContent=panel.dataset.file||("stage"+(i+1));
    b.addEventListener("click",()=>show(i,false));
    b.addEventListener("keydown",e=>{
      const k=e.key;
      if(k!=="ArrowDown"&&k!=="ArrowUp"&&k!=="ArrowLeft"&&k!=="ArrowRight")return;
      e.preventDefault();
      const dir=(k==="ArrowDown"||k==="ArrowRight")?1:-1;
      show((i+dir+panels.length)%panels.length,true);
    });
    tabs.appendChild(b);
    panel.setAttribute("aria-labelledby",b.id);
    return b;
  });

  function show(n,focus){
    buttons.forEach((b,j)=>{
      b.setAttribute("aria-selected",String(j===n));
      b.tabIndex=j===n?0:-1;
    });
    panels.forEach((p,j)=>{p.hidden=j!==n});
    if(focus)buttons[n].focus();
  }
  show(0,false);
})();
