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

    if (!text) { say("Write something first.", true); body.focus(); return; }
    if (text.length > MAX) { say("That's a bit long (" + text.length + "/" + MAX + ").", true); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      say("I need an email so I can reply.", true); from.focus(); return;
    }
    var wait = COOLDOWN - (Date.now() - lastSent);
    if (wait > 0) { say("Easy there. Try again in " + Math.ceil(wait / 1000) + "s.", true); return; }

    send.disabled = true;
    say("Sending...");

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        message: text,
        email: email,
        _replyto: email,
        _subject: "haileycheng.com: new message",
        _template: "box",
        _captcha: "false",
        _honey: honey ? honey.value : ""
      })
    })
      .then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
        });
      })
      .then(function () {
        lastSent = Date.now();
        body.value = "";
        say("Sent. It's in my inbox, and I'll reply to " + email + ".");
      })
      .catch(function () {
        var a = document.createElement("a");
        a.href = mailtoLink(text);
        a.textContent = "email it instead";
        say("", true, "");
        status.appendChild(document.createTextNode("Couldn't send right now. "));
        status.appendChild(a);
        status.appendChild(document.createTextNode("."));
      })
      .then(function () { send.disabled = false; });
  });
})();
