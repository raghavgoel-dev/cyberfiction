function locomotive() {
  gsap.registerPlugin(ScrollTrigger);

  const locoScroll = new LocomotiveScroll({
    el: document.querySelector("#main"),
    smooth: true,
  });

  locoScroll.on("scroll", ScrollTrigger.update);

  ScrollTrigger.scrollerProxy("#main", {
    scrollTop(value) {
      return arguments.length
        ? locoScroll.scrollTo(value, 0, 0)
        : locoScroll.scroll.instance.scroll.y;
    },

    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      };
    },

    pinType: document.querySelector("#main").style.transform
      ? "transform"
      : "fixed",
  });

  ScrollTrigger.addEventListener("refresh", () => locoScroll.update());
  ScrollTrigger.refresh();
}

locomotive();

const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const imageFolder = "data";
const fallbackFrameCount = 300;
const imageExtensions = /\.(png|jpe?g|webp|gif)$/i;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const images = [];
const imageSeq = {
  frame: 0,
};

window.addEventListener("resize", function () {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  render();
});

loadFramePaths().then(initScrollAnimation);

async function loadFramePaths() {
  const directoryImages = await readDirectoryImages();

  if (directoryImages.length) {
    return directoryImages;
  }

  return Array.from(
    { length: fallbackFrameCount },
    (_, index) => `${imageFolder}/male${String(index + 1).padStart(4, "0")}.png`
  );
}

async function readDirectoryImages() {
  try {
    const response = await fetch(`${imageFolder}/`);

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: "base",
    });

    return [...doc.querySelectorAll("a")]
      .map((link) => link.getAttribute("href"))
      .filter(Boolean)
      .map((href) => decodeURIComponent(href.split("?")[0].split("#")[0]))
      .filter((href) => imageExtensions.test(href))
      .map((href) => href.split("/").pop())
      .filter(Boolean)
      .filter((fileName, index, fileNames) => fileNames.indexOf(fileName) === index)
      .sort(collator.compare)
      .map((fileName) => `${imageFolder}/${fileName}`);
  } catch (error) {
    return [];
  }
}

function initScrollAnimation(framePaths) {
  framePaths.forEach((path) => {
    const img = new Image();
    img.src = path;
    images.push(img);
  });

  images[0].onload = render;

  gsap.to(imageSeq, {
    frame: images.length - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
      scrub: 0.15,
      trigger: "#page>canvas",
      start: "top top",
      end: "600% top",
      scroller: "#main",
    },
    onUpdate: render,
  });

  ScrollTrigger.create({
    trigger: "#page>canvas",
    pin: true,
    scroller: "#main",
    start: "top top",
    end: "600% top",
  });

  gsap.to("#page1", {
    scrollTrigger: {
      trigger: "#page1",
      start: "top top",
      end: "bottom top",
      pin: true,
      scroller: "#main",
    },
  });

  gsap.to("#page2", {
    scrollTrigger: {
      trigger: "#page2",
      start: "top top",
      end: "bottom top",
      pin: true,
      scroller: "#main",
    },
  });

  gsap.to("#page3", {
    scrollTrigger: {
      trigger: "#page3",
      start: "top top",
      end: "bottom top",
      pin: true,
      scroller: "#main",
    },
  });

  ScrollTrigger.refresh();
}

function render() {
  const frame = images[imageSeq.frame];

  if (!frame || !frame.complete) {
    return;
  }

  scaleImage(frame, context);
}

function scaleImage(img, ctx) {
  const canvas = ctx.canvas;
  const hRatio = canvas.width / img.width;
  const vRatio = canvas.height / img.height;
  const ratio = Math.max(hRatio, vRatio);
  const centerShiftX = (canvas.width - img.width * ratio) / 2;
  const centerShiftY = (canvas.height - img.height * ratio) / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    img,
    0,
    0,
    img.width,
    img.height,
    centerShiftX,
    centerShiftY,
    img.width * ratio,
    img.height * ratio
  );
}
