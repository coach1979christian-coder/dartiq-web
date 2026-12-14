// SPDX-License-Identifier: AGPL-3.0-or-later
// Experimental integration for the independently licensed BullTrack test APK.
// Run from the DARTIQ repository: node integrations/bulltrack/prepare-build.cjs <BullTrack checkout>
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(process.argv[2]||'upstream');
const upstream='c3ab227185db1f03cdb4f8c1b2076802d9db6aea';
const {execFileSync}=require('node:child_process');
const actual=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(actual!==upstream)throw new Error('Unsupported BullTrack commit: '+actual);
function edit(rel,from,to){
 const file=path.join(root,rel);const src=fs.readFileSync(file,'utf8');
 if(src.split(from).length!==2)throw new Error('Expected exactly one patch anchor: '+rel);
 fs.writeFileSync(file,src.replace(from,to));
}
const html=fs.readFileSync(path.join(__dirname,'dartiq-autoscoring-bulltrack.html'),'utf8');
const panel=fs.readFileSync(path.join(__dirname,'DartiqLivePanel.tsx'),'utf8');
const out=path.join(root,'mobile/src/ui/components');
fs.writeFileSync(path.join(out,'DartiqLivePanel.tsx'),panel);
fs.writeFileSync(path.join(out,'dartiqLiveHtml.ts'),'// SPDX-License-Identifier: AGPL-3.0-or-later\nexport const dartiqLiveHtml = '+JSON.stringify(html)+';\n');
edit('mobile/src/ui/screens/GameScreen.tsx',
"import { Scoreboard } from '../components/Scoreboard';",
"import { Scoreboard } from '../components/Scoreboard';\nimport { DartiqLivePanel } from '../components/DartiqLivePanel';");
edit('mobile/src/ui/screens/GameScreen.tsx','      <Scoreboard\n','      <DartiqLivePanel />\n      <Scoreboard\n');
edit('mobile/android/app/build.gradle','applicationId "io.github.thomasff.bulltrack"','applicationId "com.dartiq.bulltrackglidepilot"');
const strings=path.join(root,'mobile/android/app/src/main/res/values/strings.xml');
const xml=fs.readFileSync(strings,'utf8');
if(!/<string name="app_name">[^<]+<\/string>/.test(xml))throw new Error('Missing app_name');
fs.writeFileSync(strings,xml.replace(/<string name="app_name">[^<]+<\/string>/,'<string name="app_name">DARTIQ BullTrack Glide Pilot</string>'));
const pkg=path.join(root,'mobile/package.json');
const json=JSON.parse(fs.readFileSync(pkg,'utf8'));
json.dependencies['react-native-webview']='16.0.2';
fs.writeFileSync(pkg,JSON.stringify(json,null,2)+'\n');

const bridgePanelSource = "\n// DARTIQ isolated bridge transport. Only the test page receives confirmed score data.\nconst bridgePage='https://coach1979christian-coder.github.io/dartiq-web/dartiq-bulltrack-glide-pilot.html';\nconst bridgeAlias='https://getdartiq.com/dartiq-bulltrack-glide-pilot.html';\nconst isBridgePage=(url:string)=>url===bridgePage||url===bridgeAlias;\nconst BridgePanel=()=>{\n const [mounted,setMounted]=useState(false);\n const [open,setOpen]=useState(false);\n const view=useRef<WebView>(null);\n const ready=useRef(false);\n const latest=useRef('');\n const completed=useGameStore(s=>s.completedRounds);\n const started=useGameStore(s=>s.gameStartedAt);\n const primary=useGameStore(s=>s.players[0]?.id??'');\n const send=()=>{if(ready.current&&latest.current)view.current?.injectJavaScript(latest.current);};\n useEffect(()=>{\n  const payload={version:1,engine:'bulltrack-native',gameId:started===null?'':String(started),primaryPlayerId:primary,rounds:completed.map(r=>({roundIndex:r.roundIndex,playerId:r.playerId,darts:r.throws.map(d=>({ring:d.ring,score:d.score,needsCheck:!!d.needsCheck}))}))};\n  latest.current='window.dartiqReceiveConfirmedRounds && window.dartiqReceiveConfirmedRounds('+JSON.stringify(JSON.stringify(payload))+');true;';\n  send();\n },[completed,started,primary]);\n return <View style={{marginTop:8}}>\n  <Pressable onPress={()=>{if(!mounted)setMounted(true);setOpen(v=>!v);}} style={{padding:12,borderRadius:8,backgroundColor:'#123b5a'}}>\n   <Text style={{color:'#e4f5ff',fontWeight:'700',textAlign:'center'}}>{open?'HIDE MATCH TEST / THROW DARTS':'OPEN DARTIQ GLIDE PILOT'}</Text>\n  </Pressable>\n  {mounted?<View style={{height:open?620:1,overflow:'hidden'}}>\n   <WebView ref={view} source={{uri:bridgePage}} originWhitelist={['https://coach1979christian-coder.github.io','https://getdartiq.com']}\n    onShouldStartLoadWithRequest={r=>isBridgePage(r.url)}\n    onLoadStart={()=>{ready.current=false;}}\n    onLoadEnd={e=>{ready.current=isBridgePage(e.nativeEvent.url);send();}}\n    onError={()=>{ready.current=false;}}\n    javaScriptEnabled domStorageEnabled nestedScrollEnabled\n    allowFileAccess={false} allowUniversalAccessFromFileURLs={false} mixedContentMode=\"never\"\n    style={{flex:1,backgroundColor:'#020712'}} />\n  </View>:null}\n </View>;\n};\nexport const DartiqLivePanel=()=> <View><NativeScorePanel/><BridgePanel/></View>;\n";
const livePanelFile=path.join(out,'DartiqLivePanel.tsx');
let bridgePanel=fs.readFileSync(livePanelFile,'utf8');
for(const [a,b] of [
 ["import React, { useEffect, useRef } from 'react';","import React, { useEffect, useRef, useState } from 'react';"],
 ["import { View, StyleSheet } from 'react-native';","import { View, StyleSheet, Pressable, Text } from 'react-native';"],
 ["export const DartiqLivePanel = () => {","const NativeScorePanel = () => {"]
]){
 if(bridgePanel.split(a).length!==2)throw new Error('Bridge panel anchor missing: '+a);
 bridgePanel=bridgePanel.replace(a,b);
}
fs.writeFileSync(livePanelFile,bridgePanel+'\n'+bridgePanelSource);

console.log('Native DARTIQ scoring panel installed into pinned BullTrack source.');
