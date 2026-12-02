// Original SVG interpretations of traditional Russian pyramid cue inlays.
// One millimetre coordinate system; tip at x=0, butt at x=-1550.
export const CUE_SKINS=Object.freeze({
 vienna:{name:'Венский',dark:'#593625',light:'#ecd0a0',accent:'#a4683e',shaft:'#ddba82'},
 crown:{name:'Корона',dark:'#252225',light:'#e8d1a1',accent:'#a2804b',shaft:'#e3c18f'},
 tulip:{name:'Тюльпан',dark:'#402a28',light:'#f1d9a9',accent:'#a25c43',shaft:'#e3bf8a'},
 web:{name:'Паутина',dark:'#282426',light:'#efd8b1',accent:'#b5906a',shaft:'#dcb985'},
 mars:{name:'Марс',dark:'#663826',light:'#e4c790',accent:'#a9362c',shaft:'#e1bc85'}
});
export function cueSkinMarkup(key='vienna'){
 const p=CUE_SKINS[key]??CUE_SKINS.vienna,L=1550,w=x=>6.25+(14-6.25)*(-x/L),seg=(a,b)=>'M'+a+' '+(-w(a))+'L'+b+' '+(-w(b))+'L'+b+' '+w(b)+'L'+a+' '+w(a)+'Z',shape=(d,fill,stroke=p.dark,sw=.65)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 let pattern='';
 const feather=(a,b,f=1)=>shape('M'+a+' '+(-w(a)*f)+'L'+b+' 0L'+a+' '+(w(a)*f)+'L'+(a+45)+' 0Z',p.light,p.accent);
 if(key==='crown'){for(let i=0;i<5;i++){const a=-1430+i*145,b=a+310;pattern+=feather(a,b,.92)+shape('M'+(a+28)+' '+(-w(a)*.53)+'L'+(b-42)+' 0L'+(a+28)+' '+(w(a)*.53)+'L'+(a+70)+' 0Z',p.dark,p.light,.8);}}
 else if(key==='tulip'||key==='web'){for(let i=0;i<5;i++){const a=-1420+i*145,b=a+330,ww=w(a)*.91;pattern+=shape('M'+a+' '+(-ww)+'Q'+(a+145)+' '+(-ww*.85)+' '+b+' 0Q'+(a+145)+' '+(ww*.85)+' '+a+' '+ww+'Q'+(a+92)+' 0 '+a+' '+(-ww)+'Z',p.light,p.accent);pattern+=shape('M'+(a+30)+' '+(-ww*.52)+'Q'+(a+145)+' '+(-ww*.36)+' '+(b-30)+' 0Q'+(a+145)+' '+(ww*.36)+' '+(a+30)+' '+(ww*.52)+'Q'+(a+115)+' 0 '+(a+30)+' '+(-ww*.52)+'Z',p.dark,p.accent);if(key==='web')for(let j=0;j<3;j++)pattern+=shape('M'+(a+25+j*24)+' '+(-ww*.7)+'L'+(b-j*30)+' 0L'+(a+25+j*24)+' '+(ww*.7),'none',p.light,.8);}}
 else if(key==='mars'){for(let i=0;i<6;i++){const a=-1440+i*120,b=a+270;pattern+=feather(a,b,.98)+shape('M'+(a+17)+' '+(-w(a)*.65)+'L'+(b-30)+' 0L'+(a+17)+' '+(w(a)*.65)+'L'+(a+60)+' 0Z',p.accent,p.dark,.6);}}
 else for(let i=0;i<6;i++){const a=-1430+i*128;pattern+=feather(a,a+275,.95);}
 return shape(seg(-L,0),p.shaft,'#81542e',1.1)+shape(seg(-L,-1000),p.dark,p.dark)+shape('M-1000 '+(-w(-1000))+'L-420 0L-1000 '+w(-1000)+'Z',p.dark,p.dark)+pattern+shape(seg(-L,-L+19),'#262323')+shape(seg(-L+19,-L+26),p.accent)+shape(seg(-25,-5),'#f5ead6','#b1a28a')+shape('M-5 -6.25H-1Q0 -3 0 0Q0 3 -1 6.25H-5Z','#668f99','#465e65',.7)+'<path d="M-24 -3.8H-5M-1450 -7L-35 -3" stroke="#fff7e5" stroke-width="1.2" opacity=".35" fill="none"/>';
}
