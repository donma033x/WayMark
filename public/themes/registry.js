/* Add an original theme's stylesheet in index.html and register its id here. */
(() => {
  const themes = [
    {id:'forest',name:'松林',description:'原有的绿色指南针风格',hero:'/orbit.svg'},
    {id:'dawn',name:'曙光',description:'黑白目录，带一点暖橙',hero:'/themes/dawn-horizon.svg'},
  ];
  const modes = ['auto','light','dark'];
  const root = document.documentElement;
  function apply(id, mode, save=false){
    const entry=themes.find(x=>x.id===id)??themes[0];
    const appearance=modes.includes(mode)?mode:'auto';
    root.dataset.themePack=entry.id;root.dataset.theme=appearance;
    if(save){try{localStorage.setItem('waymark-theme-pack',entry.id);localStorage.setItem('waymark-theme',appearance);}catch{}}
    return entry;
  }
  let pack, mode;
  try{pack=localStorage.getItem('waymark-theme-pack');mode=localStorage.getItem('waymark-theme');if(localStorage.getItem('waymark-reduced-motion')==='yes')root.dataset.motion='reduce';}catch{}
  apply(pack,mode);
  window.WaymarkThemes={catalog:themes,apply};
})();
