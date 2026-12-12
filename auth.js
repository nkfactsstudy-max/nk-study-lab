/* NK Study Lab — login (Firebase Authentication: Email/Password + Google). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var cfg = window.NK_FIREBASE;
  var msg = $('msg');
  function say(t, ok) { msg.textContent = t; msg.className = 'msg ' + (ok ? 'ok' : 'err'); }
  function hindi(e) {
    var c = (e && e.code) || '';
    var m = {
      'auth/invalid-email': 'Email सही नहीं है।',
      'auth/missing-password': 'Password लिखो।',
      'auth/weak-password': 'Password कम से कम 6 अक्षर का रखो।',
      'auth/email-already-in-use': 'यह email पहले से जुड़ा है। Login करो।',
      'auth/invalid-credential': 'Email या password गलत है।',
      'auth/user-not-found': 'Email या password गलत है।',
      'auth/wrong-password': 'Email या password गलत है।',
      'auth/too-many-requests': 'बहुत बार कोशिश हो गई। थोड़ी देर बाद फिर करो।',
      'auth/popup-closed-by-user': 'Google विंडो बंद हो गई।',
      'auth/network-request-failed': 'इंटरनेट जाँचो और फिर कोशिश करो।',
      'auth/unauthorized-domain': 'यह साइट अभी Firebase में मंज़ूर नहीं है (Authorized domains में जोड़ो)।',
      'auth/operation-not-allowed': 'यह login तरीका Firebase में अभी चालू नहीं है।'
    };
    return m[c] || 'कुछ गड़बड़ हो गई। फिर कोशिश करो।';
  }
  function remember(u) {
    try {
      if (u) localStorage.setItem('nkUser', JSON.stringify({ n: (u.displayName || (u.email || '').split('@')[0] || 'Student').slice(0, 30) }));
      else localStorage.removeItem('nkUser');
    } catch (e) {}
  }
  if (!cfg || !cfg.apiKey) {
    $('forms').hidden = true; $('soon').hidden = false; return;
  }
  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  var V = 'https://www.gstatic.com/firebasejs/10.12.2/';
  load(V + 'firebase-app-compat.js').then(function () { return load(V + 'firebase-auth-compat.js'); }).then(init)
    .catch(function () { say('Login अभी लोड नहीं हो पाया। इंटरनेट जाँचो।'); });

  function init() {
    firebase.initializeApp(cfg);
    var auth = firebase.auth();
    function show(u) {
      remember(u);
      $('forms').hidden = !!u; $('me').hidden = !u;
      if (u) { $('who').textContent = u.displayName || u.email || 'Student'; $('mail').textContent = u.email || ''; }
    }
    auth.onAuthStateChanged(show);
    var mode = 'in';
    function setMode(m) {
      mode = m;
      $('tabIn').classList.toggle('on', m === 'in'); $('tabUp').classList.toggle('on', m === 'up');
      $('nameRow').hidden = m !== 'up'; $('go').textContent = m === 'up' ? 'Account बनाओ' : 'Login करो';
      $('pass').autocomplete = m === 'up' ? 'new-password' : 'current-password'; say('', true);
    }
    $('tabIn').onclick = function () { setMode('in'); };
    $('tabUp').onclick = function () { setMode('up'); };
    $('emailForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var em = $('email').value.trim(), pw = $('pass').value;
      $('go').disabled = true; say('रुको...', true);
      var p = mode === 'up'
        ? auth.createUserWithEmailAndPassword(em, pw).then(function (c) {
            var nm = $('name').value.trim().slice(0, 30);
            return nm ? c.user.updateProfile({ displayName: nm }).then(function () { show(auth.currentUser); }) : null;
          })
        : auth.signInWithEmailAndPassword(em, pw);
      p.then(function () { say('', true); }).catch(function (er) { say(hindi(er)); }).then(function () { $('go').disabled = false; });
    });
    $('google').onclick = function () {
      say('रुको...', true);
      auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(function () { say('', true); }).catch(function (er) { say(hindi(er)); });
    };
    $('forgot').onclick = function () {
      var em = $('email').value.trim();
      if (!em) { say('पहले ऊपर अपना email लिखो।'); return; }
      auth.sendPasswordResetEmail(em).then(function () { say('Password बदलने का link email पर भेज दिया है। Spam भी देखना।', true); }).catch(function (er) { say(hindi(er)); });
    };
    $('out').onclick = function () { auth.signOut().then(function () { remember(null); }); };
  }
})();
