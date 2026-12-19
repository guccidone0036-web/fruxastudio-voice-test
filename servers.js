const _H=["raw","githubusercontent","com"].join("."),_RT="";
window.FRUXA_SERVERS={
 voiceRawFolder:"https://"+_H+"/guccidone0036-web/fruxastudio-voice-test/main/voices/",
 plugRawUrl:"https://massage-mandate-constitutional-reading.trycloudflare.com",plugApiUrl:"",parallelWorkers:3,_liveUrl:"",_vCache:{},
 fetchVoice:async function(file){if(this._vCache[file])return this._vCache[file];const urls=["/voices/"+encodeURIComponent(file),this.voiceRawFolder+encodeURIComponent(file)];for(const url of urls){try{const r=await fetch(url,{cache:"force-cache"});if(!r.ok)continue;const blob=await r.blob();if(!blob.size||!blob.type.startsWith("audio/"))continue;this._vCache[file]=URL.createObjectURL(blob);return this._vCache[file]}catch(e){}}throw new Error("Voice audio file load nahi hui: "+file)},
 syncPlug:async function(){return this.getPlugUrl()},
getPlugUrl:function(){return(this._liveUrl||localStorage.getItem("fplug_url")||this.plugRawUrl||"").trim().replace(/\/+$/,"")},
 setPlugUrl:function(u){this._liveUrl=(u||"").trim().replace(/\\/+$/,"");localStorage.setItem("fplug_url",this._liveUrl)},
 pushPlugGlobal:async function(u){this.setPlugUrl(u);return{ok:true,msg:"Saved locally in this test site only."}}
};