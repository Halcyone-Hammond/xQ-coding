const test=require('node:test'),assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex)
const daily=require('../src/everyday'),lines=require('../src/juice-lines'),adlib=require('../src/juice')
const api=require('../src/opencode'),mark=require('../src/mark')
const {random}=require('../src/show')
const brief='Make a kinetic sculpture for my hallway.'
const take={speech:'I want a little contraption for the hallway.',
  situation:'I press the switch and a red lantern spins behind the glass.',
  reaction:'What if every spin of the lantern lights another window?',
  turn:'Let it go dark the instant I take my finger off the switch.',
  keyword:'lantern',callback:'Bring back the same lantern when the hallway goes dark.'}
function recipe(text=brief,levels={},seed=933539){
  return {...engine.makeRecipe(),levels:{...daily.levels,R:1,S:1,...levels},brief:{text,fixed:''},
    seed,language:/\p{Script=Han}/u.test(text)?'ZH':'EN',locks:{}}
}
const request=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
const assemble=(p,fields)=>api.parse({output_text:JSON.stringify(fields)},p).text
function move(p,fields){
  const s=request(p).script
  return adlib.arrange(s.pitch.sections.map(k=>fields[k]),s,fields.keyword,true,random)
}
test('Juice has independent English and Chinese fragments, triggered by actions rather than a landmark or punchline',()=>{
  assert.ok(lines.gestures.length>=18)
  assert.equal(lines.gestures.length,new Set(lines.gestures.map(g=>g.id)).size)
  for(const g of lines.gestures){
    assert.ok(g.sounds.length>=3 && g.bits.length>=3)
    for(const row of [...g.sounds,...g.bits]){
      assert.ok(row.every((s,i)=>i%2?/\p{Script=Han}/u.test(s):!/\p{Script=Han}/u.test(s)))
      assert.equal(engine.unsafe(row.join(' ')),false)
    }
  }
  assert.doesNotMatch(JSON.stringify(lines),/macau|macao|gambl|casino|same coin|one more spin|澳门|博彩|赌博/i)
  const variants=new Set()
  for(let seed=0;seed<128;seed++){
    const p=recipe(brief,{},seed),spec=request(p)
    variants.add(spec.script.instinct)
    const body=spec.body.messages.map(x=>x.content).join('\n')
    assert.equal(spec.body.messages[1].content,p.brief.text)
    assert.ok(body.includes(spec.script.instinct))
    for(const g of lines.gestures)for(const [setup] of g.bits)assert.ok(!body.includes(setup))
    assert.doesNotMatch(body,/gamba|same coin|spin again|betting on|gambling on|i.m a genius|one mic/i)
    assert.deepEqual(spec.script.rounds,[])
  }
  assert.equal(variants.size,8)
})
test('Same host fields, 150 seeds. Different takes, untouched ending, no invented audience, assignments or field labels',()=>{
  const lengths=[],bits=lines.gestures.flatMap(g=>g.bits)
  for(const J of [6,7,8,9,10]){
    const takes=new Set(),performances=new Set()
    let total=0
    for(let seed=0;seed<150;seed++){
      const p=recipe(brief,{J},seed)
      const text=assemble(p,take)
      assert.equal(text,assemble(p,take))
      assert.ok(text.includes(take.speech)&&text.endsWith(take.callback))
      assert.doesNotMatch(text,/one mic|heckler|chat|swarm|team|@@|keyword|replyTo|gambl/i)
      assert.equal(mark.score(text).crew.amount,0)
      for(const [setup,,tag] of bits){
        if(text.includes(setup))performances.add(setup)
        if(text.toLowerCase().includes(tag.toLowerCase()))assert.ok(text.includes(setup),tag)
      }
      takes.add(text.split('\n\n').slice(1,-1).join(' '))
      total+=mark.entertainment(text).words
    }
    if(J===6)assert.equal(performances.size,0)
    else assert.ok(performances.size>=4 && takes.size>100)
    lengths.push(total)
  }
  assert.ok(lengths[0]<lengths[1] && lengths[1]<lengths[2] && lengths[2]<lengths[3] && lengths[3]<lengths[4])
})
test('A reaction belongs to its own clause, silence blocks other sounds, quoted words and unused keywords stay out',()=>{
  const kinds=new Set()
  for(let seed=0;seed<140;seed++){
    const p=recipe(brief,{J:9},seed)
    const item=move(p,take)
    kinds.add(item.type)
    if(item.type==='press')assert.doesNotMatch(item.after,/lantern/i)
    const neutral={...take,situation:'An old carpet lies in the hall.',reaction:'A painting on the right wall.',turn:'A painted flower.',keyword:'ZEBRA'}
    assert.doesNotMatch(assemble(p,neutral),/ZEBRA|skrr|tktktk|brrrr/i)
    const silent=move(p,{...neutral,situation:'The wheel spins in complete silence.'})
    assert.ok(['pause','echo'].includes(silent.type))
    const quoted=move(p,{...neutral,situation:'The sign says “a wheel spins and a bell rings”.'})
    assert.ok(!quoted || ['restart','echo'].includes(quoted.type))
    const chinese=recipe('我想做一个会旋转的雕塑。',{J:8},seed)
    const zh=assemble(chinese,{speech:'我要做一个会转的雕塑。',situation:'小轮子在转动。',reaction:'让轮子转动的时候亮起来。',turn:'我松开手它就慢慢停下。',keyword:'轮子',callback:'最后让轮子停在我手边。'})
    assert.doesNotMatch(zh,/[a-z]/i)
    assert.ok(zh.endsWith('最后让轮子停在我手边。'))
  }
  assert.ok(kinds.has('press')&&kinds.has('spin'))
})
test('Protected input suppresses the additional pass. No Chat still allows the speaker to react',()=>{
  for(const p of [recipe(brief,{J:6}),recipe(brief,{I:1}),recipe(brief,{E:1}),
      recipe(brief+' No jokes.'),recipe(brief+' No sound effects.'),recipe(brief+' One sentence.'),
      recipe(brief+' Use “clack clack”.'),recipe(brief+' Use '+String.fromCharCode(96)+'timer'+String.fromCharCode(96)+'.'),
      {...recipe(),locks:{2:'A locked line.'}},{...recipe(),brief:{text:brief,fixed:'Keep this line.'}}]){
    assert.equal(engine.plan(p).juice,false,p.brief.text)
  }
  for(const text of [brief+' No chat.','请做一个会旋转的雕塑，不要弹幕。']){
    const s=engine.plan(recipe(text,{R:10}))
    assert.ok(s.juice)
    assert.deepEqual(s.rounds,[])
  }
  for(const text of ['Build a timer.','Make a cat toy.','做一个时钟。','做一个花园。']){
    const p=recipe(text)
    const result=engine.compile(p).text
    assert.ok(result.includes(text))
    assert.doesNotMatch(result,/short brief|hit enter|read the rest|that’s the whole brief|第二行|句号|就这么多|写得太少/i)
    assert.equal(engine.compile({...p,levels:{...p.levels,S:0}}),null)
  }
})

test('Entertainment measures visible host speech only, with distinct axes and no weight or influence on Mark',()=>{
  const plain='I want a movie. The lantern hangs beside the door. Hold the shot until the actor leaves.'
  const fun='I want a movie. I go, “One more shot, one more shot.” Tktktktk—wait. Why am I holding my breath?! Leave a moment of silence. Over black all you hear is me whispering, “One more.”'
  const result=mark.score(fun),analysis=mark.entertainment(fun)
  assert.deepEqual(result,mark.score(fun))
  assert.equal(result.rows.length,10)
  assert.ok(result.rows.every(r=>r.id!=='entertainment'))
  assert.equal(analysis.detail.length,4)
  assert.ok(analysis.detail.every(r=>r.points>=0 && r.points<=r.max))
  assert.ok(analysis.score>mark.entertainment(plain).score)
  assert.match(analysis.detail.at(-1).reason,/one more/)
  const zh='我想做一个机器人。它在桌上走。哒哒哒！我怎么也跟着走了？我的脚在桌子底下，机器人还在桌上。'
  assert.match(mark.entertainment(zh).detail.at(-1).reason,/机器人/)
  assert.deepEqual(mark.entertainment(plain+'\n\nChat says “Brrrrr! Wait! Wait!”\n\nSound team must layer a drum track.'),mark.entertainment(plain))
  assert.ok(mark.entertainment('Wait! '.repeat(60)).score<=20)
  assert.equal(mark.entertainment('SWARM IT!').score,null)
  assert.throws(()=>mark.entertainment('z'.repeat(160001)),/160000/)
})
