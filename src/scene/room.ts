// The Prime Minister's office, seen from behind the desk (320x180)
import { AY, type Channel } from "../engine.ts";
import { BLACK, BLUE, BRASS, CREAM, GREEN, RED, WOOD, Raster, grain, hash, smooth } from "./raster.ts";

type Per<T> = Record<Channel, T>;
export interface RoomState {
  mi: number; prog: number; heavy: boolean; open: Channel | null;
  ring: Per<boolean>; count: Per<number>; fuse: Per<number>; amt: Per<number>;
}
export const CHANNELS: Channel[] = ["tv", "tel", "fax", "kapi", "evrak"];
/** Touch areas in scene pixels: x, y, w, h */
export const HIT: Per<[number, number, number, number]> = { tel: [26, 102, 68, 52], fax: [230, 112, 74, 46], evrak: [116, 122, 84, 50], kapi: [139, 12, 54, 100], tv: [222, 12, 76, 98] };
const IDS: (Channel | "")[] = ["", "tel", "fax", "kapi", "evrak", "tv"];
const GAUGE: Per<[number, number, number]> = { tel: [36, 154, 50], fax: [234, 155, 66], evrak: [122, 170, 64], kapi: [145, 113, 42], tv: [228, 113, 64] };
const per = <T>(v: T): Per<T> => ({ tel: v, fax: v, kapi: v, evrak: v, tv: v });
const W = 320, H = 180, N = W * H;

export function createRoom(canvas: HTMLCanvasElement) {
  const g = new Raster(W, H, canvas), { px, rect, ell, poly, line, text, shade } = g;
  const st: RoomState = { mi: 0, prog: 0, heavy: false, open: null, ring: per(false), count: per(0), fuse: per(0), amt: per(0) };
  let dim = 0;

  function wall(){
    rect(0,0,W,110,WOOD,(x,y)=>.47+grain(x,y));
    for(let k=-1;k<11;k++){const x=k*32+6;
      for(const [y0,y1] of [[12,72],[82,101]]){
        rect(x+3,y0,26,y1-y0,WOOD,(a,b)=>.53+grain(a+k*50,b));
        line(x+3,y0,x+28,y0,WOOD,.18);line(x+3,y0,x+3,y1,WOOD,.18);line(x+4,y1,x+29,y1,WOOD,.75);line(x+29,y0,x+29,y1,WOOD,.7);
        line(x+6,y0+3,x+26,y0+3,WOOD,.68);line(x+6,y0+3,x+6,y1-3,WOOD,.66);line(x+7,y1-3,x+26,y1-3,WOOD,.32);line(x+26,y0+3,x+26,y1-3,WOOD,.32);
      }
      line(x-1,8,x-1,104,WOOD,.12);
    }
    rect(0,0,W,3,WOOD,.62);rect(0,3,W,2,WOOD,.3);rect(0,5,W,2,WOOD,.72);line(0,7,W,7,WOOD,.12);
    rect(0,75,W,4,WOOD,(x,y)=>y===75?.85:y===78?.2:.62);
    rect(0,103,W,7,WOOD,(x,y)=>y===103?.7:.36);
    rect(0,110,W,12,RED,(x,y)=>.2+(y===111||y===113?.16:0));
  }
  function windowView(t: number){
    g.obj=7;rect(10,10,74,66,WOOD,(x,y)=>x===10||y===10?.85:.6);g.glow=1;
    rect(14,14,66,58,BLUE,(x,y)=>.98-(y-14)*.0075);
    // low winter sun, then Ankara's hills and apartment blocks
    rect(14,48,66,12,CREAM,(x,y)=>.95-(Math.abs(y-55))*.02);
    for(let x=14;x<80;x++){const h=50+Math.sin(x*.11)*3+Math.sin(x*.27+1)*1.5;for(let y=h|0;y<72;y++)px(x,y,BLUE,.52-(y-h)*.004);}
    [[14,55,9],[24,51,8],[33,58,11],[45,53,9],[55,57,8],[64,50,9],[74,56,6]].forEach(([x,y,w],k)=>{
      rect(x,y,w,72-y,BLUE,(a,b)=>a===x?.4:.24);
      for(let b=y+3;b<71;b+=4)for(let a=x+2;a<x+w-1;a+=3)px(a,b,hash(a,b)>.58?BRASS:BLUE,hash(a,b)>.58?.9:.1);
      if(k%2){ell(x+4,y-2,2,1.5,CREAM,.75);px(x+4,y,BLUE,.2);}
    });
    const mo=st.mi%12;
    if(mo===11||mo<2)for(let k=0;k<16;k++){const x=14+(hash(k,3)*66+Math.sin(t*.8+k)*2)%66,y=14+(hash(k,9)*58+t*(5+hash(k,1)*4))%58;px(x,y,CREAM,1);}
    else if(mo===2||mo===9||mo===10)for(let k=0;k<14;k++){const x=14+hash(k,3)*66,y=14+(hash(k,9)*58+t*58)%58;px(x,y,BLUE,.95);px(x,y-1,BLUE,.8);}
    else for(let k=0;k<3;k++){const x=6+(hash(k,3)*90+t*.7)%90,y=22+k*8;for(let a=-7;a<8;a++)for(let c=-2;c<2;c++)if(x+a>=14&&x+a<80&&a*a/49+c*c/4<1)px(x+a,y+c,CREAM,1);}
    g.glow=0;
    rect(46,14,3,58,WOOD,(x)=>x===46?.8:.45);rect(14,32,66,2,WOOD,(x,y)=>y===32?.8:.4);
    rect(8,74,78,4,WOOD,(x,y)=>y===74?.95:.5);
    // curtains
    const fold=(x: number)=>.36+Math.sin(x*1.15)*.2;
    for(let y=8;y<98;y++){const tie=Math.exp(-Math.pow((y-66)/13,2))*7;
      for(let x=2;x<21-tie;x++)px(x,y,RED,fold(x+(y>66?0:tie*.4))-(y>94?.1:0));
      for(let x=Math.ceil(73+tie);x<92;x++)px(x,y,RED,fold(x)-(y>94?.1:0));}
    rect(2,65,12,2,BRASS,.7);rect(80,65,12,2,BRASS,.7);
    rect(0,6,95,2,BRASS,(x,y)=>y===6?.85:.35);ell(95,7,2,2,BRASS,.7);
    g.obj=0;
    for(let k=0;k<11;k++){const x=22+k*5;rect(x,83,4,22,CREAM,(a)=>a===x?.72:a===x+3?.25:.52);}
    rect(21,85,56,1,CREAM,.4);rect(21,102,56,1,CREAM,.3);
  }
  function calendar(){
    const m=st.mi%12,name=AY[m].toLocaleUpperCase("tr-TR"),first=new Date(1990+Math.floor(st.mi/12),m,1),len=new Date(1990+Math.floor(st.mi/12),m+1,0).getDate(),lead=(first.getDay()+6)%7,today=Math.min(len-1,Math.floor(st.prog*len));
    g.obj=6;rect(98,24,36,37,WOOD,.1);rect(97,22,36,38,CREAM,.8);rect(97,22,36,10,RED,.62);px(114,20,BRASS,.9);line(114,21,114,22,BRASS,.6);
    text(name,115-name.length*2,25,CREAM,1);text(String(1990+Math.floor(st.mi/12)),107,34,BLACK,.1);
    for(let k=0;k<len;k++){const c=(k+lead)%7,x=101+c*4,y=41+((k+lead)/7|0)*3;rect(x,y,3,2,c>4?RED:BLACK,k===today?0:c>4?.6:.7);if(k===today)rect(x,y,3,2,RED,.95);}
    g.obj=0;
  }
  function door(t: number){
    const a=st.amt.kapi;g.obj=3;
    rect(139,12,54,98,WOOD,(x,y)=>x===139||y===12?.85:x===192?.2:.58+grain(x,y));
    rect(144,17,44,93,WOOD,.08);
    if(a>.02){
      g.glow=1;rect(145,18,42,92,CREAM,(x,y)=>.95-Math.abs(x-168)*.012-(y>96?.25:0));
      rect(145,18,42,4,BRASS,.8);
      // someone from the private office, waiting
      const b=a>.95?Math.round(Math.sin(t*2)*.6):0,k=BLACK;
      ell(168,42+b,6,7.5,k,.12);rect(165,47+b,7,6,k,.12);
      poly([[161,53+b],[176,53+b],[182,59+b],[183,84],[179,85],[178,110],[159,110],[158,85],[154,84],[155,59+b]],k,(x,y)=>x>178-(y-60)*.02?.42:.1);
      poly([[166,53+b],[171,53+b],[168.5,60+b]],CREAM,.6);line(168,55+b,168,63+b,RED,.3);
      rect(172,82,9,12,WOOD,.5);
      g.glow=0;
    }
    const w=Math.round(42*(1-a*.8)),x0=145,skew=a*7;
    for(let x=0;x<w;x++){const u=x/w*42,s=x/w*skew;for(let y=Math.round(18-s*0);y<110+s;y++){
      // quilted leather, the old Ankara office door
      const v=y-18,p=(u+v*.75)%12,q=(u-v*.75+240)%12,d=Math.min(p,12-p,q,12-q);
      let r=RED,tt=d>3.6?.62:.44;
      if(d<1)tt=.04;if(Math.min(p,12-p)<.8&&Math.min(q,12-q)<.8){r=BRASS;tt=.72;}
      if(x<2||x>=w-2||v<2||y>=108+s){r=WOOD;tt=x<1||v<1?.75:.42;}
      px(x0+x,y,r,tt);}}
    const hx=x0+w-5;rect(hx-1,64,4,10,BRASS,(x,y)=>x===hx-1?.95:.5);rect(hx-4,67,5,2,BRASS,.95);
    g.obj=0;
  }
  function flag(){
    rect(204,20,2,90,BRASS,(x)=>x===204?.9:.4);ell(205,18,2,2.5,BRASS,.9);ell(205,110,7,2.5,BRASS,.55);
    for(let y=24;y<86;y++){const w=Math.min(13,3+(y-24)*.42)-(y>78?(y-78)*.8:0);for(let x=0;x<w;x++)px(206+x,y,RED,.62+Math.sin(x*1.1+y*.05)*.17);}
    // crescent and star, softened by the drape
    for(let y=-6;y<=6;y++)for(let x=-5;x<=5;x++)if(x*x+y*y*.8<=24&&(x-2)*(x-2)+y*y*.8>13)px(211+x,51+y,CREAM,.9);
    px(214,50,CREAM,.95);rect(213,51,3,1,CREAM,.95);px(214,52,CREAM,.9);
  }
  function tv(t: number){
    g.obj=5;
    rect(222,84,76,27,WOOD,(x,y)=>.42+grain(y*2.4,x*.35)+(y<86?.35:0));
    rect(225,89,34,18,WOOD,(x,y)=>x===225||y===89?.2:.55+grain(y*2.4,x*.35));rect(262,89,33,18,WOOD,(x,y)=>x===262||y===89?.2:.55+grain(y*2.4,x*.35));
    ell(256,98,1.5,1.5,BRASS,.9);ell(265,98,1.5,1.5,BRASS,.9);
    line(250,37,238,16,BLUE,.72);line(256,37,272,14,BLUE,.72);px(238,15,BLUE,1);px(272,13,BLUE,1);
    rect(226,36,68,48,BLACK,(x,y)=>x===226||y===36?.95:.55);rect(228,81,64,3,BLACK,.2);
    rect(229,40,50,40,BLACK,.05);
    // lace doily
    poly([[238,35],[284,35],[280,38],[242,38]],CREAM,.8);for(let x=242;x<280;x++){const d=3+Math.round((1-Math.abs(x-261)/19)*4);for(let y=36;y<36+d;y++)if((x+y)%3)px(x,y,CREAM,.85);}
    // controls
    rect(282,42,9,36,BLACK,.3);ell(286,48,3,3,BRASS,.55);px(286,46,BLACK,0);ell(286,57,3,3,BRASS,.45);px(288,57,BLACK,0);for(let y=64;y<76;y+=2)rect(283,y,7,1,BLACK,.85);
    const live=st.amt.tv>.5;g.glow=1;
    const inS=(x: number,y: number)=>{const a=Math.abs(x-253.5)/23.5,b=Math.abs(y-60)/18;return Math.pow(a,7)+Math.pow(b,7)<=1;};
    for(let y=42;y<79;y++)for(let x=230;x<278;x++)if(inS(x,y)){
      if(!live){const q=Math.max(0,1-Math.hypot((x-242)/16,(y-51)/10));px(x,y,BLUE,q>.45?.42:.2);}
      else px(x,y,BLUE,.4);}
    if(live){
      // news anchor card
      for(let k=0;k<3;k++)for(let a=0;a<44;a++){const e=a/44*6.28,x=266+Math.cos(e)*(9-k*3),y=54+Math.sin(e)*9;if(inS(x,y))px(x,y,BLUE,.8);}
      const b=Math.sin(t*7)>.3?1:0;
      poly([[236,71],[239,63],[245,60],[252,60],[258,63],[261,71]],BLACK,.45);poly([[245,60],[252,60],[248.5,67]],CREAM,.95);line(248,62,248,67,RED,.65);
      rect(247,57,4,4,WOOD,.82);ell(248.5,52,4.4,5.5,WOOD,.96);
      for(let x=244;x<=253;x++)for(let y=46;y<50;y++)if(Math.hypot(x-248.5,(y-51)*.9)<5.4)px(x,y,BLACK,.1);
      px(247,52,BLACK,0);px(250,52,BLACK,0);rect(248,55,2,b?1:1,RED,b?.2:.5);
      rect(231,69,46,8,RED,.62);for(let y=69;y<77;y++)for(const x of [230,231,276,277])if(!inS(x,y))px(x,y,BLACK,.05);
      text("SON DAK",234,71,CREAM,1);text("İKA",262,71,CREAM,1);
    }
    g.glow=0;px(289,79,live?RED:BLACK,live?1:.4);g.obj=0;
  }
  function desk(){
    poly([[16,120],[304,120],[352,180],[-32,180]],WOOD,(x,y)=>.6+grain(y*2.2,x*.5));
    poly([[16,120],[304,120],[305,122],[14,122]],WOOD,.95);
    poly([[30,126],[290,126],[326,180],[-6,180]],WOOD,.16);
    poly([[32,127],[288,127],[323,180],[-3,180]],GREEN,(x,y)=>.47+(smooth(x*.06,y*.14)-.5)*.05);
    // gold tooling
    line(38,131,282,131,BRASS,.6);line(38,131,10,180,BRASS,.55);line(282,131,310,180,BRASS,.55);
    for(let x=42;x<280;x+=6)px(x,133,BRASS,.45);
  }
  function lamp(){
    shade(106,137,17,4);ell(103,134,10,3.5,BRASS,(x,y)=>y<133?.85:.45);rect(102,104,3,29,BRASS,(x)=>x===102?.95:.45);
    g.glow=1;rect(89,104,29,2,CREAM,1);g.glow=0;
    poly([[92,94],[115,94],[121,104],[86,104]],GREEN,(x,y)=>.62+(y-94)*.03-(Math.abs(x-98)<3?-.25:0));
    rect(92,93,23,1,BRASS,.8);line(110,106,110,113,BRASS,.8);px(110,114,BRASS,1);
  }
  function phone(t: number){
    const a=st.ring.tel,j=a?(Math.floor(t*22)%2?1:-1):0,up=a?(Math.floor(t*22)%3?1:0):0,x=60+j;
    shade(62,150,31,5);g.obj=1;
    // coiled cord
    for(let k=0;k<30;k++)px(30+Math.sin(k*.9)*2.2-(k>20?-(k-20)*.9:0),118+k,RED,k%3?.45:.2);
    poly([[x-14,121],[x+14,121],[x+25,146],[x+25,150],[x-25,150],[x-25,146]],RED,(a,b)=>.62-(b-121)*.008+(a<x-10?.1:0)-(a>x+14?.18:0));
    rect(x-24,149,49,2,RED,.1);line(x-13,121,x+13,121,RED,.95);line(x-14,122,x-24,145,RED,.88);
    rect(x-12,115,5,6,RED,.5);rect(x+8,115,5,6,RED,.42);
    ell(x,136,12,11,RED,.22);ell(x,135.5,11,10,CREAM,(a,b)=>.86-(a-x)*.012-(b-135)*.012);
    for(let k=0;k<10;k++){const e=-1.1+k*.52;ell(x+Math.cos(e)*7.4,135.5+Math.sin(e)*6.8,1.3,1.3,BLACK,.15);}
    ell(x,135.5,3.6,3.4,RED,.66);px(x-1,134,RED,1);line(x+7,142,x+10,144,BRASS,.95);
    if(st.open==='tel'){line(30,118,20,100,RED,.4);line(20,100,12,76,RED,.4);g.obj=0;return;}
    const y=108-up*2;
    ell(x-22,y+6,7,6,RED,.52);ell(x+22,y+6,7,6,RED,.42);rect(x-22,y,45,7,RED,(a,b)=>b===y?.95:b<y+3?.72:.45);
    ell(x-23,y+3,5,3.5,RED,.72);ell(x+23,y+3,5,3.5,RED,.6);line(x-24,y,x-16,y,RED,1);rect(x-27,y+10,10,2,RED,.15);rect(x+18,y+10,10,2,RED,.15);
    g.obj=0;
  }
  function fax(t: number){
    const a=st.amt.fax,p=Math.round(6+a*31);
    shade(267,154,37,5);g.obj=2;
    const wob=a>.9?Math.round(Math.sin(t*9)*.6):0;
    // paper climbs out of the slot
    for(let k=0;k<p;k++){const y=122-k,c=k>24?Math.round((k-24)*.22):0;for(let x=0;x<30;x++)px(253+x+c+(k>10?wob:0),y,CREAM,.9-(x>27?.2:0)-(k>p-3?.12:0));
      if(k>5&&k%4===2&&k<p-3)for(let x=4;x<(k%3?25:17);x++)if(hash(x,k)>.18)px(253+x+c+(k>10?wob:0),y,BLACK,.55);}
    poly([[238,120],[296,120],[302,132],[232,132]],CREAM,(x,y)=>.72-(y-120)*.01);
    rect(250,121,36,2,BLACK,.05);line(238,120,296,120,CREAM,1);
    rect(232,132,70,20,CREAM,(x,y)=>y===132?.95:x>299?.3:.52-(y-132)*.006);rect(232,150,70,2,CREAM,.12);
    // handset on the left, keypad and display on the right
    rect(235,123,11,26,BLACK,(x,y)=>x===235?.9:.4);rect(236,122,9,5,BLACK,.65);rect(236,144,9,5,BLACK,.65);
    rect(251,136,20,6,GREEN,a>.5?(Math.floor(t*4)%2?.95:.7):.3);if(a>.5)text("FAKS",253,137,GREEN,.05);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)rect(276+i*5,135+j*4,3,2,BLACK,.3);
    for(let x=251;x<271;x+=2)rect(x,145,1,3,BLACK,.2);
    px(297,148,a>.5&&Math.floor(t*5)%2?RED:GREEN,a>.5?1:.6);
    g.obj=0;
  }
  function papers(t: number){
    const a=st.amt.evrak,n=4+Math.round(a*7),hop=st.ring.evrak?Math.max(0,Math.sin(t*9))*3:0;
    shade(156,166,40,6);g.obj=4;
    // leather folder underneath
    poly([[126,142],[182,142],[190,167],[118,167]],RED,.2);poly([[127,142],[182,142],[188,165],[120,165]],RED,.36);
    for(let k=0;k<n;k++){const y=-k*1.6-(k===n-1?hop:0),s=Math.round((hash(k,5)-.5)*5),last=k===n-1;
      poly([[132+s,143+y],[176+s,143+y],[182+s,163+y],[127+s,163+y]],CREAM,.35);
      poly([[132+s,142+y],[176+s,142+y],[182+s,162+y],[127+s,162+y]],CREAM,last?.88:.72);
      if(last){ell(142+s,146+y,2.5,1.8,RED,.55);for(let j=0;j<5;j++)for(let x=0;x<(j===4?18:34-(j%2)*5);x++)if(hash(x,j)>.16)px(137+s-j*.6+x,150+j*2.4+y,BLACK,.6);
        line(151+s,145+y,168+s,145+y,BLACK,.3);
        if(a>.5)for(let e=0;e<26;e++){const q=e/26*6.28;px(171+s+Math.cos(q)*5,155+y+Math.sin(q)*3.6,RED,.75);}
        if(a>.5)rect(168+s,154+y,7,2,RED,.75);}}
    // fountain pen
    line(188,146,196,164,BLACK,.2);line(189,146,197,164,BLACK,.75);line(190,150,191,152,BRASS,1);line(196,163,197,165,BRASS,.95);
    g.obj=0;
  }
  function tea(t: number){
    shade(216,153,12,3);ell(214,151,10,3.5,CREAM,(x,y)=>y<151?.95:.7);ell(214,151,6,2,CREAM,.5);
    for(let y=135;y<151;y++){const v=(y-135)/16,w=Math.round(5.2-Math.sin(v*3.1)*1.7+(v>.75?.6:0));for(let x=-w;x<=w;x++){const e=x===-w||x===w;px(214+x,y,e?CREAM:y<138?CREAM:RED,e?.85:y<138?.45:.5+(x<-1?.22:0)-(x>2?.12:0));}}
    px(211,140,CREAM,1);px(211,141,CREAM,1);line(219,150,224,148,BLUE,.9);
    for(let k=0;k<11;k++){const y=132-k,x=214+Math.sin(k*.6-t*2.4)*(1+k*.13);if(hash(k,Math.floor(t*4))>.3)px(x,y,CREAM,.62-k*.025);}
  }


  // ---------- light ----------
  const Lwin = new Float32Array(N), Llamp = new Float32Array(N), Ltv = new Float32Array(N), Ldoor = new Float32Array(N), Vig = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, spot = (cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
    const s = x - (50 + (y - 40) * .95);
    Lwin[i] = spot(50, 50, 70, 60) * .22 + (y > 78 ? Math.exp(-((s / 34) ** 2)) * .2 : 0);
    Llamp[i] = spot(103, 132, 62, 34) * .5 + spot(103, 88, 34, 30) * .14;
    Ltv[i] = spot(253, 62, 46, 40) * .28 + (y > 118 ? spot(253, 130, 60, 26) * .2 : 0);
    Ldoor[i] = spot(168, 70, 40, 70) * .32 + (y > 108 ? Math.exp(-(((x - 168 - (y - 110) * .15) / (16 + (y - 110) * .5)) ** 2)) * .28 : 0);
    Vig[i] = 1 - .34 * Math.pow(Math.hypot((x - 160) / 190, (y - 88) / 118), 2.2);
  }
  const arcs = (cx: number, cy: number, t: number, dir: number) => {
    const n = Math.floor(t * 6) % 3;
    for (let k = 0; k <= n; k++) for (let e = -.6; e <= .6; e += .07) { const r = 6 + k * 4; px(cx + dir * Math.cos(e) * r, cy + Math.sin(e) * r, BRASS, 1); }
  };
  const back = g.record(wall), top = g.record(() => { desk(); lamp(); });

  /** Advance the props towards their target state */
  function step(dt: number) {
    for (const k of CHANNELS) {
      const speed = k === "fax" ? 1.4 : k === "kapi" ? 3 : 8, to = st.ring[k] || st.open === k ? 1 : 0, d = to - st.amt[k];
      st.amt[k] += Math.sign(d) * Math.min(Math.abs(d), dt * speed);
    }
    const d = (st.heavy ? 1 : 0) - dim; dim += Math.sign(d) * Math.min(Math.abs(d), dt * 2);
  }
  function frame(t: number) {
    g.obj = 0; g.glow = 0;
    g.stamp(back); windowView(t); calendar(); door(t); flag(); tv(t);
    g.stamp(top); phone(t); fax(t); papers(t); tea(t);
    g.glow = 1;
    if (st.ring.tel) { arcs(88, 108, t, 1); arcs(32, 108, t, -1); }
    // brass outline marks whatever wants attention
    const hot = IDS.map(k => !!k && st.ring[k]), { R, T, G, O } = g;
    if (hot.some(Boolean) && Math.sin(t * 7) > -.3) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (hot[O[i]]) continue;
      if (hot[O[i - 1]] || hot[O[i + 1]] || hot[O[i - W]] || hot[O[i + W]]) { R[i] = BRASS; T[i] = .95; G[i] = 2; }
    }
    for (const k of CHANNELS) {
      const [x, y, w] = GAUGE[k], f = st.fuse[k], n = st.count[k];
      if (f > 0) { rect(x, y, w, 4, BLACK, 0); rect(x + 1, y + 1, Math.max(1, Math.round((w - 2) * f)), 2, f < .35 ? RED : BRASS, .75); }
      if (n > 1) { const [hx, hy, hw] = HIT[k]; rect(hx + hw - 8, hy + 1, 9, 9, BLACK, 0); rect(hx + hw - 7, hy + 2, 7, 7, RED, .62); text(String(Math.min(n, 9)), hx + hw - 5, hy + 3, CREAM, 1); }
    }
    g.glow = 0;
    const flick = 1 + Math.sin(t * 3) * .03, room = (1 - dim * .62) * 1.18, kw = 1 - dim * .7, kl = 1 - dim * .9, ktv = st.amt.tv * flick * (1 + dim * 1.6), kd = st.amt.kapi, self = 1 - dim * .6;
    g.flush(i => !G[i] ? (.62 + Lwin[i] * kw + Llamp[i] * kl + ktv * Ltv[i] + kd * Ldoor[i]) * Vig[i] * room : G[i] === 1 && O[i] !== 5 ? self : 1, i => O[i] === 5 && G[i] === 1);
  }
  return { st, step, frame, canvas };
}
export type Room = ReturnType<typeof createRoom>;
