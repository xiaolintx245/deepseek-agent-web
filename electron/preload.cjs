// 预加载脚本：在隔离上下文中向渲染进程暴露最小桥接
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('deepseekDesktop', {
  isDesktop: true,
});
