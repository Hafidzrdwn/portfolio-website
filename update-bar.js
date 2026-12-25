// "Update now" plays a short update before it opens the new site
class UpdateBar {
  constructor() {
    this.bar = document.getElementById("update-bar");
    this.text = this.bar.querySelector(".update-text");
    this.fill = this.bar.querySelector(".update-fill");
    this.link = this.bar.querySelector(".update-now");
    this.idleText = this.text.innerHTML;
    this.duration = 1500;
    this.steps = ["Packing up v1", "Installing v2", "Almost there"];
    this.init();
  }

  init() {
    this.link.addEventListener("click", (e) => this.update(e));
    this.bar.querySelector(".update-close").addEventListener("click", () => this.close());
    window.addEventListener("scroll", () => this.tuck(), { passive: true });
    // The back button can bring this page back as it was left, in the middle of the update
    window.addEventListener("pageshow", (e) => e.persisted && this.reset());
    this.tuck();
  }

  tuck() {
    document.documentElement.classList.toggle("update-tucked", window.scrollY > 100);
  }

  update(e) {
    const opensElsewhere = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
    if (opensElsewhere || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (this.timer) return;

    this.bar.classList.add("updating");
    this.fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: this.duration,
      easing: "ease-in-out",
      fill: "forwards",
    });
    this.steps.forEach((step, index) => {
      setTimeout(() => {
        if (this.timer) this.text.textContent = `${step}...`;
      }, (this.duration / this.steps.length) * index);
    });
    this.timer = setTimeout(() => window.location.assign(this.link.href), this.duration);
  }

  reset() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.bar.classList.remove("updating");
    this.fill.getAnimations().forEach((animation) => animation.cancel());
    this.text.innerHTML = this.idleText;
  }

  close() {
    this.reset();
    document.documentElement.classList.add("update-closed");
    try {
      sessionStorage.setItem("update-closed", "yes");
    } catch {}
  }
}

new UpdateBar();
