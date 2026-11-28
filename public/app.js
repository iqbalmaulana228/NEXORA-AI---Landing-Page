import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValue } from "motion/react";
import Threads from "./threads.js";
import Orb from "./orb.js";

const c = React.createElement;
const M = motion;
const ease = [0.22, 1, 0.36, 1];

const iconPaths = {
  arrow:"M5 12h14M13 6l6 6-6 6", up:"M12 19V5m-7 7 7-7 7 7",
  spark:"M12 3l1.9 5.8L20 11l-6.1 2.1L12 19l-1.9-5.9L4 11l6.1-2.2L12 3z",
  pen:"M12 20h9M16.5 3.5a2.1 2.1 0 013 3L8 18l-4 1 1-4 11.5-11.5z",
  image:"M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4M14.5 8.5h.01",
  code:"m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12",
  audio:"M9 18V5l12-2v13M9 18c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2zm12-2c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2z",
  search:"M11 19a8 8 0 110-16 8 8 0 010 16zm10 2-4.4-4.4",
  flow:"M4 7h7m0 0-3-3m3 3-3 3m4 7h7m0 0-3-3m3 3-3 3",
  check:"m5 12 4 4L19 6", close:"M18 6 6 18M6 6l12 12",
  menu:"M4 7h16M4 12h16M4 17h16"
};

function Icon(p) {
  return c("svg",{width:p.size||16,height:p.size||16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},c("path",{d:iconPaths[p.name]||iconPaths.spark}));
}
function Fade(p) {
  return c(M.div,{className:p.className||"",initial:{opacity:0,y:p.y||28},whileInView:{opacity:1,y:0},viewport:{once:true,amount:.16},transition:{duration:.75,delay:p.delay||0,ease}},p.children);
}
function SplitText(p) {
  return c("span",{className:"split-line"},Array.from(p.text).map((ch,i)=>c(M.span,{key:i,className:"split-char",initial:{y:"115%",opacity:0,rotateX:-65},animate:{y:"0%",opacity:1,rotateX:0},transition:{duration:.72,delay:(p.delay||0)+i*.026,ease}},ch===" "?"\u00a0":ch)));
}
function TextLoop(p) {
  const [index,setIndex]=useState(0);
  useEffect(()=>{const id=window.setInterval(()=>setIndex(v=>(v+1)%p.words.length),2400);return()=>window.clearInterval(id);},[p.words]);
  return c("span",{className:"text-loop"},c(AnimatePresence,{mode:"wait"},c(M.span,{key:p.words[index],initial:{y:22,opacity:0,filter:"blur(8px)"},animate:{y:0,opacity:1,filter:"blur(0px)"},exit:{y:-22,opacity:0,filter:"blur(8px)"},transition:{duration:.42,ease}},p.words[index])));
}
function TextType(p) {
  const [wordIndex,setWordIndex]=useState(0);
  const [visible,setVisible]=useState(0);
  const words=p.words||[];
  const full=words[wordIndex]||"";
  useEffect(()=>{
    const id=window.setTimeout(()=>{
      if(visible<full.length)setVisible(v=>v+1);
      else {setWordIndex(v=>(v+1)%Math.max(words.length,1));setVisible(0);}
    },visible<full.length?(p.speed||42):(p.pause||1500));
    return()=>window.clearTimeout(id);
  },[visible,full,wordIndex,p.speed,p.pause]);
  return c("span",{className:"text-type", "aria-label":full},c("span",{"aria-hidden":"true"},full.slice(0,visible)),c("i",{className:"typing-caret","aria-hidden":"true"}));
}
function GradientText(p) {
  return c("span",{className:"gradient-text-live "+(p.className||"")},p.children);
}
function BlurText(p) {
  return c("span",{className:"blur-reveal"},String(p.text||"").split(" ").map((word,i)=>c(M.span,{key:i,initial:{opacity:.15,filter:"blur(10px)",y:10},whileInView:{opacity:1,filter:"blur(0px)",y:0},viewport:{once:true,amount:.45},transition:{duration:.7,delay:i*.055,ease}},word+" ")));
}
function CountUp(p) {
  const [value,setValue]=useState(0);
  const ref=useRef(null);
  useEffect(()=>{
    const node=ref.current;
    if(!node)return;
    let raf=0;
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      if(reduced){setValue(p.to);return;}
      const start=performance.now(),duration=p.duration||1350;
      const tick=now=>{
        const t=Math.min(1,(now-start)/duration);
        const eased=1-Math.pow(1-t,4);
        setValue(Math.round(p.to*eased));
        if(t<1)raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
    },{threshold:.45});
    observer.observe(node);
    return()=>{observer.disconnect();cancelAnimationFrame(raf);};
  },[p.to,p.duration]);
  return c("span",{ref,className:"count-up", "aria-label":String(p.to)},String(value).padStart(p.digits||2,"0"));
}
function CircularText(p) {
  const text=String(p.text||"NEXORA AI • THINK • CREATE • REPEAT •");
  const chars=Array.from(text);
  return c("div",{className:"circular-text-rb "+(p.className||""),style:{"--ring-size":(p.size||560)+"px"}, "aria-hidden":"true"},
    chars.map((ch,i)=>c("span",{key:i,style:{transform:"translate(-50%,-50%) rotate("+(i*360/chars.length)+"deg) translateY(-"+((p.size||560)*.46)+"px) rotate(90deg)"}},ch))
  );
}
function CursorAura() {
  const ref=useRef(null);
  useEffect(()=>{
    const node=ref.current;
    if(!node)return;
    const media=window.matchMedia?.("(hover: hover) and (pointer: fine)");
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if(!media?.matches||reduced)return;
    const hero=node.parentElement;
    let targetX=0,targetY=0,x=0,y=0,opacity=0,raf=0;
    const move=e=>{
      const r=hero.getBoundingClientRect();
      targetX=e.clientX-r.left;
      targetY=e.clientY-r.top;
      opacity=1;
      wake();
    };
    const leave=()=>{opacity=0;wake();};
    const frame=()=>{
      raf=0;
      x+=(targetX-x)*.13;
      y+=(targetY-y)*.13;
      const current=Number(node.dataset.opacity||0);
      const next=current+(opacity-current)*.12;
      node.dataset.opacity=String(next);
      node.style.transform="translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%)";
      node.style.opacity=String(next*.82);
      if(Math.abs(targetX-x)>.2||Math.abs(targetY-y)>.2||Math.abs(opacity-next)>.01)raf=requestAnimationFrame(frame);
    };
    const wake=()=>{if(!raf)raf=requestAnimationFrame(frame);};
    hero.addEventListener("pointermove",move,{passive:true});
    hero.addEventListener("pointerleave",leave,{passive:true});
    return()=>{cancelAnimationFrame(raf);hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",leave);};
  },[]);
  return c("div",{ref,className:"cursor-aura","aria-hidden":"true"});
}
function GooeyNav(p) {
  const active=Number.isInteger(p.activeIndex)?p.activeIndex:0;
  return c(React.Fragment,null,
    c("svg",{className:"gooey-filter-defs","aria-hidden":"true",focusable:"false"},c("defs",null,c("filter",{id:"nexora-goo"},c("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"5",result:"blur"}),c("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"goo"}),c("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})))),
    c("nav",{className:p.className||"nav-links","aria-label":"Navigasi utama"},
      c("div",{className:"gooey-nav-inner"},p.items.map(([label,href],i)=>c("a",{key:href,href,className:"gooey-link"+(active===i?" is-active":""),onClick:()=>p.onNavigate?.(i)},
        active===i?c(M.span,{layoutId:"nexora-nav-pill",className:"gooey-pill",transition:{type:"spring",stiffness:520,damping:34}}):null,
        c("span",{className:"gooey-link-label"},label)
      )))
    )
  );
}
function TiltedCard(p) {
  const x=useMotionValue(0),y=useMotionValue(0);
  const sx=useSpring(x,{stiffness:220,damping:24,mass:.5});
  const sy=useSpring(y,{stiffness:220,damping:24,mass:.5});
  const move=e=>{
    const r=e.currentTarget.getBoundingClientRect();
    x.set(-((e.clientY-r.top)/r.height-.5)*p.intensity||0);
    y.set(((e.clientX-r.left)/r.width-.5)*(p.intensity||7));
    p.onPointerMove?.(e);
  };
  const reset=()=>{x.set(0);y.set(0);};
  return c(M.div,{className:p.className||"tilted-card",style:{rotateX:sx,rotateY:sy,transformPerspective:950,transformStyle:"preserve-3d"},onPointerMove:move,onPointerLeave:reset},p.children);
}
function MagnetButton(p) {
  const x=useMotionValue(0),y=useMotionValue(0);
  const sx=useSpring(x,{stiffness:260,damping:18,mass:.35}),sy=useSpring(y,{stiffness:260,damping:18,mass:.35});
  const move=e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left-r.width/2)*.16);y.set((e.clientY-r.top-r.height/2)*.16);};
  const reset=()=>{x.set(0);y.set(0);};
  return c(M.a,{href:p.href||"#pricing",className:p.className||"button",style:{x:sx,y:sy},onPointerMove:move,onPointerLeave:reset},p.children);
}
function SpotlightCard(p) {
  const move=e=>{
    const r=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx",(e.clientX-r.left)+"px");
    e.currentTarget.style.setProperty("--my",(e.clientY-r.top)+"px");
  };
  return c(TiltedCard,{className:(p.className||"")+" spotlight-card",onPointerMove:move,intensity:6},
    c("span",{className:"spotlight-glare","aria-hidden":"true"}),
    p.children
  );
}
function ClickSpark() {
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas)return;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    const bursts=[];
    let raf=0;
    const resize=()=>{
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(window.innerWidth*dpr);
      canvas.height=Math.round(window.innerHeight*dpr);
      canvas.style.width=window.innerWidth+"px";
      canvas.style.height=window.innerHeight+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const draw=now=>{
      raf=0;
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      for(let i=bursts.length-1;i>=0;i--){
        const b=bursts[i],age=Math.min(1,(now-b.start)/360),fade=1-age;
        if(age>=1){bursts.splice(i,1);continue;}
        for(let n=0;n<8;n++){
          const angle=(Math.PI*2*n)/8+b.spin;
          const radius=7+age*22;
          const x=b.x+Math.cos(angle)*radius;
          const y=b.y+Math.sin(angle)*radius;
          ctx.beginPath();
          ctx.moveTo(b.x+Math.cos(angle)*4,b.y+Math.sin(angle)*4);
          ctx.lineTo(x,y);
          ctx.strokeStyle="rgba(183,157,255,"+(fade*.72)+")";
          ctx.lineWidth=1.5;
          ctx.lineCap="round";
          ctx.stroke();
        }
      }
      if(bursts.length)raf=requestAnimationFrame(draw);
    };
    const onClick=e=>{
      if(!e.target.closest("a,button"))return;
      bursts.push({x:e.clientX,y:e.clientY,start:performance.now(),spin:0});
      if(bursts.length>20)bursts.shift();
      if(!raf)raf=requestAnimationFrame(draw);
    };
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
    resize();
    window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("click",onClick,true);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);document.removeEventListener("click",onClick,true);};
  },[]);
  return c("canvas",{ref,className:"click-spark","aria-hidden":"true"});
}

const capabilities=[
  {title:"AI Writing",desc:"Susun ide, artikel, email, dan copywriting dengan alur kerja yang terasa natural.",icon:"pen"},
  {title:"AI Visual",desc:"Ubah deskripsi menjadi visual campaign, konsep produk, dan aset kreatif.",icon:"image"},
  {title:"AI Coding",desc:"Jelajahi ide teknis, pahami kode, dan percepat proses pengembangan.",icon:"code"},
  {title:"AI Audio",desc:"Eksplorasi suara, naskah audio, dan ide konten berbasis percakapan.",icon:"audio"},
  {title:"AI Research",desc:"Ringkas informasi panjang dan susun insight menjadi sesuatu yang jelas.",icon:"search"},
  {title:"AI Workflow",desc:"Rangkai pekerjaan berulang menjadi proses yang lebih konsisten.",icon:"flow"}
];
const plans=[
  {name:"Starter",monthly:"79.000",yearly:"63.000",desc:"Untuk mulai mengeksplorasi kemampuan AI.",features:["Akses tools AI utama","Workspace personal","Riwayat prompt","Dukungan komunitas"]},
  {name:"Creator",monthly:"149.000",yearly:"119.000",desc:"Untuk kreator yang ingin menjaga ritme produksi.",features:["Semua fitur Starter","Kapasitas penggunaan lebih besar","Template workflow kreatif","Prioritas pemrosesan"],featured:true},
  {name:"Studio",monthly:"329.000",yearly:"263.000",desc:"Untuk proyek dan alur kerja yang lebih intensif.",features:["Semua fitur Creator","Workspace multi-proyek","Pengaturan workflow lanjutan","Dukungan prioritas"]}
];
const faqs=[
  ["Apa itu NEXORA AI?","NEXORA AI adalah konsep ruang kerja AI terpadu yang menggabungkan alat bantu menulis, visual, coding, audio, riset, dan workflow dalam satu pengalaman."],
  ["Apakah saya perlu menguasai AI terlebih dahulu?","Tidak. Antarmuka dirancang agar kamu bisa mulai dari kebutuhan atau instruksi sederhana, lalu mengembangkan hasilnya secara bertahap."],
  ["Apakah paket dapat digunakan untuk kebutuhan tim?","Paket Studio dirancang sebagai opsi untuk alur kerja yang lebih intensif. Detail kapasitas, kolaborasi, dan lisensi dapat ditetapkan saat produk final diaktifkan."],
  ["Bagaimana proses pembelian dilakukan?","Pilih paket yang sesuai untuk menyiapkan ringkasan pilihan. Aktivasi dan pembayaran perlu dihubungkan ke kanal penjualan resmi sebelum website digunakan untuk transaksi."],
  ["Bisakah paket dibatalkan atau diubah?","Ketentuan perubahan paket, pembatalan, dan pengembalian dana perlu mengikuti kebijakan penjual yang nantinya ditampilkan pada proses checkout."]
];

function CapabilityCard(p) {
  const item=p.item;
  return c(SpotlightCard,{className:"cap-card"},
    c("div",{className:"cap-top"},c("span",{className:"cap-number"},"0"+(p.index+1)+" / NEXORA MODULE"),c("span",{className:"cap-icon"},c(Icon,{name:item.icon,size:19}))),
    c("div",{className:"cap-visual"},c("div",{className:"visual-ring"}),c("div",{className:"visual-core"})),
    c("div",{className:"cap-copy"},c("h3",null,item.title),c("p",null,item.desc),c("span",{className:"cap-arrow"},c(Icon,{name:"arrow"})))
  );
}

function App() {
  const [menuOpen,setMenuOpen]=useState(false);
  const [yearly,setYearly]=useState(false);
  const [openFaq,setOpenFaq]=useState(0);
  const [selectedPlan,setSelectedPlan]=useState(null);
  const [toast,setToast]=useState("");
  const [scrolled,setScrolled]=useState(false);
  const [showTop,setShowTop]=useState(false);
  const [activeNav,setActiveNav]=useState(0);
  const {scrollYProgress}=useScroll();
  const progress=useSpring(scrollYProgress,{stiffness:110,damping:28,restDelta:.001});

  useEffect(()=>{
    const onScroll=()=>{setScrolled(window.scrollY>18);setShowTop(window.scrollY>700);};
    window.addEventListener("scroll",onScroll,{passive:true});onScroll();
    return()=>window.removeEventListener("scroll",onScroll);
  },[]);
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(""),2800);return()=>window.clearTimeout(id);},[toast]);
  useEffect(()=>{
    const close=e=>{if(e.key==="Escape"){setSelectedPlan(null);setMenuOpen(false);}};
    window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);
  },[]);

  const priceFor=plan=>yearly?plan.yearly:plan.monthly;
  const navItems=[["Produk","#capabilities"],["Cara kerja","#workflow"],["Showcase","#showcase"],["Harga","#pricing"],["FAQ","#faq"]];
  useEffect(()=>{
    const targets=navItems.map(([,href])=>document.querySelector(href)).filter(Boolean);
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!visible)return;
      const index=navItems.findIndex(([,href])=>href==="#"+visible.target.id);
      if(index>=0)setActiveNav(index);
    },{rootMargin:"-24% 0px -58% 0px",threshold:[0,.15,.35,.6]});
    targets.forEach(target=>observer.observe(target));
    return()=>observer.disconnect();
  },[]);
  const copyPlan=async()=>{
    if(!selectedPlan)return;
    const detail=["Permintaan paket NEXORA AI","Paket: "+selectedPlan.name,"Harga referensi: Rp"+selectedPlan.price+" / bulan","Skema: tagihan "+selectedPlan.billing,"Mohon kirimkan informasi aktivasi dan metode pembayaran resmi."].join("\n");
    try{await navigator.clipboard.writeText(detail);setToast("Ringkasan paket berhasil disalin.");}
    catch{setToast("Clipboard tidak tersedia pada browser ini.");}
  };

  const nav=c("header",{className:"site-nav"+(scrolled?" scrolled":"")},
    c("div",{className:"nav-inner"},
      c("a",{className:"brand",href:"#top",onClick:()=>setMenuOpen(false),"aria-label":"NEXORA AI home"},c("span",{className:"brand-symbol"},"N"),c("span",null,"NEXORA",c("span",null,"AI"))),
      c(GooeyNav,{className:"nav-links"+(menuOpen?" open":""),items:navItems,activeIndex:activeNav,onNavigate:()=>setMenuOpen(false)}),
      c("div",{className:"nav-actions"},
        c("a",{className:"button secondary",href:"#workflow"},"Lihat cara kerja"),
        c(MagnetButton,{href:"#pricing",className:"button"},"Jelajahi paket ",c(Icon,{name:"arrow",size:14})),
        c("button",{className:"menu-toggle",onClick:()=>setMenuOpen(v=>!v),"aria-label":"Buka menu"},c(Icon,{name:menuOpen?"close":"menu",size:18}))
      )
    )
  );

  const hero=c("section",{className:"hero"},
    c("div",{className:"ambient"}),c("div",{className:"noise"}),c(CursorAura,null),
    c(Threads,{className:"hero-threads",color:[0.62,0.50,1],accentColor:[0.34,0.82,1],amplitude:1.9,distance:0.42,enableMouseInteraction:true,lineCount:96,thickness:0.6,softness:1.25,speed:0.42,waves:1.1,split:0.05,fray:0.55,angle:22,parting:0.62,taper:0.88,brightness:1.5,fade:0.06,opacity:0.58}),
    c("div",{className:"container hero-grid"},
      c("div",{className:"hero-copy"},
        c(Fade,{delay:.08},c("span",{className:"eyebrow"},c(TextType,{words:["AI WORKSPACE / BUILT FOR WHAT'S NEXT","INTELLIGENCE / IN YOUR FLOW","THINK · CREATE · BUILD"],speed:38,pause:1300}))),
        c("h1",null,
          c("span",{className:"line"},c(SplitText,{text:"Punya ide?",delay:.16})),
          c("span",{className:"line"},"Biarkan AI"),
          c("span",{className:"line"},c(GradientText,{className:"accent-text"},c(TextLoop,{words:["bekerja.","mencipta.","berkembang."]})))
        ),
        c(Fade,{delay:.45},
          c("p",null,"Satu ruang kerja untuk menulis, mencipta, menganalisis, dan mengubah ide menjadi aksi. Lebih sedikit pekerjaan repetitif. Lebih banyak ruang untuk hal besar."),
          c("div",{className:"hero-actions"},
            c(MagnetButton,{href:"#pricing",className:"button violet"},"Temukan paketmu ",c(Icon,{name:"arrow"})),
            c("a",{className:"text-link",href:"#capabilities"},"Jelajahi kemampuan ",c(Icon,{name:"arrow"}))
          ),
          c("div",{className:"hero-note"},c("span",{className:"tiny-dot"}),"ONE WORKSPACE · MULTIPLE POSSIBILITIES · NEXORA 01")
        )
      ),
      c("div",{className:"hero-stage","aria-label":"Animasi visual orb AI"},
        c("div",{className:"hero-orb-wrap"},
          c(CircularText,{className:"reactor-ring",text:"NEXORA AI • INTELLIGENCE IN MOTION • THINK • CREATE •",size:570}),
          c(Orb,{className:"hero-orb-react",colors:["#9c43fe","#4cc2e9","#101499"],hue:0,backgroundColor:"#08080c",size:1.08,glow:1.3,bleed:1.2,wobble:0.92,highlight:1.35,trail:1.2,tiltX:-10,tiltY:16,speed:0.72,hoverIntensity:1.35,rotateOnHover:true,forceHoverState:false,followCursor:true,clickPulse:true,intro:true,opacity:0.98,dpr:1.35}),
          c("div",{className:"orbit"},c("i",{className:"orbit-dot"})),
          c("div",{className:"orbit two"},c("i",{className:"orbit-dot"})),
          c("div",{className:"orbit three"})
        ),
        c(M.div,{className:"float-card top-card",animate:{y:[0,-9,0],rotate:[5,7,5]},transition:{duration:6,repeat:Infinity,ease:"easeInOut"}},
          c("span",{className:"mini-label"},"SYSTEM STATUS"),c("div",{className:"mini-row"},c("strong",null,"All systems ready"),c("span",{className:"pulse"})),c("div",{className:"mini-bar"},c("span"))
        ),
        c(M.div,{className:"float-card left-card",animate:{y:[0,10,0],rotate:[-7,-5,-7]},transition:{duration:7,repeat:Infinity,ease:"easeInOut"}},
          c("span",{className:"mini-label"},"CREATIVE ENGINE"),c("strong",{style:{marginTop:9}},"Ideas in motion"),c("div",{className:"avatar-stack"},c("i",null,"W"),c("i",null,"V"),c("i",null,"R"),c("i",null,"+"))
        ),
        c(M.div,{className:"float-card right-card",animate:{y:[0,-12,0],rotate:[4,2,4]},transition:{duration:5.5,repeat:Infinity,ease:"easeInOut"}},
          c("span",{className:"mini-label"},"WORKFLOW / 03"),c("strong",{style:{marginTop:8}},"From prompt to progress"),c("div",{className:"mini-bar"},c("span",{style:{width:"88%"}}))
        ),
        c("div",{className:"hero-coordinates"},"01. 02. 03. / THINK · CREATE · BUILD")
      )
    ),
    c("div",{className:"container hero-bottom"},c("div",{className:"hero-bottom-inner"},c("span",null,"INTELLIGENCE, IN YOUR FLOW"),c("span",{className:"scroll-cue"},"SCROLL TO EXPLORE ",c("span")),c("span",null,"EST. FOR THE NEXT MOVE")))
  );

  const tickerWords=["WRITE WITH INTENT","CREATE WITH VISION","RESEARCH WITH CLARITY","BUILD WITH CONFIDENCE","AUTOMATE THE ROUTINE"];
  const ticker=c("div",{className:"ticker", "aria-label":"NEXORA capabilities ticker"},c("div",{className:"ticker-track"},tickerWords.concat(tickerWords).map((word,i)=>c("span",{key:i},word))));
  const metrics=c("section",{className:"metrics-strip","aria-label":"NEXORA at a glance"},c("div",{className:"container metrics-grid"},
    c("div",{className:"metric-item"},c("strong",null,c(CountUp,{to:6}),c("span",null,"+")),c("span",{className:"metric-label"},"CORE CAPABILITIES")),
    c("div",{className:"metric-item"},c("strong",null,c(CountUp,{to:1}),c("span",null,"×")),c("span",{className:"metric-label"},"CONNECTED WORKSPACE")),
    c("div",{className:"metric-item metric-infinity"},c("strong",null,"∞"),c("span",{className:"metric-label"},"WAYS TO MOVE FORWARD"))
  ));

  const capabilitiesSection=c("section",{className:"section capabilities",id:"capabilities"},
    c("div",{className:"container"},
      c("div",{className:"section-head"},
        c("div",null,c("span",{className:"eyebrow"},"ONE PLATFORM / MANY DIRECTIONS"),c("h2",null,"Semua alat penting.",c("br"),c("span",{className:"accent-text"},"Satu ekosistem."))),
        c("p",null,"Bergerak dari satu kebutuhan ke kebutuhan berikutnya tanpa kehilangan alur. Pilih kemampuan yang kamu perlukan, lalu mulai dari sana.")
      ),
      c("div",{className:"cap-grid"},capabilities.map((item,i)=>c(Fade,{key:item.title,delay:(i%3)*.07},c(CapabilityCard,{item,index:i}))))
    )
  );

  const centerpiece=c("section",{className:"centerpiece"},c("div",{className:"container"},
    c(M.div,{className:"centerpiece-panel",initial:{opacity:0,y:35,scale:.985},whileInView:{opacity:1,y:0,scale:1},viewport:{once:true,amount:.2},transition:{duration:.9,ease}},
      c("div",{className:"centerpiece-copy"},c("span",{className:"eyebrow"},"LESS FRICTION / MORE CREATION"),c("h2",null,c(BlurText,{text:"Ide tidak harus berhenti di kepala."})),c("p",null,"Mulai dari satu prompt. Kembangkan menjadi tulisan, visual, insight, atau workflow yang siap kamu bawa ke tahap berikutnya."),c("a",{className:"button star-border",href:"#showcase"},"Lihat kemungkinan ",c(Icon,{name:"arrow"}))),
      c("div",{className:"centerpiece-art"},c("div",{className:"art-spark"}),
        c(M.div,{className:"art-window",animate:{y:[0,-8,0],rotateY:[-12,-8,-12]},transition:{duration:8,repeat:Infinity,ease:"easeInOut"}},
          c("div",{className:"window-head"},c("span",null,"NEXORA / CREATIVE WORKSPACE"),c("span",{className:"window-lights"},c("i"),c("i"),c("i"))),
          c("div",{className:"generated-grid"},
            c("div",{className:"generated-main"},c("small",null,"GENERATIVE VISUAL / CONCEPT 01"),c("div",{className:"generated-shape"})),
            c("div",{className:"generated-side"},
              c("div",{className:"generated-tile"},c("small",{style:{color:"#b5a6e4",fontSize:8}},"01 / WRITE"),c("b",null,"Concept narrative"),c("span"),c("span")),
              c("div",{className:"generated-tile"},c("small",{style:{color:"#a0e3e8",fontSize:8}},"02 / RESEARCH"),c("b",null,"Key insights"),c("span"),c("span"))
            )
          )
        )
      )
    )
  ));

  const workflowRows=[
    ["01","Mulai dari tujuan","Tentukan apa yang ingin kamu selesaikan, dari satu ide sederhana hingga proyek yang lebih kompleks."],
    ["02","Berikan konteks","Tambahkan instruksi, referensi, dan detail yang membantu AI memahami arah pekerjaan."],
    ["03","Kembangkan hasil","Eksplorasi alternatif, perbaiki detail, dan bentuk output sesuai kebutuhanmu."],
    ["04","Bawa ke dunia nyata","Gunakan hasilnya sebagai titik awal untuk keputusan, karya, atau proses berikutnya."]
  ];
  const workflow=c("section",{className:"section workflow",id:"workflow"},c("div",{className:"container workflow-grid"},
    c("div",{className:"workflow-intro"},c("span",{className:"eyebrow"},"A SIMPLE FLOW / A BIGGER OUTPUT"),c("h2",null,"Mulai sederhana. ",c("span",{className:"accent-text"},"Hasilkan lebih.")),c("p",null,"Alur kerja yang ringan membuat teknologi terasa dekat. Kamu tetap memegang arah, AI membantu mempercepat proses."),c("a",{className:"text-link",href:"#pricing"},"Lihat pilihan paket ",c(Icon,{name:"arrow"}))),
    c("div",{className:"workflow-list"},workflowRows.map(([n,title,desc],i)=>c(M.div,{key:n,className:"workflow-step",initial:{opacity:0,x:35},whileInView:{opacity:1,x:0},viewport:{once:true,amount:.3},transition:{duration:.65,delay:i*.1,ease},
      },c("span",{className:"step-no"},n),c("div",{className:"step-copy"},c("h3",null,title),c("p",null,desc)),c("span",{className:"step-mark"},c(Icon,{name:"arrow",size:14}))))
    )
  ));

  const showcase=c("section",{className:"section showcase",id:"showcase"},c("div",{className:"container"},
    c("div",{className:"section-head"},c("div",null,c("span",{className:"eyebrow"},"BUILT FOR YOUR NEXT MOVE"),c("h2",null,"Ruang untuk ",c("span",{className:"accent-text"},"bereksperimen."))),c("p",null,"Bukan sekadar daftar fitur. Ini adalah awal dari cara kerja baru yang bisa kamu bentuk sesuai kebutuhan.")),
    c("div",{className:"showcase-grid"},
      c(M.div,{className:"showcase-card large",initial:{opacity:0,y:30},whileInView:{opacity:1,y:0},viewport:{once:true},transition:{duration:.8,ease}},c("div",{className:"showcase-backdrop"}),c("div",{className:"show-visual"},c("div",{className:"large-orbit"},c("i",{className:"planet"}))),c("div",{className:"showcase-content"},c("span",{className:"eyebrow"},"01 / THINK BIGGER"),c("h3",null,"Temukan sudut pandang baru."),c("p",null,"Gunakan AI sebagai partner eksplorasi untuk merapikan pertanyaan dan menemukan kemungkinan berikutnya."))),
      c(M.div,{className:"showcase-card small-a",initial:{opacity:0,y:30},whileInView:{opacity:1,y:0},viewport:{once:true},transition:{duration:.8,delay:.1,ease}},c("div",{className:"showcase-backdrop"}),c("div",{className:"show-visual"},c("div",{className:"stack-visual"},c("i"),c("i"),c("i"))),c("div",{className:"showcase-content"},c("span",{className:"eyebrow"},"02 / MAKE IT VISUAL"),c("h3",null,"Visualisasikan ide."),c("p",null,"Bangun arah visual dari kata-kata dan referensi."))),
      c(M.div,{className:"showcase-card small-b",initial:{opacity:0,y:30},whileInView:{opacity:1,y:0},viewport:{once:true},transition:{duration:.8,delay:.2,ease}},c("div",{className:"showcase-backdrop"}),c("div",{className:"show-visual"},c("div",{className:"sound-wave"},[18,34,56,76,48,90,58,36,70,48,26,58,82,42,23,55,68,34,19].map((h,i)=>c("i",{key:i,style:{"--h":h+"px","--d":(i%5)*-.13+"s"}})))),c("div",{className:"showcase-content"},c("span",{className:"eyebrow"},"03 / FIND YOUR FLOW"),c("h3",null,"Jaga ritme kerja."),c("p",null,"Satukan proses dan jaga momentum dari awal sampai selesai.")))
    )
  ));

  const pricing=c("section",{className:"section pricing",id:"pricing"},c("div",{className:"container"},
    c("div",{className:"section-head"},c("div",null,c("span",{className:"eyebrow"},"CHOOSE YOUR PACE"),c("h2",null,"Investasi untuk ",c("span",{className:"accent-text"},"ide berikutnya."))),c("p",null,"Pilih ruang kerja yang sesuai dengan kebutuhan saat ini. Mulai dari eksplorasi personal hingga proses kreatif yang lebih intensif.")),
    c("div",{className:"pricing-top"},c("span",{className:"eyebrow"},"NEXORA ACCESS / PLAN 2026"),c("div",{className:"billing-toggle","role":"group","aria-label":"Periode penagihan"},
      c("button",{className:!yearly?"active":"",onClick:()=>setYearly(false)},"Bulanan"),
      c("button",{className:yearly?"active":"",onClick:()=>setYearly(true)},"Tahunan ",c("em",null,"-20%"))
    )),
    c("div",{className:"price-grid"},plans.map((plan,i)=>c(M.article,{key:plan.name,className:"price-card"+(plan.featured?" featured":""),initial:{opacity:0,y:35},whileInView:{opacity:1,y:0},viewport:{once:true,amount:.16},transition:{duration:.7,delay:i*.1,ease}},
      plan.featured?c("span",{className:"popular-tag"},"MOST POPULAR"):null,
      c("span",{className:"price-name"},plan.name),c("p",{className:"price-desc"},plan.desc),
      c("div",{className:"price-value"},c("span",null,"Rp"),c("strong",null,priceFor(plan)),c("span",null,"/ bulan")),
      c("div",{className:"price-note"},yearly?"Ditagihkan per tahun":"Ditagihkan setiap bulan"),
      c("div",{className:"price-divider"}),
      c("ul",{className:"price-features"},plan.features.map(f=>c("li",{key:f},c(Icon,{name:"check",size:14}),f))),
      c("button",{className:plan.featured?"button violet":"button secondary",onClick:()=>setSelectedPlan({...plan,price:priceFor(plan),billing:yearly?"tahunan":"bulanan"})},"Pilih "+plan.name+" ",c(Icon,{name:"arrow"}))
    ))),
    c("p",{className:"price-footnote"},"Harga pada halaman ini merupakan contoh paket untuk konsep NEXORA AI. Fitur, kapasitas, ketentuan, dan transaksi final mengikuti produk yang akan dijual.")
  ));

  const faq=c("section",{className:"section",id:"faq"},c("div",{className:"container faq-grid"},
    c("div",{className:"faq-intro"},c("span",{className:"eyebrow"},"GOOD QUESTIONS / CLEAR ANSWERS"),c("h2",null,"Yang perlu kamu ",c("span",{className:"accent-text"},"ketahui.")),c("p",null,"Beberapa hal mendasar sebelum memilih ruang kerja AI yang tepat.")),
    c("div",{className:"faq-list"},faqs.map(([q,a],i)=>c("div",{key:q,className:"faq-item"+(openFaq===i?" open":"")},
      c("button",{className:"faq-question",onClick:()=>setOpenFaq(openFaq===i?-1:i),"aria-expanded":openFaq===i},c("span",null,q),c("span",{className:"faq-plus"},"+")),
      c(AnimatePresence,{initial:false},openFaq===i?c(M.div,{className:"faq-answer",initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:.32,ease}},c("p",null,a)):null)
    )))
  ));

  const cta=c("section",{className:"final-cta"},c("div",{className:"container"},c("div",{className:"cta-panel"},c("div",{className:"cta-content"},
    c("span",{className:"eyebrow"},"THE NEXT MOVE STARTS HERE"),
    c("h2",null,"Jangan berhenti di ",c("span",{className:"accent-text"},"“bagaimana jika.”")),
    c("p",null,"Bawa rasa ingin tahu ke ruang kerja yang bisa membantumu bergerak dari kemungkinan menuju aksi."),
    c(MagnetButton,{href:"#pricing",className:"button violet"},"Temukan paket NEXORA ",c(Icon,{name:"arrow"}))
  ))));

  const footer=c("footer",{className:"footer"},c("div",{className:"container"},
    c("div",{className:"footer-main"},
      c("div",{className:"footer-brand"},c("a",{className:"brand",href:"#top"},c("span",{className:"brand-symbol"},"N"),c("span",null,"NEXORA",c("span",null,"AI"))),c("p",null,"Intelligence for the way you think, create, and move forward.")),
      c("div",{className:"footer-links"},
        c("div",{className:"footer-col"},c("b",null,"EXPLORE"),c("a",{href:"#capabilities"},"Produk"),c("a",{href:"#workflow"},"Cara kerja"),c("a",{href:"#showcase"},"Showcase")),
        c("div",{className:"footer-col"},c("b",null,"PLANS"),c("a",{href:"#pricing"},"Paket harga"),c("a",{href:"#faq"},"FAQ"),c("a",{href:"#top"},"Kembali ke atas")),
        c("div",{className:"footer-col"},c("b",null,"FOLLOW THE FLOW"),c("a",{href:"#top"},"NEXORA AI"),c("a",{href:"#capabilities"},"Capabilities"),c("a",{href:"#pricing"},"Get started"))
      )
    ),
    c("div",{className:"footer-bottom"},c("span",null,"© 2026 NEXORA AI. ALL IDEAS IN MOTION."),c("span",null,"DESIGNED FOR WHAT'S NEXT."))
  ));

  const modal=selectedPlan?c(M.div,{className:"modal-backdrop",initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onPointerDown:e=>{if(e.target===e.currentTarget)setSelectedPlan(null);}},
    c(M.div,{className:"plan-modal",role:"dialog","aria-modal":"true","aria-labelledby":"plan-modal-title",initial:{opacity:0,y:25,scale:.96},animate:{opacity:1,y:0,scale:1},exit:{opacity:0,y:15,scale:.97},transition:{duration:.28,ease}},
      c("button",{className:"modal-close",onClick:()=>setSelectedPlan(null),"aria-label":"Tutup"},c(Icon,{name:"close"})),
      c("span",{className:"eyebrow"},"PLAN SELECTED / NEXORA AI"),c("h3",{id:"plan-modal-title"},"Paket "+selectedPlan.name),
      c("p",null,selectedPlan.desc+" Ringkasan ini bisa kamu simpan sebagai referensi saat menghubungi penjual untuk aktivasi."),
      c("div",{className:"modal-summary"},c("span",null,"Harga referensi · "+selectedPlan.billing),c("strong",null,"Rp"+selectedPlan.price,c("small",{style:{fontSize:11,color:"#898796"}}," / bulan"))),
      c("div",{className:"modal-actions"},c("button",{className:"button violet",onClick:copyPlan},"Salin ringkasan ",c(Icon,{name:"arrow"})),c("button",{className:"button secondary",onClick:()=>setSelectedPlan(null)},"Tutup"))
    )
  ):null;

  return c(React.Fragment,null,
    c(M.div,{className:"scroll-progress",style:{scaleX:progress}}),
    nav,
    c(ClickSpark,null),
    c("main",{id:"top"},hero,ticker,metrics,capabilitiesSection,centerpiece,workflow,showcase,pricing,faq,cta),
    footer,
    c("button",{className:"back-top"+(showTop?" visible":""),onClick:()=>window.scrollTo({top:0,behavior:"smooth"}),"aria-label":"Kembali ke atas"},c(Icon,{name:"up"})),
    c(AnimatePresence,null,modal),
    c(AnimatePresence,null,toast?c(M.div,{className:"toast",initial:{opacity:0,y:15,x:"-50%"},animate:{opacity:1,y:0,x:"-50%"},exit:{opacity:0,y:10,x:"-50%"}},toast):null)
  );
}

createRoot(document.getElementById("root")).render(c(App));