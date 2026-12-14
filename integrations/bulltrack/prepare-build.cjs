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
edit('mobile/android/app/build.gradle','applicationId "io.github.thomasff.bulltrack"','applicationId "com.dartiq.bulltracktest"');
const strings=path.join(root,'mobile/android/app/src/main/res/values/strings.xml');
const xml=fs.readFileSync(strings,'utf8');
if(!/<string name="app_name">[^<]+<\/string>/.test(xml))throw new Error('Missing app_name');
fs.writeFileSync(strings,xml.replace(/<string name="app_name">[^<]+<\/string>/,'<string name="app_name">DARTIQ BullTrack Test</string>'));
const pkg=path.join(root,'mobile/package.json');
const json=JSON.parse(fs.readFileSync(pkg,'utf8'));
json.dependencies['react-native-webview']='16.0.2';
fs.writeFileSync(pkg,JSON.stringify(json,null,2)+'\n');
console.log('Native DARTIQ scoring panel installed into pinned BullTrack source.');
