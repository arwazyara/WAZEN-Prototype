(function () {
  var tabs = document.querySelectorAll(".tab");
  var forms = { login: document.getElementById("login"), signup: document.getElementById("signup") };
  var msg = document.getElementById("msg");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("on"); });
      tab.classList.add("on");
      Object.keys(forms).forEach(function (k) { forms[k].hidden = (k !== tab.dataset.t); });
      msg.textContent = "";
    });
  });

  function send(url, form) {
    var data = Object.fromEntries(new FormData(form));
    /* لما نجهّز الباكند (Flask) بنفعّل هاد الطلب: */
    /* fetch(url, { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data) })
         .then(function (r) { return r.json(); })
         .then(function (res) { if (res.ok) location.href = "dashboard.html"; else msg.textContent = res.error; }); */
    msg.textContent = "الباكند لسا مش مربوط. البيانات: " + data.email;
  }

  forms.login.addEventListener("submit", function (e) { e.preventDefault(); send("/api/login", forms.login); });
  forms.signup.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = forms.signup;
    if (f.password.value !== f.confirm.value) { msg.textContent = "كلمتا المرور غير متطابقتين"; return; }
    send("/api/signup", f);
  });
})();