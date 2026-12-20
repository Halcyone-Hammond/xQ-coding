// Frozen v0.14 fixture for xQc-Mark 2.
// Keep the main voice and its own answers. An untagged quotation may be the speaker acting out a scene.
const HostReading=(()=>{
  const crew=typeof Mobilize==='undefined'?require('../../src/mobilize'):Mobilize
  const {analyzeCrew}=typeof DispatchReading==='undefined'?require('./dispatch'):DispatchReading
  const crowd=/\b(?:chat|heckler|backseater|(?:this guy|bro|somebody|one guy) goes)\b/i
  const quoted=/(?:\b(?:and )?(?:wait, )?(?:chat(?:['’]s going| (?:says|goes|asks|is going))?|i see this in chat|(?:somebody(?: in chat| else)?|someone(?: in chat)?|one guy|this guy|bro|(?:(?:that )?same |some |a |the )(?:guy|viewer|backseater|heckler)) (?:says|asks|goes))\b)[\s,:—-]*(?:“[^”\n]*”|"[^"\n]*"|「[^」\n]*」)/gi
  function host(source){
    const paragraphs=String(source||'').replace(/\r\n?/g,'\n').split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean)
    const {content}=analyzeCrew(paragraphs,crowd,crew)
    return content.map(x=>x.text.replace(quoted,' ').replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n')
  }
  return {host}
})()
if(typeof module!=='undefined')module.exports=HostReading
