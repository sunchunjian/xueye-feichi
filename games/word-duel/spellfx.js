// Coordinates are local to the wand tip, spell core or collision. No frame history.
const duelBrush = (() => {
  const {PI, sin, cos, min, max, pow} = Math, tau = PI * 2
  const palettes = [
    ['#2233ab','#0057f5','#00caff','#86faff','#eaffff'],
    ['#ab1640','#ff3e17','#ff9400','#ffea51','#fffed9'],
    ['#48237e','#248f3a','#4ae84d','#ccff66','#faffdf']
  ]
  const unit = v => min(1,max(0,v))
  const frac = v => v-Math.floor(v)
  function begin(c,x,y,size,flip) {
    c.save()
    c.translate(x,y)
    c.scale(flip ? -size : size,size)
    c.lineJoin='round'
    c.lineCap='round'
  }
  function finish(c,fill,stroke,w) {
    if (fill) { c.fillStyle=fill; c.fill() }
    if (stroke) { c.lineWidth=w; c.strokeStyle=stroke; c.stroke() }
  }
  function poly(c,pts,fill,stroke,w) {
    c.beginPath()
    c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1])
    c.closePath()
    finish(c,fill,stroke,w)
  }
  function ring(c,r,color,w,a=0,sweep=tau) {
    c.beginPath()
    c.arc(0,0,r,a,a+sweep)
    finish(c,null,color,w)
  }
  function glow(c,r,color,alpha) {
    const a=c.globalAlpha
    c.globalAlpha*=alpha
    const g=c.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,'#ffffff')
    g.addColorStop(.36,color)
    g.addColorStop(1,color+'00')
    c.fillStyle=g
    c.fillRect(-r,-r,r*2,r*2)
    c.globalAlpha=a
  }
  function glint(c,x,y,r,fill,edge,aspect=1) {
    const q=.19*r, h=r*aspect
    poly(c,[x-r,y,x-q,y-q,x,y-h,x+q,y-q,x+r,y,x+q,y+q,x,y+h,x-q,y+q],
      fill,edge,.085*r)
  }
  function comet(c,p,t,fire,len) {
    c.save()
    c.scale(len,1)
    // Broad curving, tapered ribbons with a bright longitudinal streak.
    const ramp=c.createLinearGradient(-6.5,0,0,0)
    ramp.addColorStop(0,p[1]+'00')
    ramp.addColorStop(.56,p[1]+'c4')
    ramp.addColorStop(1,p[1])
    for (let i=0;i<3;i++) {
      const amp=sin(12*t+i*.9), b=sin(12*t+i*.9-1.8)
      const h=[.86,.62,.3][i], l=6.7-i*.84
      c.beginPath()
      c.moveTo(.3,-h*.9)
      c.bezierCurveTo(-1.5,-h-.3*amp,-l*.62,.45*b-h*.37,-l,-.37*amp)
      c.bezierCurveTo(-l*.52,.25*b+h*.5,-1.5,h-.36*amp,.3,h*.9)
      c.closePath()
      finish(c,[ramp,p[2],p[3]][i])
    }
    for(let k=0;k<13;k++) {
      const f=frac(t*(.86+.13*(k%5))+k*.618)
      const x=-.42-5*f, s=(1-f)*(.052+.014*(k%5))
      const y=(k%2?1:-1)*(.45+.58*frac(.37*k)+.24*sin(t*10+k+5*f)+f*.45)
      if(k%3===0) glint(c,x,y,1.9*s,'#fff',p[1],1.55)
      else poly(c,[x+s,y,x,y-s,x-(fire?4.2:7)*s,y-.04*sin(t*9+k),x,y+s],p[2+k%3],p[1],s*.35)
    }
    c.restore()
  }
  function flame(c,p,t,len) {
    // The hotter, faster flickering tongues sit inside the red silhouette.
    for(let j=0;j<3;j++) {
      c.save()
      const s=1-j*.265, a=sin(t*17+j), b=cos(t*20-j)
      c.scale(s,s)
      c.beginPath()
      c.moveTo(1.02,0)
      c.bezierCurveTo(1,-.89,.06,-1.01,-.45,-1.06)
      c.quadraticCurveTo(-1.25,-1.18,-1.78-.28*a,-1.52+.16*b)
      c.quadraticCurveTo(-1.7,-1.13,-1.33,-.85)
      c.bezierCurveTo(-2.09,-1.17,-2.65,-.66+.19*a,-(3.63+.46*b)*len,-.47+.33*a)
      c.quadraticCurveTo(-2.02,.06+.36*b,-1.45,.13+.19*a)
      c.quadraticCurveTo(-1.85,.66,-2.64-.23*a,.49-.15*b)
      c.quadraticCurveTo(-1.81,1.03,-1.04,.8)
      c.quadraticCurveTo(-1.29,1.13,-1.7,1.21+.14*a)
      c.bezierCurveTo(-.68,1.04,.97,1.28,1.02,0)
      c.closePath()
      finish(c,[p[1],p[2],p[3]][j],j===0?p[0]:null,.056)
      c.restore()
    }
    glow(c,.84,p[4],.95)
    c.beginPath()
    c.moveTo(.42,-.1)
    c.bezierCurveTo(.3,-.42,-.2,-.25,-.56,-.3)
    c.quadraticCurveTo(-.49,-.18,-.36,-.08)
    c.quadraticCurveTo(-.6,.07,-1,.01)
    c.bezierCurveTo(-.63,.35,.49,.54,.42,-.1)
    finish(c,'#fff')
    ring(c,.86,'#fffbd0',.076,-1.27,.86)
    ring(c,1.18,p[3],.07,-.66+.28*sin(t*12),1.02)
  }
  function frost(c,p,t) {
    c.save()
    c.rotate(.1*sin(t*10))
    for(const d of [-1,1]) {
      c.save()
      c.scale(1,d)
      poly(c,[.02,.35,-.69,1.11,-1.8,1.28,-.9,.43],p[2],p[0],.055)
      poly(c,[0,.37,-1.8,1.28,-.9,.43],p[4])
      c.restore()
    }
    const shell=[1.49,0,.36,-.86,-.68,-.81,-1.4,0,-.68,.81,.36,.86]
    poly(c,shell,p[1],p[0],.095)
    poly(c,[1.49,0,.36,-.86,-.68,-.81,-1.4,0],p[3])
    poly(c,[1.49,0,.36,-.86,.08,-.28],p[4])
    poly(c,[-1.4,0,-.68,-.81,.08,-.28,.46,0],p[2])
    poly(c,[1.49,0,.36,.86,.08,.28],p[2])
    poly(c,[.08,.28,.36,.86,-.68,.81,-1.4,0],p[1])
    poly(c,[-1.4,0,.08,.28,1.49,0,.08,-.28],p[4])
    poly(c,shell,null,'#dbfeff',.045)
    glow(c,1.22,p[3],.56)
    c.rotate(.73*sin(t*5))
    glint(c,0,0,.55+.07*cos(20*t),'#fff',null,1.78)
    c.restore()
  }
  function spell(c,x,y,side,t,size,progress) {
    if(!(size>0)) return
    const f=unit(progress), p=palettes[side]
    const len=.2+.8*unit(f*5)
    const r=size*(.8+.2*unit(f*13))*(1+.035*sin(17*t))
    begin(c,x,y,r,side)
    glow(c,2.55,p[2],.68)
    comet(c,p,t,side,len)
    if(side) flame(c,p,t,len)
    else frost(c,p,t)
    c.restore()
  }
  function sigil(c,x,y,side,t,size,power) {
    if(!(size>0)) return
    const q=unit(power), p=palettes[side], beat=sin(4.2*t+side)
    begin(c,x,y,size,side)
    glow(c,.97+.13*beat+q*1.38,p[2],.43+q*.34)
    if(q>.01) {
      c.save()
      c.globalAlpha*=q
      c.rotate(t*1.78)
      c.scale(.76+.24*q,.76+.24*q)
      ring(c,1.31,p[1],.115)
      ring(c,1.31,p[4],.045)
      ring(c,1.05,p[2],.055)
      for(let k=0;k<6;k++){
        c.rotate(PI/3)
        ring(c,1.46,p[1],.083,.18,.67)
        ring(c,1.46,p[3],.047,.18,.67)
        poly(c,[1.11,0,1.32,.112,1.65,0,1.32,-.112],p[4],p[1],.053)
      }
      c.rotate(-2.83*t)
      for(let k=0;k<2;k++) {
        c.rotate(PI)
        poly(c,[0,-1.04,.9,.52,-.9,.52],null,p[4],.035)
      }
      c.restore()
    }
    c.save()
    c.rotate(.15*beat+.32)
    glint(c,0,0,.25+.08*beat+q*.48,'#fff',p[3],1.4)
    c.restore()
    for(let k=0;k<6;k++) {
      const f=frac(.63*t+k*.618), a=k*2.4+t*.61
      const r=(.3+f*.89)*(1+.8*q)
      glint(c,r*cos(a),r*sin(a),(.096+.064*q)*sin(PI*f),p[4],p[1],1.38)
    }
    c.restore()
  }
  function burst(c,x,y,kind,progress,size) {
    if(!(size>0) || progress>=1) return
    const f=unit(progress), ease=1-pow(1-f,3), p=palettes[kind]
    begin(c,x,y,size,kind===1)
    const a=c.globalAlpha
    c.globalAlpha=a*(1-f)
    glow(c,2.22+ease*2.41,p[2],.94)
    // Broken shock front with a white-hot core.
    const r=.38+ease*3.29
    for(let j=0;j<2;j++) {
      const angle=PI*(.5+j)+f*.6
      ring(c,r,p[1],.33*(1-f),angle+.09,PI-.18)
      ring(c,r,p[4],.13*(1-f),angle+.09,PI-.18)
      ring(c,r*1.16,p[2],.137*(1-f),angle+.48,.87)
    }
    for(let j=0;j<25;j++) {
      const k=frac(.61803*j), angle=tau*k
      const z=unit((f-.073*frac(j*.46))*1.085)
      if(z>=1) continue
      const dist=(1-pow(1-z,2.85))*(2.5+3.3*frac(j*.351+1.3))
      c.save()
      c.globalAlpha=a*(1-z*z)
      c.translate(dist*cos(angle),dist*sin(angle)+2.3*z*z)
      c.rotate(angle+.58*z*sin(j))
      const h=(.16+.15*frac(j*.42))*(1-z)
      if(j%4===2) {
        glint(c,0,0,h*1.67,p[4],p[1],.7)
      } else {
        const w=h*(2.7+1.55*sin(j))
        poly(c,[w,0,0,h,-1.9*w,0,0,-h],p[2],p[0],.22*h)
        poly(c,[w,0,0,-h,-w*1.62,0,0,h*.18],p[4])
      }
      c.restore()
    }
    const flash=unit(1-f*1.68)
    if(flash>0) {
      c.globalAlpha=a*flash
      const d=(1.16+2.68*unit(f*9))*(.28+.72*flash)
      c.rotate(-.23+f*.95)
      glint(c,0,0,d,p[3],p[1],.86)
      c.rotate(PI*.25)
      glint(c,0,0,d*.84,p[4],p[2],1.18)
      glow(c,1.45*d,p[4],.95)
      glint(c,0,0,d*.84,'#fff',null,1.22)
    }
    c.restore()
  }
  return {spell,burst,sigil}
})();
function paintSpell(ctx,x,y,side,t,size,progress) {
  duelBrush.spell(ctx,x,y,side,t,size,progress)
}
function paintBurst(ctx,x,y,kind,progress,size) {
  duelBrush.burst(ctx,x,y,kind,progress,size)
}
function paintSigil(ctx,x,y,side,t,size,power) {
  duelBrush.sigil(ctx,x,y,side,t,size,power)
}
