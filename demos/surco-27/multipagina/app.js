(() => {
  "use strict";
  const $=id=>document.getElementById(id), nav=$("menu");
  const menu=document.querySelector(".menu-toggle"), args=new URLSearchParams(location.search);
  const people={lina:"Lina Sol",nico:"Nico Ferrer",vera:"Vera Imai"};
  const references={
    "Botánica fina":["Línea fina","lina"],"Espalda en negro":["Blackwork","nico"],"Dragón en tinta":["Japonés","vera"],
    "Ornamento de mano":["Ornamental","nico"],"Manga de escamas":["Japonés","vera"],"Flores en proceso":["Línea fina","lina"]
  };
  function setMenu(open){
    nav.classList.toggle("open",open);
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");
    menu.textContent=open?"×":"☰";
  }
  menu.addEventListener("click",()=>setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click",event=>{if(event.target.closest("a"))setMenu(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);menu.focus();}});
  $("credit-open").addEventListener("click",()=>$("credit-dialog").showModal());
  document.querySelectorAll("[data-close]").forEach(button=>button.addEventListener("click",()=>button.closest("dialog").close()));

  const pieces=[...document.querySelectorAll(".piece")], filters=[...document.querySelectorAll("[data-filter]")];
  const artists=$("artist-filter"), light=$("photo-dialog");
  const optionalName=id=>Object.hasOwn(people,id)?people[id]:"";
  const visiblePieces=()=>pieces.filter(piece=>!piece.hidden);
  let style="", current=null;
  if(artists){
    function update(){
      filters.forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.filter===style)));
      pieces.forEach(piece=>piece.hidden=Boolean((style&&piece.dataset.style!==style)||
        (artists.value&&piece.dataset.artist!==artists.value)));
      const count=visiblePieces().length;
      $("count").textContent=count===1?"1 pieza":count+" piezas";
      $("empty").hidden=count>0;
    }
    filters.forEach(button=>button.addEventListener("click",()=>{style=button.dataset.filter;update();}));
    artists.addEventListener("change",update);
    $("reset").addEventListener("click",()=>{style="";artists.value="";update();filters[0].focus();});
    if(optionalName(args.get("artista")))artists.value=args.get("artista");
    update();
  }
  if(light){
    function show(piece){
      current=piece;
      const image=piece.querySelector("img"), preview=$("photo-img");
      preview.src=image.src;preview.alt=image.alt;
      $("photo-title").textContent=piece.dataset.title;$("photo-style").textContent=piece.dataset.style;
      $("photo-prev").disabled=$("photo-next").disabled=visiblePieces().length<2;
      if(!light.open)light.showModal();
    }
    function step(delta){
      const list=visiblePieces(), i=list.indexOf(current);
      if(i>=0&&list.length>1)show(list.at((i+delta+list.length)%list.length));
    }
    pieces.forEach(piece=>piece.addEventListener("click",()=>show(piece)));
    $("photo-prev").addEventListener("click",()=>step(-1));$("photo-next").addEventListener("click",()=>step(1));
    light.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")step(e.key==="ArrowLeft"?-1:1);});
    $("photo-book").addEventListener("click",()=>{
      if(current)location.href="reservas.html?"+new URLSearchParams({artista:current.dataset.artist,
        estilo:current.dataset.style,pieza:current.dataset.title});
    });
  }
  if($("booking")){
    const styleField=$("style-book"), artistField=$("artist-book");
    const id=args.get("artista"), candidate=args.get("estilo"), piece=args.get("pieza");
    let reference=Object.hasOwn(references,piece)&&references[piece][0]===candidate&&references[piece][1]===id?piece:"";
    if(optionalName(id))artistField.value=optionalName(id);
    if(candidate&&[...styleField.options].some(opt=>opt.value===candidate))styleField.value=candidate;
    if(reference)$("inquiry-piece").textContent="Referencia elegida: "+reference+".";
    for(const field of [styleField,artistField])field.addEventListener("change",()=>{
      if(reference&&(references[reference][0]!==styleField.value||optionalName(references[reference][1])!==artistField.value)){
        reference="";$("inquiry-piece").textContent="Elige un estilo para preparar el mensaje.";
      }
    });
    $("booking").addEventListener("submit",e=>{
      e.preventDefault();
      const lines=["Hola, Surco 27. Quisiera consultar por un tatuaje.","","Estilo: "+styleField.value,"Artista: "+artistField.value];
      if($("area-book").value)lines.push("Zona: "+$("area-book").value);
      if(reference)lines.push("Referencia visual: "+reference);
      if($("idea-book").value.trim())lines.push("Idea: "+$("idea-book").value.trim());
      $("preview-text").value=lines.join("\n");$("copy-status").textContent="";$("message-dialog").showModal();
    });
    $("copy").addEventListener("click",async()=>{
      const box=$("preview-text");
      try{await navigator.clipboard.writeText(box.value);$("copy-status").textContent="Copiado.";}
      catch{box.focus();box.select();$("copy-status").textContent="Texto seleccionado. Usa Ctrl+C o el menú de copiar.";}
    });
  }
})();
