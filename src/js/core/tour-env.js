/* Изолированная демонстрация: не читает и не пишет настройки рабочего окна. */
const KAG_PREVIEW_BUILD=false;
const KAG_TOUR_DEMO=window!==window.top&&/^#kag-demo:(start|bif|ribbon):[a-f0-9]+:(auto|[0-9.]+)$/.test(location.hash);
if(KAG_TOUR_DEMO){
 const makeStorage=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,
  getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear()}};
 Object.defineProperty(window,'localStorage',{value:makeStorage()});Object.defineProperty(window,'sessionStorage',{value:makeStorage()});
 const z=location.hash.split(':')[3];if(+z>=.5&&+z<=3)localStorage.setItem('kagZoom',z);
 document.documentElement.classList.add('kt-demo');
}
