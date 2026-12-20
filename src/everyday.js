// Original EN/ZH examples. Learn the move in a clip, never paste a transcript into a request.
const Everyday=(()=>{
  const voices=typeof JuiceLines==='undefined'?require('./juice-lines'):JuiceLines
  const moves=[
    ['PG06','Demonstrate one small action, then let the instant it ends reveal what I really need.'],
    ['PG23','Act out a tiny moment in the first person. Let what I just did suggest the next idea.'],
    ['17','Describe the thing in my own plain words even if I cannot remember its name. Be precise about the effect.'],
    ['11','Catch myself changing one detail as I talk. Keep the reason for the correction audible.'],
    ['14','Let what a second person could notice from a distance tell me whether the idea works.'],
    ['03','Start broad, then walk through one example and stop on the part that matters to me.']
  ]
  const starts=[['Okay.','好。'],['Wait a second.','等一下。'],['I had a thought.','我想到个事。'],
    ['So, here’s what I want.','我是这么想的。'],['Dude.','哥们。'],['Let me explain.','我说一下。']]
  // A setup and a consequence travel together. Later Chat and Swarm decisions are independent.
  const pairs={
    load:['I click it. And then I click it again. I wouldn’t do that if I knew it was going.','我点一下。然后我又点了一下。我要是知道它在跑，干嘛再点一次。',
      'I want to be doing the next thing by the time my finger comes back down.','我想手指再落下去的时候，已经能干下一步了。'],
    save:['Say I move one thing at the very end. Save it, close it.','比方说我最后一秒挪了一样东西。保存，关掉。',
      'When I come back I’m gonna look for that one thing. That’s how I know which save I’m in.','回来我就看那一样东西。这下我就知道读的是哪个档。'],
    motion:['Let me do it really slowly. There. See how the last little bit does itself?','我给你慢慢走一遍。就这儿。最后这点怎么自己走完了？',
      'I want to be able to follow it with my finger all the way to the end.','我想手指一路跟着它，能一直跟到停下来的地方。'],
    weight:['Look at my hand. I’m doing the exact same thing twice, except this time I let go early.','看我这只手。我两次做的动作一样，就这回松得早一点。',
      'Now I wanna see where it ends up. I should be able to tell which one I let go of first.','现在我想看看它最后停在哪儿。我得能看出来哪个是先松的。'],
    search:['I remember half of it. If I knew what the whole thing was called I’d be looking right at it.','我就记得一半。全名都背得出来的话，我早找到它了。',
      'Let me put that half in, and I wanna go, oh yeah, that one.','就让我把这一半打进去，然后我一看，噢对，就是那个。'],
    audio:['Play it once. That’s fine. Now play it every time I do this. Okay, see, now it’s a lot.','放一次。还好。现在我每弄一下你就放一次。好，你看，这会儿就有点多了。',
      'I still wanna hear it the tenth time. I just don’t want to be waiting for it to end.','第十次我还是想听到它。我就不想一直等它赶紧响完。'],
    control:['When I press down I’m already looking at the next thing. My hand’s still here.','我往下按的时候眼睛已经看下一样了。手还在这儿。',
      'If I gotta look back to find out whether it worked, I’m gonna press it twice.','还得回头看有没有点上的话，我肯定就按两次了。'],
    art:['Make it tiny for a second. Like, move it all the way over there.','先把它缩小一下。就当把它挪到那边那么远。',
      'Whatever I can still pick out, that’s the part I wanna see first when I get close.','现在我还能认出来的那点东西，就是凑近以后我想第一眼看到的。'],
    writing:['I’m reading it out loud. Halfway through I’m going, dude, I would never say that.','我念出声，念一半就想，哥们，这话我绝对说不出口。',
      'Leave the part I’d say to their face. Start there.','留那句我当着他的面也会说的话。就从那儿开始。'],
    layout:['So I open it, I see where I wanna go and I put my thumb over it. Now I can’t see it.','我一打开，看见我要点哪儿了，拇指一盖。好，这下看不见了。',
      'Leave enough showing that I can tell what I’m about to hit.','给我露出一点来，让我知道手指下头要按的是什么。'],
    camera:['I turn, but my eyes are still over here. The camera went with my hand.','我转过去，眼睛还盯着这边。镜头已经跟手跑了。',
      'Give me that little second to finish looking before you take it away from me.','给我留那么一下，让我看完再把它带走。'],
    journey:['I’m out the door, I walk a little bit and I can already see where I started.','我一出门，走了没两步，怎么又看见刚出发的地方了。',
      'Put those two stops together so I actually get to spend some time there.','把那两站排一块儿，让我能真在那里待一会儿。']
  }
  function plan(p,key,draw,english){
    const {J,R,S}=p.levels
    if((J!==6 && J!==7) || R>=8 || S>=6)return null
    const pick=(id,items)=>items[Math.floor(draw(id)*items.length)]
    const [clip,hint]=pick('lesson',moves)
    const example=draw('another')<.55 && pairs[key]
    const live=J===7
    const entries=live?voices.openers:starts
    return {clip,hint,beats:example?[example[english?0:1],example[english?2:3]]:null,
      start:draw('direct')<(live?.32:.52)?'':pick('hello',entries)[english?0:1]}
  }
  const levels=Object.freeze({J:7,U:4,I:7,C:6,E:8,R:5,S:4})
  return {plan,starts,levels}
})()
if(typeof module!=='undefined')module.exports=Everyday
