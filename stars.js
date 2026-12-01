// Live GitHub star counts, cached for an hour per repo.
(function () {
  [].slice.call(document.querySelectorAll("[data-stars]")).forEach(function (el) {
    var repo = el.getAttribute("data-stars");
    var key = "stars:" + repo;

    function paint(n) {
      el.textContent = "★ " + Number(n).toLocaleString("en-US");
    }

    try {
      var cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached && Date.now() - cached.at < 3600000) return paint(cached.n);
    } catch (e) {}

    fetch("https://api.github.com/repos/" + repo)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.stargazers_count !== "number") return;
        paint(d.stargazers_count);
        try {
          localStorage.setItem(key, JSON.stringify({ n: d.stargazers_count, at: Date.now() }));
        } catch (e) {}
      })
      .catch(function () {});
  });
})();
