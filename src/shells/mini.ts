// Entry for WeChat and Douyin mini-games. The build script defines __TARGET__ as 'wx' or 'tt'.
import { createMiniPlatform, type MiniApi } from '../platform/minigame';
import { startApp } from '../app/app';
import { THEME } from './theme';

declare const __TARGET__: 'wx' | 'tt';
declare const wx: MiniApi;
declare const tt: MiniApi;
const api = __TARGET__ === 'wx' ? wx : tt;
startApp(createMiniPlatform(api, __TARGET__), { theme: THEME });
