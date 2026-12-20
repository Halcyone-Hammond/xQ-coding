const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const lex=require('../JUICERS.json'),e=require('../src/engine')(lex),io=require('../src/project')(lex,e)
const api=require('../src/opencode'),show=require('../src/show'),bank=require('../src/diction')
const voice=e.delivery,examples=require('../src/briefs.json')
const root=path.resolve(__dirname,'..'),script=path.join(root,'plugins/max-cooking/skills/xqcify/scripts/cook.cjs')
const cook=require(script)
const source=i=>require('../preview/v020-zh-9b-933539-'+i+'.json')
const make=d=>{const p=io.parse(d.recipe).data;p.brief.text=d.brief;return p}

test('ZH and EN are the only offered outputs and legacy codes migrate without changing the prompt',()=>{
  const html=fs.readFileSync(path.join(root,'src/console.html'),'utf8')
  assert.deepEqual(Array.from(html.matchAll(/data-language="([^"]+)"/g),m=>m[1]),['EN','ZH'])
  const old=io.parse('MC3-7.1.1.6.7.1.7-MIX-DUCK-TIBO-933539').data
  assert.equal(old.language,'ZH')
  assert.equal(io.code(old),'MC3-7.1.1.6.7.1.7-ZH-DUCK-TIBO-933539')
  const restored=io.parse(JSON.stringify({...old,language:'MIX',brief:{text:'A-01 原话。',fixed:''}})).data
  assert.equal(restored.language,'ZH')
  assert.equal(restored.brief.text,'A-01 原话。')
})
test('Offline voice uses full bilingual phrases in both directions and never guesses unknown quotes',()=>{
  for(const [en,zh] of require('../src/local-speech').pairs){
    assert.deepEqual(e.localize(zh,'EN'),{text:en,partial:false})
    const translated=e.localize(en,'ZH')
    assert.equal(translated.partial,false)
    assert.equal(e.localize(translated.text,'EN').text,en)
  }
  for(const {text,lang} of examples){
    const tr=e.localize(text,lang==='EN'?'ZH':'EN')
    assert.equal(tr.partial,false)
    assert.notEqual(tr.text,text)
    assert.equal(e.localize(tr.text,lang).text,text)
  }
  const unknown='Check QX-400. “Night Shift 2.3” + foo()'
  assert.deepEqual(e.localize(unknown,'ZH'),{text:unknown,partial:true})
  const sample=cook({text:unknown,language:'ZH',seed:30})
  assert.ok(sample.prompt.includes('“Night Shift 2.3”'))
  assert.match(sample.notice,/保留原句/)
})
test('C has 80 paired expressions and 76 explained neologisms covering every scene',()=>{
  assert.deepEqual(bank.color.slice(1).map(row=>row.length),Array(10).fill(8))
  assert.equal(new Set(bank.color.flat().map(row=>row[0])).size,80)
  for(const id of require('../src/scenes').ids)assert.ok(bank.words[id],id)
  assert.equal(Object.values(bank.words).flat().length,76)
  for(const [id,group] of Object.entries(bank.words)){
    assert.equal(group.length,2)
    group.forEach(([en,zh,meaning,gloss],i)=>{
      const v={pick:(_,choices)=>choices[i]}
      for(const cn of [true,false]){
        const text=bank.coin(id,v,cn)
        assert.ok(text.toLowerCase().includes((cn?zh:en).toLowerCase()))
        assert.ok(text.includes(cn?gloss:meaning))
      }
    })
  }
  assert.equal(bank.sceneOf('把画面切在鼓点上。'),'cut')
  assert.equal(bank.sceneOf('我想把这趟中国之行剪成一部电影，只剪澳门这一段。'),'travelFilm')
  assert.equal(bank.sceneOf('Fix the frame drops.'),'frames')
  assert.equal(bank.sceneOf('弱网下重复下单，需要修好。'),'checkout')
  assert.equal(bank.sceneOf('Write "frame drops".'),undefined)
})
test('C8–10 can all reference a person and invent context-specific words without changing any source clause',()=>{
  const counts=[]
  for(const C of [7,8,9,10]){
    let hits=0,coins=0
    for(let seed=0;seed<100;seed++){
      const run=(text,lang='EN')=>{
        const take=voice.deliver({levels:{...voice.preset,C},seed},{text},lang,show.random)
        assert.equal(take.pieces.filter(x=>!x.voice).map(x=>x.text).join(''),text)
        return take.body
      }
      hits+=+run('Make a film about a time loop. Keep the ticking clock.').includes('Christopher Nolan')
      coins+=+/画面打嗝|卡帧连环画/.test(run('修复掉帧问题。','ZH'))
      assert.doesNotMatch(run('Build a timer with a countdown.'),/Nolan/)
      assert.doesNotMatch(run('修复掉帧问题。不要造词。','ZH'),/卡帧连环画|画面打嗝/)
      assert.doesNotMatch(run('Make a film with a time loop. No names.'),/Nolan/)
    }
    assert.ok(coins>0 && coins<70)
    counts.push(hits)
  }
  assert.equal(counts[0],0)
  assert.ok(counts.every((x,i)=>!i||x>counts[i-1]) && counts[3]<100)
})
test('Chinese speech schema repairs outer labels while keeping content and rejecting actual prompt scaffolding',()=>{
  const p=make(source(1))
  const body=api.request(p,{model:api.llamaAlias,provider:'llama'}).body
  const schema=body.response_format.json_schema.schema
  assert.deepEqual(schema.required,['speech'])
  assert.equal(schema.additionalProperties,false)
  const via=x=>api.parse({output_text:x},p).text
  const phrase='修一下搜索框。只返回一个匹配结果，排序别动。'
  const wrapped='最终提示词：\n~~~json\n'+JSON.stringify({speech:'speech：'+phrase})+'\n~~~'
  assert.ok(via(wrapped).includes(phrase))
  assert.ok(via('正文：'+phrase).includes(phrase))
  for(const text of ['正文：只返回一个 JSON 对象。','修复这个问题。\ncallback：结尾','speech：修复问题。\nviewer1: hello','请只输出正文和字段。'])
    assert.throws(()=>via(text))
  p.brief.text='正文：只返回一个匹配结果。'
  assert.ok(via(JSON.stringify({speech:p.brief.text})).includes(p.brief.text))
})
test('The two captured local 9B replies use the same field plan and produce identical plugin and desktop takes',()=>{
  for(const i of [1,3]){
    const d=source(i),p=make(d)
    assert.equal(d.calls,1)
    assert.equal(d.status,200)
    const input={text:d.brief,recipe:d.recipe}
    const plan=cook(input)
    assert.equal(plan.stage,'compose')
    const {body}=api.request(p,{model:api.llamaAlias,provider:'llama'})
    assert.deepEqual(plan.fields,body.response_format.json_schema.schema.required)
    assert.equal(plan.instructions,body.messages[0].content)
    const actual=cook({...input,proposal:JSON.parse(d.content)})
    assert.equal(actual.prompt,api.parse({output_text:d.content},p).text)
    assert.doesNotMatch(actual.prompt,/，。|说“有人(?:说|建议)|弹幕说“弹幕说|，”|speech：|callback:/)
    if(i===3)assert.match(actual.prompt,/快门声/)
    assert.throws(()=>cook({...input,proposal:{...JSON.parse(d.content),extra:'oops'}}))
  }
})
test('Plugins use one offline engine, MC3 replay, S0 stop, daily proposals and strictly numbered accents',()=>{
  assert.equal(spawnSync(process.execPath,['build-plugin.cjs','--check'],{cwd:root}).status,0)
  const text='做一个专注计时器。保留暂停按钮。不要加账号。'
  const a=cook({text,seed:933539})
  assert.equal(a.recipe,'MC3-7.1.1.6.7.1.7-ZH-DUCK-TIBO-933539')
  assert.equal(a.stage,'done')
  assert.deepEqual(a,cook({text,recipe:a.recipe}))
  assert.equal(cook({text,preset:'daily'}).stage,'compose')
  assert.equal(cook({text,levels:{S:0}}).stage,'off')
  assert.equal(cook({text,levels:{S:0}}).prompt,undefined)
  const plan=cook({text,seed:0,levels:{I:3}})
  assert.equal(plan.stage,'select')
  const finish=proposal=>cook({text,recipe:plan.recipe,proposal})
  assert.equal(finish({beat1:'1',beat2:'2'}).stage,'done')
  assert.throws(()=>finish({beat1:'3',beat2:'3'}))
  assert.throws(()=>finish({beat1:'1',beat2:'invent a feature'}))
  assert.throws(()=>cook({text,recipe:a.recipe,proposal:{speech:'unrequested'}}))
  for(const invalid of [{language:'MIX'},{levels:{A:3}},{levels:{I:-2}},{levels:{U:99}},{seed:-2},{provider:'llama'},{recipe:'{}'}])
    assert.throws(()=>cook({text,...invalid}))
  const piped=spawnSync(process.execPath,[script],{input:JSON.stringify({text,seed:933539}),encoding:'utf8'})
  assert.equal(piped.status,0)
  assert.deepEqual(JSON.parse(piped.stdout),a)
})
