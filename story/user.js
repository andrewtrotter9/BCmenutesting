window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
window.Script404 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script405 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script406 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script407 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script408 = function()
{
  (function () {

  // =========================================================
  // CONFIG (you said you tweaked hold to 1.5)
  // =========================================================
  var wipeIn  = 0.6; // seconds
  var hold    = 2; // seconds
  var wipeOut = 0.6; // seconds

  // Stagger start offsets for each section (seconds)
  // Tweak these if you want more/less delay between sections.
var offsets = {
  section1: 0.0,
  section2: 1.8,
  section3: 3.6
};

  // =========================================================
  // SAFETY: stop any previous runs (revisiting slide, etc.)
  // =========================================================
  if (window.__wipeTimelines && Array.isArray(window.__wipeTimelines)) {
    window.__wipeTimelines.forEach(function (t) { try { t.kill(); } catch(e){} });
  }
  window.__wipeTimelines = [];

  if (typeof gsap === "undefined") {
    alert("GSAP not found");
    return;
  }

  // =========================================================
  // HELPERS
  // =========================================================
  function el(id) {
    return document.querySelector('[data-model-id="' + id + '"]');
  }

  function buildSectionTimeline(ids) {
    // ids = [IMG1, BLUE1, IMG2, BLUE2]
    function hideAll() {
      ids.forEach(function (id) {
        var n = el(id);
        if (n) {
          n.style.visibility = "hidden";
          gsap.set(n, { clipPath: "inset(0% 100% 0% 0%)" });
        }
      });
    }

    function wipeOn(node) {
      node.style.visibility = "visible";
      gsap.fromTo(
        node,
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: wipeIn, ease: "power3.inOut" }
      );
    }

    function wipeOff(node) {
      gsap.to(node, {
        clipPath: "inset(0% 0% 0% 100%)",
        duration: wipeOut,
        ease: "power3.inOut",
        onComplete: function () {
          node.style.visibility = "hidden";
          gsap.set(node, { clipPath: "inset(0% 100% 0% 0%)" });
        }
      });
    }

    // Resolve nodes now (and fail fast if any missing)
    var nodes = ids.map(function (id) { return el(id); });
    if (nodes.some(function (n) { return !n; })) {
      console.warn("Missing one or more elements for section:", ids, nodes);
      return null;
    }

    hideAll();

    var tl = gsap.timeline({ repeat: -1 });

    nodes.forEach(function (node) {
      tl.add(function () { wipeOn(node); });
      tl.to({}, { duration: hold });
      tl.add(function () { wipeOff(node); });
    });

    return tl;
  }

  // =========================================================
  // SECTION IDS (your provided)
  // Order: [IMG1, BLUE1, IMG2, BLUE2]
  // =========================================================
  var section1 = ["6KIfq0DEMYS", "6G8w2mE2Pmd", "5ndfgTh2UDi", "5zJVps29vBv"];
  var section2 = ["5bLADagA0oM", "5WT4sKMtjaN", "5fqe4pwAd5s", "5kgnln6K8Wt"];
  var section3 = ["6P8gMVYUh8s", "65vZ6IaZKcG", "5rMZm0JyPuS", "6nFLnkck4ox"];

  // =========================================================
  // BUILD + START (staggered)
  // =========================================================
  function startTimelineWithOffset(tl, offsetSeconds) {
    if (!tl) return;
    // Start timeline "as if" it had been running for offsetSeconds
    // This avoids needing delays and keeps looping perfectly.
    tl.time(offsetSeconds, false);
    window.__wipeTimelines.push(tl);
  }

  var tl1 = buildSectionTimeline(section1);
  var tl2 = buildSectionTimeline(section2);
  var tl3 = buildSectionTimeline(section3);

  startTimelineWithOffset(tl1, offsets.section1);
  startTimelineWithOffset(tl2, offsets.section2);
  startTimelineWithOffset(tl3, offsets.section3);

})();

}

window.Script409 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script410 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script411 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script412 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script413 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script414 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script415 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script416 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script417 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script418 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script419 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script420 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script421 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script422 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script423 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script424 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script425 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script426 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script427 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script428 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script429 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script430 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script431 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script432 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script433 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script434 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script435 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script436 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script437 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script438 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script439 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script440 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script441 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script442 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script443 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script444 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script445 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script446 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script447 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script448 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script449 = function()
{
  const transition = document.querySelector('[data-model-id="5oIL5OEuUgY"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script450 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script451 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script452 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script453 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script454 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script455 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script456 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script457 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script458 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script459 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script460 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script461 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script462 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script463 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script464 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script465 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script466 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script467 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script468 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script469 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script470 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script471 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script472 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script473 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script474 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script475 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script476 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script477 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script478 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script479 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script480 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script481 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script482 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script483 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script484 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script485 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script486 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script487 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script488 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script489 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script490 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script491 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script492 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script493 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script494 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script495 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script496 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script497 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script498 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script499 = function()
{
  const transition = document.querySelector('[data-model-id="5WQpUwMkzLH"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script500 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script501 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script502 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script503 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script504 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script505 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script506 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script507 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script508 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script509 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script510 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script511 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script512 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script513 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script514 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script515 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script516 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script517 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script518 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script519 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script520 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script521 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script522 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script523 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script524 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script525 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script526 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script527 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script528 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script529 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script530 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script531 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script532 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script533 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script534 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script535 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script536 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script537 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script538 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script539 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script540 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script541 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script542 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script543 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script544 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script545 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script546 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script547 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script548 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script549 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script550 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script551 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script552 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script553 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script554 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script555 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

window.Script556 = function()
{
  var player = GetPlayer();
var appState = window.DS ? DS.appState : require("helpers/appState");

var volume = player.GetVar("audioOn") ? 1 : 0;
appState.onToggleVolume(volume);
}

window.Script557 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script558 = function()
{
  if (window.hackInited){
	console.log('LMS code is already initialised. Abort.');
	return;
}
window.hackInited = true;

const USER_VAR_NAME = 'userName';
const Player = GetPlayer();

function findLMSAPI(win) {
	// look in this window
	if (win.hasOwnProperty('GetStudentID')) return win;

	// all done if no parent
	else if (win.parent == win) return null;

	// climb up to parent window & look there
	else return findLMSAPI(win.parent);
}

const lmsAPI = findLMSAPI(this);

if (!lmsAPI)
	return;

// Get User Name from LMS
const lmsName = lmsAPI.GetStudentName();
console.log('LMS user name', lmsName);
if (lmsName) {
	const arr = lmsName.split(',');
	const userName = arr[1] + ' ' + arr[0];
	Player.SetVar(USER_VAR_NAME, userName);
	console.log('Name in SL', userName);
}
}

window.Script559 = function()
{
  function loadScript(src, integrity, crossorigin) {
	if (!document.querySelector(`script[src="${src}"]`)) {
		const script = document.createElement('script');
	    const head = document.getElementsByTagName('head')[0];
	    script.type = 'text/javascript';
	    script.src = src;
	    if (integrity)
	    	script.setAttribute('integrity', integrity);
	    if (crossorigin)
	    	script.setAttribute('crossorigin', crossorigin);
	    head.appendChild(script);
    }
}

loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js', 'sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/', 'anonymous');
}

window.Script560 = function()
{
  function unlockText() {
  document.querySelectorAll('svg text').forEach(el => {
    el.style.pointerEvents = 'auto';
    el.style.userSelect = 'text';
    el.style.webkitUserSelect = 'text';
  });
}

unlockText();

// Re-apply as new slides/layers render
new MutationObserver(unlockText).observe(document.body, {
  childList: true,
  subtree: true
});

// Keep native right-click Copy from being hijacked
document.addEventListener('contextmenu', e => e.stopPropagation(), true);
}

window.Script561 = function()
{
  const transition = document.querySelector('[data-model-id="6claQIoVvBv"]');
const transitionRect = transition.querySelector('path');

var direction = getVar ('transition');

var next = getVar ('transition_direction_NEXT');
var back = getVar ('transition_direction_BACK');

var colour;

if (direction === next){
	colour = getVar ('transition_colour_NEXT');
	
}
else if (direction === back){
	colour = getVar ('transition_colour_BACK');
}

transitionRect.setAttribute('fill', colour);

}

};
