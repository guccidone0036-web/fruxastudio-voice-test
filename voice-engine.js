window.FRUXA_ENGINE = {
  parseScript: function (rawText) {
    const dialogues = [], speakers = {};
    let curSpk = "Narrator", curEmo = "neutral";
    rawText.split("\n").forEach(line => {
      const l = line.trim(); if (!l) return;
      const ci = l.indexOf(":");
      if (ci > 0 && ci < 35) {
        const name = l.slice(0, ci).replace(/\[[^\]]+\]/g, "").trim();
        const rest = l.slice(ci + 1).trim(), em = rest.match(/^\[([^\]]+)\]\s*(.*)$/);
        if (name && (Object.keys(speakers).length < 30 || speakers[name])) {
          curSpk = name; speakers[curSpk] = true;
          if (em) { curEmo = em[1].toLowerCase(); if (em[2]) dialogues.push({s:curSpk,e:curEmo,t:em[2]}); }
          else { curEmo = "neutral"; if (rest) dialogues.push({s:curSpk,e:curEmo,t:rest}); }
          return;
        }
      }
      const em2=l.match(/^\[([^\]]+)\]\s*(.*)$/);
      if(em2){curEmo=em2[1].toLowerCase();if(em2[2]){dialogues.push({s:curSpk,e:curEmo,t:em2[2]});speakers[curSpk]=true;}}
      else{dialogues.push({s:curSpk,e:curEmo,t:l});speakers[curSpk]=true;}
    });
    return {dialogues,speakerList:Object.keys(speakers)};
  },
  autoDetectEmotions: function(rawText){
    return rawText.split("\n").map(line=>{
      const l=line.trim();if(!l)return line;const ci=l.indexOf(":");let prefix="",body=l;
      if(ci>0&&ci<35){prefix=l.slice(0,ci+1)+" ";body=l.slice(ci+1).trim();}
      if(!body||body.startsWith("["))return line;let tag="[friendly]";
      if(/!{2,}|वाह|कमाल|गज़ब|मज़ा|अरे वाह|बधाई|शानदार|जीत|happy|wow|yay|hurray/i.test(body))tag="[excited]";
      else if(/गुस्सा|चुप|खबरदार|बकवास|हिम्मत|angry|shut up|hate/i.test(body))tag="[angry]";
      else if(/दुख|रो|आंसू|माफ़|अफ़सोस|टूट|दर्द|उदास|sad|sorry|cry|pain|alone/i.test(body))tag="[sad]";
      else if(/धीरे|राज़|चुपके|डर|खामोश|सुनो|whisper|secret|quiet|scared/i.test(body))tag="[whisper]";
      else if(/गंभीर|सच|फ़ैसला|वक्त|ज़िंदगी|मुश्किल|इतिहास|serious|truth|important/i.test(body))tag="[serious]";
      else if(/खुश|मुस्कुरा|प्यार|अच्छा|smile|love|great/i.test(body))tag="[happy]";
      return prefix+tag+" "+body;
    }).join("\n");
  },
  buildWav:function(chunks,gapMs,sampleRate){
    const sr=sampleRate||24000,gapSamples=Math.round(sr*(gapMs/1000));
    const total=chunks.reduce((a,b)=>a+b.length,0)+Math.max(0,chunks.length-1)*gapSamples;
    const out=new Float32Array(total);let pos=0;
    chunks.forEach((arr,i)=>{out.set(arr,pos);pos+=arr.length+(i<chunks.length-1?gapSamples:0);});
    const ab=new ArrayBuffer(44+out.length*2),dv=new DataView(ab),w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
    w(0,"RIFF");dv.setUint32(4,36+out.length*2,true);w(8,"WAVEfmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
    dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,"data");dv.setUint32(40,out.length*2,true);
    for(let i=0;i<out.length;i++){const s=Math.max(-1,Math.min(1,out[i]));dv.setInt16(44+i*2,s<0?s*0x8000:s*0x7FFF,true);}
    return new Blob([ab],{type:"audio/wav"});
  },
  generateSequential: async function(dialogues,speakerMap,allVoices,plugUrl,onProgress){
    if(localStorage.getItem("fprovider")==="vartaloop"){
      const ac=new(window.AudioContext||window.webkitAudioContext)({sampleRate:24000}),pcmChunks=new Array(dialogues.length);
      let next=0,done=0;const workersCount=Math.min(3,dialogues.length);
      const worker=async()=>{while(next<dialogues.length){const idx=next++,item=dialogues[idx],vIdx=speakerMap[item.s]!=null?speakerMap[item.s]:0,v=allVoices[vIdx]||allVoices[0];
        const res=await fetch("/api/vartaloop",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:item.t,voice:v.id,style:["excited","sad","whisper"].includes(item.e)?item.e:"",format:"wav",email:(JSON.parse(localStorage.getItem("fruxa_google_user")||"{}").email||""),googleCredential:(JSON.parse(localStorage.getItem("fruxa_google_user")||"{}").credential||"")})});
        if(!res.ok){let msg="VartaLoop request failed ("+res.status+")";try{msg=(await res.json()).error||msg}catch(e){}throw new Error(msg)}
        const dec=await ac.decodeAudioData(await res.arrayBuffer());pcmChunks[idx]=dec.getChannelData(0);done++;onProgress(done,dialogues.length,item.s);
      }};
      await Promise.all(Array.from({length:workersCount},worker));await ac.close();return pcmChunks;
    }
    const ac=new(window.AudioContext||window.webkitAudioContext)({sampleRate:24000});
    const pcmChunks=new Array(dialogues.length);let next=0,done=0;
    const workersCount=Math.min(6,dialogues.length);
    const fetchOne=async payload=>{
      for(let attempt=0;attempt<3;attempt++){
        try{
          const res=await fetch(plugUrl+"/v1/tts",{method:"POST",headers:{"Content-Type":"application/json","X-API-Key":"FRUXA_SHIELD_9921_SEC"},body:JSON.stringify(payload)});
          if(!res.ok)throw new Error("Server Status "+res.status);
          return await res.arrayBuffer();
        }catch(err){if(attempt===2)throw err;await new Promise(r=>setTimeout(r,1200))}
      }
    };
    const worker=async()=>{while(next<dialogues.length){const idx=next++,item=dialogues[idx],vIdx=speakerMap[item.s]!=null?speakerMap[item.s]:0,v=allVoices[vIdx]||allVoices[0];
      const ab=await fetchOne({text:item.t,voice_file:v.file||"",emotion:item.e||"neutral",ref_b64:v.data||""});
      const dec=await ac.decodeAudioData(ab);pcmChunks[idx]=dec.getChannelData(0);done++;onProgress(done,dialogues.length,item.s);
    }};
    await Promise.all(Array.from({length:workersCount},worker));await ac.close();return pcmChunks;
  }
};