// A figure or video that is not in the repository yet is replaced by a "Coming soon" box instead of
// a broken image or an empty player (hover the box to see the missing path).
// Registered before the body is parsed, in the capture phase: the error event of <img> and
// <source> does not bubble.
document.addEventListener('error', function (event) {
  var el = event.target;
  if (!el || (el.tagName !== 'IMG' && el.tagName !== 'SOURCE')) return;
  var media = el.tagName === 'SOURCE' ? el.parentNode : el;
  if (!media || !media.parentNode || !media.closest('.match-video-width')) return;

  var path = el.getAttribute('src');
  var box = document.createElement('div');
  box.className = 'media-missing';
  ['ratio-16-9', 'ratio-16-3'].forEach(function (ratio) {
    if (media.classList.contains(ratio)) box.classList.add(ratio);
  });
  box.textContent = 'Coming soon';
  box.title = 'Missing: ' + path;
  media.parentNode.replaceChild(box, media);
  console.warn('Missing media: ' + path);
}, true);

document.addEventListener('DOMContentLoaded', function () {
  // One slide at a time; the arrows wrap around at both ends. No cloned slides (infinite: false),
  // so every video exists once.
  if (window.bulmaCarousel) {
    bulmaCarousel.attach('.carousel', {
      slidesToScroll: 1,
      slidesToShow: 1,
      breakpoints: [],
      navigation: true,
      pagination: true,
      loop: true,
      infinite: false,
      autoplay: false
    });
  }

  // Videos play only while they are on screen (a quarter of the video or more), and pause otherwise:
  // the page holds many videos, and decoding all of them at once stalls the browser.
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  var play = function (video) {
    var started = video.play();
    if (started && started.catch) started.catch(function () {});
  };
  if (!('IntersectionObserver' in window)) {
    videos.forEach(play);
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) play(entry.target);
      else entry.target.pause();
    });
  }, { threshold: 0.25 });
  videos.forEach(function (video) { observer.observe(video); });
});
