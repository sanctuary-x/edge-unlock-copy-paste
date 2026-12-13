// ==UserScript==
// @name         通用复制粘贴解锁
// @namespace    https://github.com/sanctuary-x/
// @version      1.2
// @description  解除网页对复制、剪切、粘贴、选择和右键菜单的限制
// @match        *://*/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BLOCKED_TYPES = new Set([
    'copy', 'cut', 'paste', 'contextmenu',
    'selectstart', 'beforecopy', 'dragstart'
  ]);

  const INLINE_HANDLERS = [
    'oncopy', 'oncut', 'onpaste', 'oncontextmenu',
    'onselectstart', 'onbeforecopy', 'ondragstart'
  ];

  function isClipboardShortcut(event) {
    if (!(event instanceof KeyboardEvent)) return false;
    const key = (event.key || '').toLowerCase();
    return (event.ctrlKey || event.metaKey) &&
      ['c', 'x', 'v', 'a'].includes(key);
  }

  // 阻止页面通过 preventDefault 取消复制、粘贴等默认行为
  const originalPreventDefault = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function () {
    if (this && BLOCKED_TYPES.has(this.type)) return;

    if (this && this.type === 'keydown' && isClipboardShortcut(this)) return;

    if (this && this.type === 'beforeinput' &&
        this.inputType === 'insertFromPaste') {
      return;
    }

    return originalPreventDefault.call(this);
  };

  // 在捕获阶段拦截，避免页面自己的监听器执行
  for (const type of BLOCKED_TYPES) {
    window.addEventListener(type, (event) => {
      event.stopPropagation();
    }, true);
  }

  window.addEventListener('keydown', (event) => {
    if (isClipboardShortcut(event)) event.stopPropagation();
  }, true);

  window.addEventListener('beforeinput', (event) => {
    if (event.inputType === 'insertFromPaste') {
      event.stopPropagation();
    }
  }, true);

  function unlockInlineStyle(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE || !element.style) {
      return;
    }

    const userValue = element.style.getPropertyValue('user-select');
    const userPriority = element.style.getPropertyPriority('user-select');
    const webkitValue = element.style.getPropertyValue('-webkit-user-select');
    const webkitPriority = element.style.getPropertyPriority('-webkit-user-select');

    const alreadyUnlocked =
      userValue === 'text' && userPriority === 'important' &&
      webkitValue === 'text' && webkitPriority === 'important';

    if (alreadyUnlocked) return;

    const blocked =
      userValue === 'none' || webkitValue === 'none' ||
      userPriority === 'important' || webkitPriority === 'important';

    if (!blocked) return;

    element.style.setProperty('user-select', 'text', 'important');
    element.style.setProperty('-webkit-user-select', 'text', 'important');
  }

  function cleanElement(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) return;

    for (const attr of INLINE_HANDLERS) {
      if (element.hasAttribute(attr)) {
        element.removeAttribute(attr);
      }
    }

    unlockInlineStyle(element);
  }

  function cleanTree(root) {
    if (!root || root.nodeType !== Node.ELEMENT_NODE) return;

    cleanElement(root);

    const selector = INLINE_HANDLERS
      .map((attr) => `[${attr}]`)
      .concat(['[style]'])
      .join(',');

    root.querySelectorAll(selector).forEach(cleanElement);
  }

  function start() {
    const root = document.documentElement;
    if (!root) return;

    cleanTree(root);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes') {
          cleanElement(mutation.target);
        } else {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              cleanTree(node);
            }
          });
        }
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: INLINE_HANDLERS.concat(['style'])
    });

    const style = document.createElement('style');
    style.textContent = `
      *, *::before, *::after {
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
        user-select: text !important;
        -webkit-touch-callout: default !important;
      }
    `;

    (document.head || root).appendChild(style);
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
