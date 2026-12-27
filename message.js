// Leave a message. GitHub Pages has no backend, so the form posts to
// FormSubmit, which forwards it to my inbox as an email. The endpoint is
// FormSubmit's random alias, so my address is not in the code.
(function () {
  var ENDPOINT = "https://formsubmit.co/ajax/a14a07c869a9caa9caf92fee863b1097";
  var MAX = 2000;
  var COOLDOWN = 30000;
  var lastSent = 0;

  var form = document.getElementById("msg-form");
  if (!form) return;
  var body = document.getElementById("msg-body");
  var from = document.getElementById("msg-from");
  var send = document.getElementById("msg-send");
  var status = document.getElementById("msg-status");
  var honey = form.querySelector(".msg-honey");
  var page = form.getAttribute("data-page");           // set on writing pages
  var anonymous = form.hasAttribute("data-anonymous"); // email is optional there

  var EN = {
    empty: "Write something first.",
    long: "That's a bit long ({n}/{max}).",
    noEmail: "I need an email so I can reply.",
    badEmail: "That email doesn't look right. Leave it blank to stay anonymous.",
    wait: "Easy there. Try again in {n}s.",
    sending: "Sending...",
    sent: "Sent. It's in my inbox, and I'll reply to {email}.",
    sentAnon: "Sent. It's in my inbox. Thank you.",
    failed: "Couldn't send right now. ",
    instead: "email it instead"
  };
  var ZH = {
    empty: "先寫點東西吧。",
    long: "有點太長了（{n}/{max}）。",
    noEmail: "請留下電郵，方便我回覆。",
    badEmail: "這個電郵好像不對。想匿名的話，留空就可以。",
    wait: "慢慢來，{n} 秒後再試。",
    sending: "正在送出……",
    sent: "已送出，我會回覆到 {email}。",
    sentAnon: "已送出，我會看到。謝謝你。",
    failed: "暫時送不出去。",
    instead: "改用電郵寄給我"
  };
  var T = /^zh/.test(document.documentElement.lang) ? ZH : EN;

  function fill(s, o) {
    return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; });
  }

  function say(text, isErr, html) {
    status.className = "msg-status" + (isErr ? " err" : "");
    if (html) status.innerHTML = html;
    else status.textContent = text;
  }

  function mailtoLink(text) {
    return (
      "mailto:haileycheng@proton.me?subject=" +
      encodeURIComponent("hello from haileycheng.com") +
      "&body=" + encodeURIComponent(text)
    );
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = body.value.trim();
    var email = from.value.trim();

    if (!text) { say(T.empty, true); body.focus(); return; }
    if (text.length > MAX) { say(fill(T.long, { n: text.length, max: MAX }), true); return; }
    if (!(anonymous && !email) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      say(anonymous ? T.badEmail : T.noEmail, true); from.focus(); return;
    }
    var wait = COOLDOWN - (Date.now() - lastSent);
    if (wait > 0) { say(fill(T.wait, { n: Math.ceil(wait / 1000) }), true); return; }

    send.disabled = true;
    say(T.sending);

    var payload = {
      message: text,
      _subject: "haileycheng.com: " + (page ? "message on " + page : "new message"),
      _template: "box",
      _captcha: "false",
      _honey: honey ? honey.value : ""
    };
    if (email) { payload.email = email; payload._replyto = email; }

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
        });
      })
      .then(function () {
        lastSent = Date.now();
        body.value = "";
        say(email ? fill(T.sent, { email: email }) : T.sentAnon);
      })
      .catch(function () {
        var a = document.createElement("a");
        a.href = mailtoLink(text);
        a.textContent = T.instead;
        say("", true, "");
        status.appendChild(document.createTextNode(T.failed));
        status.appendChild(a);
        status.appendChild(document.createTextNode(T === ZH ? "。" : "."));
      })
      .then(function () { send.disabled = false; });
  });
})();
