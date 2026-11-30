JSON.stringify({
  n: document.querySelectorAll("#toc a").length,
  lv1: document.querySelectorAll("#toc a.lv1").length,
  lv2: document.querySelectorAll("#toc a.lv2").length,
  lv3: document.querySelectorAll("#toc a.lv3").length,
  dead: [...document.querySelectorAll("#toc a")].filter(function (a) {
    return !document.getElementById(a.getAttribute("href").slice(1));
  }).length,
  toc: getComputedStyle(document.getElementById("toc")).transform,
  btn: getComputedStyle(document.getElementById("toc-btn")).display,
  pad: getComputedStyle(document.body).paddingLeft,
  active: document.querySelectorAll("#toc a.active").length
})
