// Original EN/ZH delivery pairs for quiet speech. {line} is the speaker's
// intact sentence, never a field supplied by the audience or the model.
const QuietLines=(()=>{
  const levels=[null,
    {
      open:[
        ['Mm. Fine.','嗯。行吧。'],["I'll make it quick.",'我就说两句。'],
        ['One thing, I guess.','就一件事吧。'],['Uh. Yeah.','呃。嗯。'],['Fine, here goes.','行吧，我说。']
      ],
      pause:[
        ['{line} Mm.','{line}嗯。'],['{line} Yeah, that.','{line}嗯，就这。'],
        ['{line} More or less.','{line}差不多吧。'],['{line} I guess.','{line}大概吧。'],['{line} You get it.','{line}你懂的。']
      ],
      turn:[
        ['Actually… {line}','其实……{line}'],['Oh, right. {line}','哦，对。{line}'],
        ['Wait. {line}','等下。{line}'],['One more thing. {line}','还有个事。{line}'],['I mean… {line}','我是说……{line}']
      ],
      close:[
        ["That's about it.",'就这些吧。'],['That’ll do.','这样就行。'],['Yeah. Done.','嗯。说完了。'],
        ["That's all I've got.",'我就想到这儿。'],["I'll leave it there.",'就先这样吧。']
      ]
    },
    {
      open:[
        ['Mhm… okay.','嗯……好。'],['Uh, one sec.','呃，等会儿。'],['So, uh…','那个，呃……'],
        ['Hang on, let me think.','等会儿，我想想。'],['Oh. Yeah, okay.','哦。嗯，好。']
      ],
      pause:[
        ['{line} Give me a second.','{line}让我缓一下。'],['{line} Uh… yeah.','{line}呃……对。'],
        ['{line} Where was I?','{line}我说到哪儿了？'],['{line} Mm, okay.','{line}嗯，好。'],['{line} Let me think.','{line}我想一下。']
      ],
      turn:[
        ['Oh, and… {line}','哦，还有……{line}'],['Right, where was I? {line}','对了，我说到哪了？{line}'],
        ['Uh, about that. {line}','呃，就是刚才那个。{line}'],['One second… {line}','稍等……{line}'],['Okay, so… {line}','好，那……{line}']
      ],
      close:[
        ["Yeah, that's it.",'嗯，就是这样。'],['Mm. Good enough.','嗯，差不多得了。'],['I think that’s everything.','好像就这些了。'],
        ['Okay. I’m done.','好。我说完了。'],["I can't think of anything else.",'别的我想不到了。']
      ]
    },
    {
      open:[
        ['Yeah, sure.','嗯，行啊。'],['Okay, so.','好，那就。'],['Here’s what I had in mind.','我是这么想的。'],
        ['I was thinking…','我刚才在想……'],['Alright. Just this.','行。就这个。']
      ],
      pause:[
        ['{line} That’s the idea.','{line}差不多这个意思。'],['{line} You know?','{line}你懂吧？'],
        ['{line} Something like that.','{line}大概这样。'],['{line} Sort of.','{line}差不多。'],['{line} That part, yeah.','{line}对，就那儿。']
      ],
      turn:[
        ['Or, wait. {line}','或者，等下。{line}'],['I mean, look. {line}','我是说，你看。{line}'],
        ['So here’s the thing. {line}','是这么回事。{line}'],['Okay, and then… {line}','好，接着呢……{line}'],['Oh, also. {line}','哦，还有。{line}']
      ],
      close:[
        ['Yeah, like that.','嗯，就那样。'],['That’s pretty much it.','基本就这些。'],['I’d go with that.','我会选这个。'],
        ['That’s the idea, anyway.','反正我是这么想的。'],['That works for me.','我觉得这样可以。']
      ]
    },
    {
      open:[
        ['Okay, hear me out.','行，听我说。'],['Right. So…','对。所以……'],['I have a thought.','我有个想法。'],
        ['Hey, quick thing.','哎，简单说个事。'],['Alright, let me try this.','好，我试着说一下。']
      ],
      pause:[
        ['{line} Still with me?','{line}跟上了吗？'],['{line} You see it?','{line}看出来了吗？'],
        ['{line} Right there.','{line}就在那儿。'],['{line} Right?','{line}对吧？'],['{line} That’s the bit I mean.','{line}我说的就是这块。']
      ],
      turn:[
        ['Hold on, though. {line}','不过，等会儿。{line}'],['Okay, picture this. {line}','好，你想一下。{line}'],
        ['Now, here’s the part I mean. {line}','我说的是这部分。{line}'],['So I’m thinking… {line}','所以我在想……{line}'],['Actually, look. {line}','其实你看。{line}']
      ],
      close:[
        ['That’s what I mean.','我就是这个意思。'],['I think that works.','我觉得行。'],['That’s how I see it.','在我脑子里就是这样。'],
        ['Yeah, that’s closer.','嗯，这就比较接近了。'],["That's all I meant.",'我想说的就这些。']
      ]
    },
    {
      open:[
        ['Okay, look.','好，你看。'],['Hey, I’ve got an idea.','哎，我有个主意。'],['Listen, real quick.','听我说两句。'],
        ['Alright, picture this.','来，想象一下。'],['So, here’s what I want.','我想要的是这样。']
      ],
      pause:[
        ['{line} See what I mean?','{line}懂我的意思吧？'],['{line} That’s the part.','{line}就是这一段。'],
        ['{line} Can you picture it?','{line}能想象出来吗？'],['{line} You see where this is going?','{line}知道我接下来要说什么了吧？'],['{line} That’s the idea so far.','{line}我目前就想到这儿。']
      ],
      turn:[
        ['Now watch this. {line}','接着看这儿。{line}'],['Wait, I’ve got it. {line}','等会儿，我想到了。{line}'],
        ['Here’s my favorite part. {line}','我最喜欢的是这段。{line}'],['But here’s the thing. {line}','不过关键在这儿。{line}'],['Oh, and get this. {line}','哦，再听听这个。{line}']
      ],
      close:[
        ['That’s what I’m going for.','我要的就是这种感觉。'],['Okay, that’s the idea.','好，这就是我的想法。'],
        ['That’s how I pictured it.','我想象中就是这样。'],['That’s the bit I care about.','我在意的是这部分。'],['Yeah, that’s the one.','对，就是它。']
      ]
    }]
  const fill=(template,line)=>template.replace('{line}',()=>line)
  return {levels,fill}
})()
if(typeof module!=='undefined')module.exports=QuietLines
