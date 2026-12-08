// Bundle the shared core into WeChat and Douyin mini-game projects under build/.
import { build } from 'esbuild';
import { mkdir, writeFile, rm } from 'node:fs/promises';
const root = new URL('../', import.meta.url).pathname;
const appid = { wx: 'touristappid', tt: 'testappid' };
const targets = {
  wx: {
    dir: 'build/wechat',
    project: { description: '成语成真', setting: { urlCheck: true, es6: true, enhance: true, minified: true }, compileType: 'game', libVersion: '3.7.0', appid: appid.wx, projectname: 'chengyu-chengzhen', condition: {} },
    projectFile: 'project.config.json',
  },
  tt: {
    dir: 'build/douyin',
    project: { appid: appid.tt, projectname: 'chengyu-chengzhen', setting: { es6: true, minified: true }, compileType: 'game' },
    projectFile: 'project.config.json',
  },
};
for (const [t, c] of Object.entries(targets)) {
  const dir = root + c.dir;
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  await build({
    entryPoints: [root + 'src/shells/mini.ts'],
    bundle: true, format: 'iife', target: 'es2017', minify: true,
    define: { __TARGET__: JSON.stringify(t) },
    outfile: dir + '/game.js', logLevel: 'warning',
  });
  await writeFile(dir + '/game.json', JSON.stringify({ deviceOrientation: 'portrait', showStatusBar: false, networkTimeout: { request: 10000 } }, null, 2));
  await writeFile(dir + '/' + c.projectFile, JSON.stringify(c.project, null, 2));
  console.log(`build-mini: ${c.dir}/game.js`);
}
