export const THEME_STORAGE_KEY = "edutech-theme";

/**
 * Runs in <head> before first paint: applies the saved theme ("light",
 * "dark" or "system") so there's no flash, and keeps following the OS
 * setting while the preference is "system".
 */
export const themeScript = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var m=window.matchMedia("(prefers-color-scheme: dark)");function a(){var p=null;try{p=localStorage.getItem(k)}catch(e){}var d=p==="dark"||(p!=="light"&&m.matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}a();m.addEventListener("change",a);window.addEventListener("storage",a);window.__applyTheme=a}catch(e){}})()`;
